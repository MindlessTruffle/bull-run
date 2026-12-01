import { createDescentEngine } from "./vendor/descent.js";
import { drawTape } from "./tape.js";
const $ = (s, p = document) => p.querySelector(s);
const ocean = $("#ocean"),
  root = $(".ds-root"),
  controls = $("#controls"),
  panel = $("#panel");
const [archive, schedule] = await Promise.all(
  ["archive", "schedule"].map((n) =>
    fetch("./" + n + ".json").then((r) => r.json()),
  ),
);
const byId = new Map(archive.map((c) => [c.id, c]));
const today = () => new Date().toISOString().slice(0, 10);
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const monthName = (i) =>
  new Date(Date.UTC(2000, i, 1)).toLocaleString("en-US", {
    month: "long",
    timeZone: "UTC",
  });
const miniDate = (d) =>
  new Date(d + "T12:00Z").toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
const price = (n) => "$" + n.toFixed(n < 10 ? 3 : 2);
const prefix = "bullrun.closingcall.v1.",
  fallback = new Map();
let engine,
  mode,
  run,
  issue,
  phase,
  current,
  clockId,
  anchor,
  base,
  remaining,
  animation = 0,
  hold = 0,
  advance = 0,
  noticeId;
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(prefix + k)) ?? fallback.get(k);
  } catch {
    return fallback.get(k);
  }
};
const write = (k, v) => {
  fallback.set(k, structuredClone(v));
  try {
    localStorage.setItem(prefix + k, JSON.stringify(v));
  } catch {}
};
const key = (m, d = today()) => (m === "daily" ? "daily." + d : "endless");
function save() {
  if (run) write(key(mode, run.date), run);
}
function dailyId(date) {
  const n = Math.round(
      (Date.parse(date) - Date.parse(schedule.epoch)) / 86400000,
    ),
    pool = schedule.daily;
  return (
    schedule.dates[date] ||
    pool[((n % pool.length) + pool.length) % pool.length]
  );
}
function fresh(m, previous) {
  let queue =
      previous?.queue?.filter((id) => schedule.endless.includes(id)) || [],
    id;
  if (m === "daily") id = dailyId(today());
  else {
    if (!queue.length) {
      queue = schedule.endless.slice();
      for (let i = queue.length - 1; i; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      if (queue.length > 1 && queue.at(-1) === previous?.id)
        [queue[0], queue[queue.length - 1]] = [queue.at(-1), queue[0]];
    }
    id = queue.pop();
  }
  const news = byId
    .get(id)
    .months.map((m, i) =>
      structuredClone(schedule.overrides[id]?.[i] || m.news),
    );
  return {
    date: today(),
    id,
    queue,
    news,
    results: [],
    remaining: 8000,
    board: (previous?.board || 0) + 1,
    career: previous?.career || 0,
  };
}
function setPhase(v) {
  phase = root.dataset.phase = v;
}
function clearFlow() {
  clearInterval(clockId);
  clockId = 0;
  cancelAnimationFrame(animation);
  clearTimeout(hold);
  clearTimeout(advance);
}
function notify(text) {
  $("#notice").textContent = text;
  clearTimeout(noticeId);
  noticeId = setTimeout(() => ($("#notice").textContent = ""), 2600);
}
function create(tag, sub) {
  clearFlow();
  engine?.destroy();
  ocean.dataset.streak = "0";
  engine = createDescentEngine(ocean, {
    roundCount: 12,
    tagline: tag,
    subline: sub,
  });
  engine.intro();
  $(".ds-title").setAttribute("role", "heading");
  $(".ds-title").setAttribute("aria-level", "1");
}
function home() {
  run = null;
  setPhase("intro");
  const date = today(),
    prior = read(key("daily", date)),
    c = byId.get(prior?.id || dailyId(date));
  create(
    "THE CLOSING CALL",
    c.company.toUpperCase() + " / " + c.year + " · 12 months · 2 minutes",
  );
  controls.innerHTML =
    '<section class="ds-intro"><div class="ds-intro-inner"><details class="ds-howto"><summary>how to play</summary><ul><li>Read the headlines and daily candles up to the marked close.</li><li>Call whether the last close of the month will be higher or lower.</li><li>Each right call earns 100 points. After December, share your 12 squares.</li></ul></details><div class="intro-actions"><button class="edit-promo" data-act="endless"><small>After hours</small><span class="sprite"><img src="assets/gen/party/puffer-0.png" alt=""></span>Endless market</button><button class="ds-begin-btn" data-act="daily">▼ ' +
    (prior?.results.length === 12
      ? "DAILY RECEIPT"
      : prior
        ? "RESUME DAILY"
        : "BEGIN DAILY") +
    ' ▼</button></div><div class="ds-intro-meta"><span>' +
    date +
    " UTC · " +
    esc(c.symbol) +
    '</span><button data-act="menu">Settings</button></div></div></section>';
}
const total = () => run.results.reduce((s, r) => s + r.points, 0);
function streak() {
  let n = 0;
  for (const r of run.results) n = r.points ? n + 1 : 0;
  return n;
}
function start(m, more = false) {
  mode = m;
  const prior = read(key(m));
  run = (!more && prior) || fresh(m, prior);
  issue = byId.get(run.id);
  create(issue.company.toUpperCase() + " · " + issue.year, "THE CLOSING CALL");
  engine.restore(run.results.length, "", run.results);
  ocean.dataset.streak = String(streak());
  if (run.results.length === 12) finish();
  else round();
}
function round() {
  clearFlow();
  setPhase("preview");
  current = run.results.length;
  const m = issue.months[current],
    cut = m.bars[m.cutoff],
    label = monthName(current) + " " + issue.year;
  engine.descendToRound(current, label, 350);
  const card = $(".ds-card");
  card.querySelector(".rnd").textContent =
    issue.symbol +
    " / MONTH " +
    String(current + 1).padStart(2, "0") +
    " OF 12";
  card.querySelector(".hint").remove();
  card.insertAdjacentHTML(
    "beforeend",
    '<div class="asof">TAPE THROUGH ' +
      miniDate(cut[0]).toUpperCase() +
      " <b>" +
      price(cut[4]) +
      '</b></div><canvas class="tape" role="img" aria-label="Daily price candles through ' +
      cut[0] +
      '"></canvas><div class="wire"><b>MARKET WIRE</b>' +
      run.news[current]
        .map(
          (n) =>
            "<div><time>" +
            miniDate(n.date) +
            "</time><span>" +
            esc(n.title) +
            "</span></div>",
        )
        .join("") +
      '</div><div class="question">Will ' +
      issue.symbol +
      " close the month above or below " +
      price(cut[4]) +
      "?</div>",
  );
  controls.innerHTML =
    '<section class="ds-dock"><div class="ds-dock-inner"><div class="ds-sonar-wrap"><div class="ds-sonar-scope"><div class="ds-sweep"></div></div><div class="ds-time-digits">8</div></div><div class="call-controls"><button data-act="down" disabled>▼ DOWN</button><button data-act="up" disabled>▲ UP</button></div></div><div class="ds-fuse"><div class="ds-fuse-fill"></div></div></section>';
  drawTape($(".tape"), m, m.cutoff);
  remaining = run.remaining;
  save();
  hold = setTimeout(() => {
    setPhase("answering");
    document
      .querySelectorAll(".call-controls button")
      .forEach((b) => (b.disabled = false));
    if (document.hidden && !panel.open) menu();
    else clock();
  }, 380);
}
function clock() {
  if (phase !== "answering" || panel.open || document.hidden || clockId) return;
  anchor = performance.now();
  base = remaining;
  const relaxed = read("relaxed") === true;
  $(".ds-time-digits").textContent = relaxed
    ? "∞"
    : Math.ceil(remaining / 1000);
  if (relaxed) {
    run.usedUntimed = true;
    save();
    engine.setUrgency(0);
    return;
  }
  clockId = setInterval(() => {
    remaining = Math.max(0, base - performance.now() + anchor);
    run.remaining = remaining;
    $(".ds-time-digits").textContent = Math.ceil(remaining / 1000);
    $(".ds-fuse-fill").style.transform = "scaleX(" + remaining / 8000 + ")";
    engine.setUrgency(1 - remaining / 8000);
    if (!remaining) call(null);
    else if (Math.floor(remaining / 100) % 5 === 0) save();
  }, 80);
}
function freeze() {
  if (phase === "answering" && clockId) {
    remaining = Math.max(0, base - performance.now() + anchor);
    run.remaining = remaining;
    clearInterval(clockId);
    clockId = 0;
    save();
  }
}
function call(choice) {
  if (phase !== "answering" || panel.open) return;
  if (clockId && performance.now() - anchor >= base) choice = null;
  clearFlow();
  setPhase("feedback");
  engine.setUrgency(0);
  const m = issue.months[current],
    start = m.bars[m.cutoff][4],
    end = m.bars.at(-1)[4],
    direction = end > start ? "up" : end < start ? "down" : "flat";
  const hit = !!choice && (choice === direction || direction === "flat"),
    points = hit ? 100 : 0,
    pct = 100 * (end / start - 1);
  const result = {
    choice,
    direction,
    pct,
    points,
    tier: hit ? "rare" : null,
    newScore: total() + points,
    answerText:
      monthName(current) + " " + (pct >= 0 ? "+" : "") + pct.toFixed(1) + "%",
    sub: hit
      ? "Right on the money."
      : choice
        ? "A bear of a call."
        : "The bell got there first.",
  };
  run.results.push(result);
  run.remaining = 8000;
  run.career += hit ? 1 : 0;
  save();
  ocean.dataset.streak = String(streak());
  if (choice)
    engine.submitFx($('[data-act="' + choice + '"]').getBoundingClientRect());
  controls.innerHTML =
    '<div class="ds-next-wrap reveal-dock" role="status"><div class="call-result ' +
    (hit ? "hit" : "miss") +
    '">' +
    (hit ? "◆ RIGHT ON THE MONEY" : choice ? "× MISSED CALL" : "◷ NO CALL") +
    " <b>" +
    (pct >= 0 ? "+" : "") +
    pct.toFixed(2) +
    "%</b></div><small>" +
    price(start) +
    " → " +
    price(end) +
    " · " +
    miniDate(m.bars.at(-1)[0]) +
    " close</small></div>";
  const card = $(".ds-card");
  card.classList.add(hit ? "right-call" : "wrong-call");
  $(".question").textContent =
    (choice ? "You called " + choice.toUpperCase() + ". " : "") +
    "The month closed " +
    direction.toUpperCase() +
    ".";
  const c = $(".tape"),
    t0 = performance.now(),
    duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 950;
  const banner = $(".reveal-dock"),
    verdict = banner.innerHTML,
    finalLine = $(".question").textContent;
  banner.innerHTML = '<div class="call-result">UNSEALING THE TAPE…</div>';
  $(".question").textContent = choice
    ? "Your " + choice.toUpperCase() + " call is locked."
    : "Time is up. Here comes the closing tape.";
  card.classList.remove("right-call", "wrong-call");
  function reveal(t) {
    const f = duration ? Math.min(1, (t - t0) / duration) : 1;
    drawTape(c, m, m.cutoff + Math.round(f * (m.bars.length - 1 - m.cutoff)));
    if (f < 1) animation = requestAnimationFrame(reveal);
    else {
      banner.innerHTML = verdict;
      $(".question").textContent = finalLine;
      card.classList.add(hit ? "right-call" : "wrong-call");
      engine.ringClose(hit, streak());
    }
  }
  animation = requestAnimationFrame(reveal);
  hold = setTimeout(() => {
    if (phase !== "feedback") return;
    engine.showLanded(result);
    $(".ds-landed .tname").textContent = hit
      ? streak() >= 3
        ? "BULL RUN ×" + streak()
        : "BULLSEYE"
      : "CLOSING BELL";
    $(".ds-landed .tpts").textContent = "+" + points + " PTS";
  }, 1330);
  advance = setTimeout(next, 2400);
}
function next() {
  if (phase !== "feedback") return;
  if (panel.open || document.hidden) {
    advance = setTimeout(next, 200);
    return;
  }
  run.results.length === 12 ? finish() : round();
}
function finish() {
  clearFlow();
  setPhase("done");
  engine.finale();
  const wins = total() / 100;
  controls.innerHTML =
    '<section class="ds-done"><div class="ds-done-inner"><div class="result-top"><span class="ds-done-krill">BULL RUN</span><span>' +
    esc(mode === "daily" ? run.date : "After hours #" + run.board) +
    '</span></div><div class="result-score"><strong>' +
    wins +
    '</strong><span>/ 12 correct</span></div><div class="receipt-squares">' +
    run.results
      .map((r) => (r.points ? "🟩" : r.choice ? "🟥" : "⬛"))
      .join("") +
    '</div><div class="result-section"><h2>' +
    issue.company +
    " · " +
    issue.year +
    "</h2><span>" +
    (mode === "daily" ? total() + " pts" : run.career + " career hits") +
    "</span></div>" +
    run.results
      .map((r, i) => {
        const m = issue.months[i];
        return (
          '<details class="catch"><summary><span>' +
          (r.points ? "✓" : "×") +
          "</span><div><small>" +
          monthName(i) +
          "</small><strong>" +
          esc(r.choice?.toUpperCase() || "NO CALL") +
          " · " +
          (r.pct >= 0 ? "+" : "") +
          r.pct.toFixed(2) +
          "%</strong></div><b>+" +
          r.points +
          '</b></summary><div class="accepted"><p>' +
          miniDate(m.bars[m.cutoff][0]) +
          " " +
          price(m.bars[m.cutoff][4]) +
          " → " +
          miniDate(m.bars.at(-1)[0]) +
          " " +
          price(m.bars.at(-1)[4]) +
          "</p>" +
          run.news[i]
            .map(
              (n) =>
                '<p><a target="_blank" rel="noopener" href="' +
                esc(n.url) +
                '">' +
                esc(n.source) +
                " · " +
                esc(n.title) +
                "</a></p>",
            )
            .join("") +
          "</div></details>"
        );
      })
      .join("") +
    '<p class="source-line"><a target="_blank" rel="noopener" href="https://finance.yahoo.com/quote/' +
    issue.symbol +
    '/history/">Historical daily OHLC · Yahoo Finance</a> · split-adjusted prices</p><div class="result-actions"><button class="btn-descend" data-act="share">COPY SQUARES</button><button class="btn-quiet" data-act="more">' +
    (mode === "daily" ? "PLAY ENDLESS" : "NEXT YEAR") +
    '</button><button class="btn-quiet" data-act="home">HOME</button></div></div></section>';
}
function menu() {
  freeze();
  panel.innerHTML =
    '<header><h2 id="panel-title">Market break</h2><button class="close" data-act="close" aria-label="Close">×</button></header><div class="panel-body"><p>Call the month-end close against the last visible candle. Each session’s candle shows open, high, low and close. Green closed above its open. Red closed below.</p><p>You get eight seconds per call. A correct call earns 100 points. Flat closes credit either direction.</p><label><input type="checkbox" id="relaxed" ' +
    (read("relaxed") ? "checked" : "") +
    '> Untimed reading</label><p>Keyboard: ↑ or W for UP, ↓ or S for DOWN. P pauses.</p></div><footer><button class="quiet" data-act="home">Opening bell</button><button class="primary" data-act="close">Resume</button></footer>';
  if (!panel.open) panel.showModal();
  $("#relaxed").onchange = (e) => write("relaxed", e.target.checked);
}
panel.onclose = clock;
$("#menu").onclick = menu;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && phase === "answering" && !panel.open) menu();
  else if (!document.hidden) clock();
});
window.addEventListener("pagehide", freeze);
window.addEventListener("resize", () => {
  if (phase === "answering" && $(".tape"))
    drawTape($(".tape"), issue.months[current], issue.months[current].cutoff);
});
document.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || phase !== "answering")
    return;
  if (e.code === "KeyP") {
    e.preventDefault();
    panel.open ? panel.close() : menu();
    return;
  }
  if (panel.open) return;
  const dir = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down" }[
    e.code
  ];
  if (dir) {
    e.preventDefault();
    call(dir);
  }
});
document.addEventListener("click", async (e) => {
  const a = e.target.closest("[data-act]")?.dataset.act;
  if (!a) return;
  if (a === "home") {
    freeze();
    if (panel.open) panel.close();
    home();
  }
  if (a === "menu") menu();
  if (a === "close") panel.close();
  if (a === "daily" || a === "endless") start(a);
  if (a === "more") {
    const prev = read(key("endless"));
    start("endless", prev?.results.length === 12);
  }
  if (a === "up" || a === "down") call(a);
  if (a === "share") {
    const s =
      "Bull Run · " +
      issue.company +
      " " +
      issue.year +
      " · " +
      (mode === "daily" ? run.date : "After hours") +
      "\n" +
      run.results
        .map((r) => (r.points ? "🟩" : r.choice ? "🟥" : "⬛"))
        .join("") +
      " " +
      total() / 100 +
      "/12" +
      (run.usedUntimed ? " · untimed" : "");
    try {
      await navigator.clipboard.writeText(s);
      notify("Receipt copied.");
    } catch {
      panel.innerHTML =
        '<header><h2 id="panel-title">Your receipt</h2></header><div class="panel-body"><textarea readonly aria-label="Share receipt"></textarea></div><footer><button data-act="close">Close</button></footer>';
      panel.querySelector("textarea").value = s;
      panel.showModal();
      panel.querySelector("textarea").select();
    }
  }
});
home();
