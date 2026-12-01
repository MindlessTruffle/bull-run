const $ = (selector, parent = document) => parent.querySelector(selector);
const root = $("#screen"),
  dock = $("#dock"),
  panel = $("#panel"),
  config = window.MARKET_CONFIG;
const day = () => new Date().toISOString().slice(0, 10);
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
const profit = (n) => (n >= 0 ? "+" : "−") + money(Math.abs(n));
const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const key = "tickercade.bullrun.v1.";
let mode = "daily",
  phase,
  run,
  path = [],
  at = 0,
  interval,
  roundStart,
  initial,
  noticeTimer,
  audio,
  paused = false,
  sound = read("sound") === true;
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(key + k));
  } catch {
    return null;
  }
}
function write(k, v) {
  try {
    localStorage.setItem(key + k, JSON.stringify(v));
  } catch {
    notify("Browser storage unavailable. Progress lasts for this session.");
  }
}
function notify(message) {
  $("#notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => ($("#notice").textContent = ""), 3200);
}
// Phase transitions and elapsed-time clock adapted from Krillion Studio.
function setPhase(value) {
  phase = root.dataset.phase = value;
  root.querySelectorAll(".burst").forEach((el) => el.remove());
  $("#notice").textContent = "";
}
function stopClock() {
  clearInterval(interval);
}
function rules(m, d) {
  return { ...config[m], ...(m === "daily" ? config.dates[d] : {}) };
}
function slot() {
  return mode === "daily" ? "daily." + run.date : "endless";
}
function save() {
  if (run) write(slot(), run);
}
function ring(high = false) {
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    [0, 0.085].forEach((delay, i) => {
      const osc = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + delay;
      osc.type = "triangle";
      osc.frequency.value = (high ? 540 : 330) * (i ? 1.5 : 1);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  } catch {}
}
function soundLabel() {
  $("#sound").innerHTML = "♪ <span>Sound " + (sound ? "on" : "off") + "</span>";
  $("#sound").setAttribute("aria-pressed", sound);
}
$("#sound").onclick = () => {
  sound = !sound;
  write("sound", sound);
  soundLabel();
  ring(true);
};
function stamp() {
  const date = day();
  $("#date").textContent =
    new Date(date + "T12:00Z")
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
      .toUpperCase() + " / UTC";
  return date;
}
function lobby() {
  stopClock();
  paused = false;
  run = null;
  setPhase("intro");
  $("#hud").hidden = $("#endcard").hidden = true;
  const d = stamp(),
    stored = read(mode === "daily" ? "daily." + d : "endless"),
    r = rules("daily", d);
  dock.innerHTML =
    '<div class="docklabel">SELECT SESSION</div><div class="lobby">' +
    ["daily", "endless"]
      .map(
        (m, i) =>
          '<button data-mode="' +
          m +
          '" class="mode ' +
          (mode === m ? "selected" : "") +
          '" aria-pressed="' +
          (mode === m) +
          '"><span class="modeicon">' +
          (i ? "∞" : "▦") +
          "</span><span><strong>" +
          (i ? "Endless floor" : "Daily market") +
          "</strong><small>" +
          (i
            ? "No closing bell"
            : r.rounds +
              " rounds · " +
              Math.round((r.rounds * r.seconds) / 60) +
              " min") +
          "</small></span></button>",
      )
      .join("") +
    '<button class="go" data-act="start">' +
    (stored?.done && mode === "daily"
      ? "View results"
      : stored && !stored.done
        ? "Resume session"
        : mode === "daily"
          ? "Play daily"
          : "Play endless") +
    " ▶</button></div>";
}
function prepare() {
  const cfg = run.rules,
    rand = seeded(run.seed + "." + run.round),
    pool = (cfg.symbols || config.stocks.map((s) => s.symbol))
      .map((s) => config.stocks.find((k) => k.symbol === s))
      .filter(Boolean);
  const stock = pool[run.round % pool.length] || config.stocks[0];
  run.stock = stock;
  const count = Math.ceil(cfg.seconds * 4) + 20;
  let price = 45 + rand() * 70,
    drift = 0,
    trend = 0;
  path = [];
  for (let i = 0; i < count; i++) {
    if (i % 8 === 0) trend = (rand() - 0.48) * 1.4 * stock.wave;
    drift = drift * 0.72 + trend * 0.28;
    const close = Math.max(4, price + drift + (rand() - 0.5) * 0.8);
    path.push({
      o: price,
      c: Math.round(close * 100) / 100,
      h: Math.max(close, price) + rand() * 0.45,
      l: Math.min(close, price) - rand() * 0.45,
    });
    price = path.at(-1).c;
  }
}
function start() {
  const date = stamp(),
    cfg = rules(mode, date);
  const prior = read(mode === "daily" ? "daily." + date : "endless");
  run =
    prior && (!prior.done || mode === "daily")
      ? prior
      : {
          date,
          rules: cfg,
          seed:
            cfg.seed + "." + (mode === "daily" ? date : crypto.randomUUID()),
          round: 0,
          cash: cfg.cash,
          shares: 0,
          entry: 0,
          remaining: cfg.seconds * 1000,
          startCash: cfg.cash,
          log: [],
          done: false,
          orders: 0,
        };
  if (run.done) {
    finish(false);
    return;
  }
  beginRound();
}
function beginRound() {
  prepare();
  setPhase("playing");
  paused = false;
  $("#endcard").hidden = true;
  $("#hud").hidden = false;
  $("#hud").innerHTML =
    '<div class="hudrow"><span><small id="progress"></small><b>' +
    escape(run.stock.symbol) +
    "</b> · " +
    escape(run.stock.name) +
    '</span><span><small>CLOSES IN</small><b id="timer"></b></span></div><div class="clock"><i></i></div>';
  $("#progress").textContent =
    (mode === "daily" ? "DAILY" : "ENDLESS") +
    " / MARKET " +
    (run.round + 1) +
    (mode === "daily" ? " OF " + run.rules.rounds : "");
  dock.innerHTML =
    '<div class="docklabel">ORDER DESK</div><div class="tradebar"><div><small>EQUITY</small><strong id="wallet"></strong></div><div><small>POSITION</small><strong id="position"></strong></div><button class="mutedbtn" data-act="pause">Ⅱ Pause</button><button class="trade" data-act="trade"></button></div>';
  updateUI();
  save();
  resumeClock();
}
function indexNow() {
  return Math.min(
    path.length - 1,
    19 + Math.floor((run.rules.seconds * 1000 - run.remaining) / 250),
  );
}
function updateUI() {
  at = indexNow();
  const price = path[at].c;
  $("#timer").textContent = Math.ceil(run.remaining / 1000) + "s";
  $(".clock i").style.transform =
    "scaleX(" + run.remaining / (run.rules.seconds * 1000) + ")";
  $("#wallet").textContent = money(run.cash + run.shares * price);
  $("#position").textContent = run.shares
    ? run.shares + " @ " + money(run.entry)
    : "Cash";
  const b = $(".trade");
  b.textContent = run.shares ? "Sell shares" : "Buy shares";
  b.classList.toggle("sell", !!run.shares);
  b.disabled = !run.shares && run.cash < price;
}
function resumeClock() {
  stopClock();
  if (paused || phase !== "playing") return;
  roundStart = performance.now();
  initial = run.remaining;
  interval = setInterval(tick, 80);
}
function tick() {
  if (phase !== "playing" || paused) return;
  const old = at;
  run.remaining = Math.max(0, initial - (performance.now() - roundStart));
  updateUI();
  if (!run.remaining) {
    settle();
    return;
  }
  if (old !== at && at % 4 === 0) save();
}
function settle() {
  stopClock();
  const last = path.at(-1).c;
  run.cash = Math.round((run.cash + run.shares * last) * 100) / 100;
  run.shares = 0;
  run.log.push(run.cash - run.startCash);
  run.log = run.log.slice(-24);
  run.round++;
  if (mode === "daily" && run.round >= run.rules.rounds) {
    finish();
    return;
  }
  run.startCash = run.cash;
  run.remaining = run.rules.seconds * 1000;
  ring(true);
  beginRound();
  notify("Closing bell! " + profit(run.log.at(-1)) + " · Next market open.");
}
function trade() {
  if (phase !== "playing" || paused || panel.open) return;
  const round = run.round;
  tick();
  if (phase !== "playing" || run.round !== round) return;
  const price = path[at].c;
  let label;
  if (run.shares) {
    label = profit((price - run.entry) * run.shares);
    run.cash += run.shares * price;
    run.shares = 0;
    ring(true);
  } else {
    const qty = Math.floor(run.cash / price);
    if (!qty) return;
    run.shares = qty;
    run.cash -= qty * price;
    run.entry = price;
    label = "Bought " + qty + " @ " + money(price);
    ring();
  }
  run.cash = Math.round(run.cash * 100) / 100;
  run.orders++;
  save();
  updateUI();
  const el = document.createElement("b");
  el.className = "burst";
  el.textContent = label;
  root.append(el);
  setTimeout(() => el.remove(), 850);
}
function finish(record = true) {
  stopClock();
  setPhase("done");
  paused = false;
  $("#hud").hidden = true;
  $("#endcard").hidden = false;
  if (record) {
    run.done = true;
    save();
    ring(true);
  }
  const pnl = run.cash - run.rules.cash;
  $("#endcard").innerHTML =
    '<span class="chip">◆ &nbsp; CLOSING BELL &nbsp; ◆</span><h2>' +
    (pnl > 0
      ? "Udderly bullish."
      : pnl < 0
        ? "A bear of a day."
        : "Breaking even-steven.") +
    "</h2><strong>" +
    profit(pnl) +
    "</strong><p>Final wallet " +
    money(run.cash) +
    " · " +
    run.orders +
    " orders</p>";
  dock.innerHTML =
    '<div class="docklabel">' +
    (mode === "daily" ? "DAILY RECEIPT / " + run.date : "ENDLESS RECEIPT") +
    '</div><div class="resultrow"><button class="mutedbtn" data-act="home">Trading floor</button><button class="mutedbtn" data-act="share">Copy result</button><button class="go" data-act="endless">Play endless ▶</button></div>';
}
function freeze() {
  if (phase !== "playing" || paused) return;
  tick();
  if (phase !== "playing") return;
  paused = true;
  stopClock();
  save();
}
function dialog(kind) {
  freeze();
  if (kind === "pause" && phase !== "playing") return;
  $("#dialogBody").innerHTML =
    kind === "how"
      ? '<div class="kicker">FLOOR MANUAL</div><h2>How to trade</h2><ol><li>Start with paper cash. Green candles close higher than they open. Red candles close lower.</li><li>Buy as many whole shares as your wallet allows. Sell to lock in the price change. Trade as often as you like.</li><li>At each closing bell your shares sell automatically. Your cash rolls into the next market.</li></ol><p>Daily markets reset at midnight UTC. Endless runs last until you cash out from Pause.</p><p><kbd>Space</kbd> Trade &nbsp; <kbd>P</kbd> Pause</p><button class="go" data-act="resume">Got it</button>'
      : '<div class="kicker">MARKET HALT</div><h2>On a stock break.</h2><p>Your clock and prices are paused.</p><div class="resultrow"><button class="go" data-act="resume">Resume</button><button class="mutedbtn" data-act="leave">Save &amp; exit</button>' +
        (mode === "endless"
          ? '<button class="mutedbtn" data-act="cashout">Cash out</button>'
          : "") +
        "</div>";
  if (!panel.open) panel.showModal();
}
panel.onclose = () => {
  if (phase === "playing" && paused) {
    paused = false;
    resumeClock();
  }
};
$("#close").onclick = () => panel.close();
$("#how").onclick = () => dialog("how");
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.mode) {
    mode = b.dataset.mode;
    lobby();
    return;
  }
  switch (b.dataset.act) {
    case "start":
      start();
      break;
    case "trade":
      trade();
      break;
    case "pause":
      dialog("pause");
      break;
    case "resume":
      panel.close();
      break;
    case "leave":
      save();
      lobby();
      panel.close();
      break;
    case "cashout":
      run.cash = Math.round((run.cash + run.shares * path[at].c) * 100) / 100;
      run.shares = 0;
      finish();
      panel.close();
      break;
    case "endless":
      mode = "endless";
      start();
      break;
    case "home":
      lobby();
      break;
    case "share": {
      const result =
        "🐂 Bull Run · " +
        (mode === "daily" ? run.date : "Endless") +
        " · " +
        profit(run.cash - run.rules.cash) +
        " · " +
        run.orders +
        " orders";
      try {
        await navigator.clipboard.writeText(result);
        notify("Receipt copied.");
      } catch {
        notify(result);
      }
      break;
    }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.repeat || phase !== "playing" || e.ctrlKey || e.metaKey || e.altKey)
    return;
  if (e.code === "KeyP") {
    e.preventDefault();
    panel.open ? panel.close() : dialog("pause");
  } else if (
    e.code === "Space" &&
    !panel.open &&
    (!e.target.closest("button") || e.target.closest(".trade"))
  ) {
    e.preventDefault();
    trade();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && phase === "playing" && !panel.open) dialog("pause");
});
window.addEventListener("pagehide", () => {
  if (phase === "playing") save();
});
const tape = [
  "MOO",
  "GRVY",
  "YOLK",
  "BRED",
  "BEAN",
  "HAY",
  "MOO",
  "GRVY",
  "YOLK",
  "BRED",
  "BEAN",
  "HAY",
];
$("#quotes").innerHTML = tape
  .map(
    (s, i) =>
      "<span>" +
      s +
      ' <b class="' +
      (i % 3 === 1 ? "down" : "up") +
      '">' +
      (i % 3 === 1 ? "▼" : "▲") +
      " " +
      [2.14, 1.08, 0.76, 3.25, 0.42, 1.67][i % 6] +
      "%</b></span>",
  )
  .join("");
soundLabel();
lobby();
let frameTime = -1000;
function frame(t) {
  if (t - frameTime > 80) {
    drawScene(
      t,
      phase === "playing"
        ? { path, at, entry: run.shares ? run.entry : null }
        : null,
    );
    frameTime = t;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
