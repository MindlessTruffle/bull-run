import { bulletin } from "./bulletin.js";
let activeBoard;
import { createDescentEngine } from "./vendor/descent.js";
import { newsTile, tutorial } from "./desk.js";
import { chartMarkup, createChart } from "./explorer.js";
const MOVE_MS = 30000;
let explorer;
const $ = (s, p = document) => p.querySelector(s);
const ocean = $("#ocean"),
  root = $(".ds-root"),
  controls = $("#controls"),
  panel = $("#panel");
const [archive, schedule, history] = await Promise.all(
  ["archive", "schedule", "history"].map((n) =>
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
    remaining: MOVE_MS,
    moveDuration: MOVE_MS,
    board: (previous?.board || 0) + 1,
    career: previous?.career || 0,
  };
}
function setPhase(v) {
  phase = root.dataset.phase = v;
}
function clearFlow() {
  activeBoard?.destroy();
  activeBoard = null;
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
  explorer?.destroy();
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
    c.company.toUpperCase() + " / " + c.year + " · 12 months · 30s per call",
  );
  controls.innerHTML =
    '<section class="ds-intro"><div class="ds-intro-inner"><button class="learn" data-act="learn">▷ How to play</button><div class="intro-actions"><button class="edit-promo" data-act="endless"><small>After hours</small><span class="sprite"><img src="assets/dividend/mascot.png" alt=""></span>Endless market</button><button class="ds-begin-btn" data-act="daily">▼ ' +
    (prior?.results.length === 12
      ? "DAILY RECEIPT"
      : prior
        ? "RESUME DAILY"
        : "PLAY DAILY") +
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
  if (!run.moveDuration) {
    run.remaining = Math.min(MOVE_MS, run.remaining + (MOVE_MS - 8000));
    run.moveDuration = MOVE_MS;
    save();
  }
  issue = byId.get(run.id);
  create(issue.company.toUpperCase() + " · " + issue.year, "THE CLOSING CALL");
  engine.restore(run.results.length, "", run.results);
  ocean.dataset.streak = String(streak());
  if (run.results.length === 12) finish();
  else round();
}
function round() {
  explorer?.destroy();
  clearFlow();
  setPhase("preview");
  current = run.results.length;
  const m = issue.months[current],
    cut = m.bars[m.cutoff],
    label = monthName(current) + " " + issue.year;
  engine.descendToRound(current, label, 350);
  controls.innerHTML =
    '<section class="trading-floor"><header class="month-head"><div><span class="eyebrow">' +
    esc(mode === "daily" ? "DAILY EDITION" : "AFTER HOURS") +
    " / " +
    issue.symbol +
    "</span><h1>" +
    label +
    '</h1></div><div class="quote"><span>' +
    miniDate(cut[0]) +
    " CLOSE</span><strong>" +
    price(cut[4]) +
    "</strong></div></header>" +
    chartMarkup +
    '<details class="news-drawer"><summary>▤ Market wire · ' +
    run.news[current].length +
    '</summary><div class="stories">' +
    run.news[current].map((n) => newsTile(n, miniDate, esc)).join("") +
    '</div></details><div class="command"><div class="decision"><span class="question">Month-end close: above or below ' +
    price(cut[4]) +
    '?</span><div class="call-controls"><button data-act="down" disabled>▼ DOWN</button><button data-act="up" disabled>▲ UP</button></div></div><div class="timebox"><span class="ds-time-digits">30</span><span>SEC</span></div><div class="ds-fuse"><div class="ds-fuse-fill"></div></div></div></section>';
  const date = new Date(cut[0] + "T12:00:00Z");
  date.setUTCFullYear(date.getUTCFullYear() - 1);
  const from = date.toISOString().slice(0, 10);
  const known = history[issue.id]
    .concat(
      issue.months.slice(0, current).flatMap((v) => v.bars),
      m.bars.slice(0, m.cutoff + 1),
    )
    .filter((b) => b[0] > from);
  remaining = run.remaining;
  save();
  function ready() {
    if (phase !== "preview" && phase !== "briefing") return;
    controls.querySelector(".monthly-brief")?.remove();
    $(".trading-floor").hidden = false;
    run.readMonth = current;
    save();
    cancelAnimationFrame(animation);
    clearTimeout(hold);
    explorer.ready();
    setPhase("answering");
    document
      .querySelectorAll(".call-controls button")
      .forEach((b) => (b.disabled = false));
    if (document.hidden && !panel.open) menu();
    else clock();
  }
  function brief() {
    if (phase !== "preview") return;
    clearFlow();
    run.openingSeen = true;
    save();
    if (run.readMonth === current) {
      ready();
      return;
    }
    setPhase("briefing");
    $(".trading-floor").hidden = true;
    const floor = $(".trading-floor"),
      items = run.news[current];
    const words = items.reduce(
      (n, item) => n + item.title.trim().split(/\s+/).length,
      0,
    );
    activeBoard = bulletin({
      host: controls,
      title: label,
      stories: items.map((n) => newsTile(n, miniDate, esc)).join(""),
      duration: Math.max(6500, 1800 + words * 280),
      blocked: () => panel.open,
      prepare() {
        floor.hidden = false;
        floor.inert = true;
        explorer.ready();
      },
      onDone() {
        activeBoard = null;
        floor.inert = false;
        ready();
        const h = floor.querySelector("h1");
        h.tabIndex = -1;
        if (!panel.open) h.focus({ preventScroll: true });
      },
    });
    engine.printTick();
  }
  explorer = createChart(
    $(".chart-lab"),
    known,
    m.bars.length - m.cutoff - 1,
    brief,
  );
  if (current !== 0 || run.openingSeen) {
    brief();
    return;
  }
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 300
      : 2400,
    entered = performance.now();
  function playback(t) {
    if (phase !== "preview") return;
    const f = Math.min(1, (t - entered) / duration);
    explorer.replay(duration === 300 ? 1 : f);
    if (f < 1) animation = requestAnimationFrame(playback);
  }
  explorer.replay(duration === 300 ? 1 : 0);
  animation = requestAnimationFrame(playback);
  hold = setTimeout(brief, duration);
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
    $(".ds-fuse-fill").style.transform = "scaleX(" + remaining / MOVE_MS + ")";
    engine.setUrgency(1 - remaining / MOVE_MS);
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
  explorer.lock();
  $(".news-drawer").open = false;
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
  run.remaining = MOVE_MS;
  run.career += hit ? 1 : 0;
  save();
  ocean.dataset.streak = String(streak());
  if (choice)
    engine.submitFx($('[data-act="' + choice + '"]').getBoundingClientRect());
  $(".command").innerHTML =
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
  const card = $(".trading-floor");
  card.classList.add(hit ? "right-call" : "wrong-call");
  const summary = document.createElement("span");
  summary.className = "question sr-only";
  card.append(summary);
  $(".question").textContent =
    (choice ? "You called " + choice.toUpperCase() + ". " : "") +
    "The month closed " +
    direction.toUpperCase() +
    ".";
  const t0 = performance.now(),
    duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 950;
  const banner = $(".reveal-dock"),
    verdict = banner.innerHTML,
    finalLine = $(".question").textContent;
  banner.innerHTML = '<div class="call-result">UNSEALING THE TAPE…</div>';
  $(".question").textContent = choice
    ? "Your " + choice.toUpperCase() + " call is locked."
    : "Time is up. Here comes the closing tape.";
  card.classList.remove("right-call", "wrong-call");
  let printed = m.cutoff;
  function reveal(t) {
    const f = duration ? Math.min(1, (t - t0) / duration) : 1;
    explorer.reveal(
      m.bars.slice(
        m.cutoff + 1,
        m.cutoff + 1 + Math.round(f * (m.bars.length - 1 - m.cutoff)),
      ),
    );
    const tick = m.cutoff + Math.round(f * (m.bars.length - 1 - m.cutoff));
    if (tick > printed) {
      engine.printTick();
      printed = tick;
    }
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
        ? "DAILY DIVIDEND ×" + streak()
        : "BULLSEYE"
      : "CLOSING BELL";
    $(".ds-landed .tpts").textContent = "+" + points + " PTS";
    const stamp = document.createElement("strong");
    stamp.className = "settlement " + (hit ? "paid" : "closed");
    stamp.textContent = hit
      ? streak() > 1
        ? "STREAK ×" + streak()
        : "+100 PTS"
      : "CLOSED";
    card.append(stamp);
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
  explorer?.destroy();
  clearFlow();
  setPhase("done");
  engine.finale();
  const wins = total() / 100;
  let best = 0,
    chain = 0;
  for (const r of run.results) {
    chain = r.points ? chain + 1 : 0;
    best = Math.max(chain, best);
  }
  const cells = run.results
    .map((r, i) => {
      const outcome = r.points ? "correct" : r.choice ? "missed" : "no call",
        symbol = r.points ? "✓" : r.choice ? "×" : "–";
      return (
        '<button class="month-cell ' +
        (r.points ? "won" : r.choice ? "lost" : "neutral") +
        '" data-month="' +
        i +
        '" aria-label="' +
        monthName(i) +
        ", " +
        outcome +
        ', review month"><span>' +
        monthName(i).slice(0, 3) +
        "</span><b>" +
        symbol +
        "</b></button>"
      );
    })
    .join("");
  controls.innerHTML =
    '<section class="ds-done closing-sheet"><div class="report"><header><span class="edition">CLOSING REPORT</span><span>' +
    esc(
      mode === "daily"
        ? run.date
        : "Board " + run.board + " · " + run.career + " career hits",
    ) +
    '</span></header><h1 tabindex="-1">' +
    issue.company +
    " <small>" +
    issue.year +
    '</small></h1><div class="report-stats"><div><strong>' +
    wins +
    "<small>/12</small></strong><span>Correct calls</span></div><div><strong>" +
    total() +
    "</strong><span>Points</span></div><div><strong>" +
    best +
    '</strong><span>Best streak</span></div></div><div class="month-caption">Select a month to review</div><div class="month-grid">' +
    cells +
    '</div><div class="report-actions"><button data-act="share">Copy result</button><button data-act="more">' +
    (mode === "daily" ? "Play endless" : "Next year") +
    '</button><button data-act="home">Home</button></div></div></section>';
  $(".report h1").focus({ preventScroll: true });
  $(".month-grid").onclick = (e) => {
    const button = e.target.closest("[data-month]");
    if (!button) return;
    const i = Number(button.dataset.month),
      r = run.results[i],
      m = issue.months[i],
      cut = m.bars[m.cutoff],
      last = m.bars.at(-1);
    panel.innerHTML =
      '<header><h2 id="panel-title">' +
      monthName(i) +
      " " +
      issue.year +
      '</h2><button class="close" data-act="close" aria-label="Close review">×</button></header><div class="panel-body month-review"><p>Your call: <b>' +
      esc(r.choice?.toUpperCase() || "NO CALL") +
      "</b> · Actual: <b>" +
      esc(r.direction.toUpperCase()) +
      "</b> · +" +
      r.points +
      " pts</p><p>" +
      miniDate(cut[0]) +
      " " +
      price(cut[4]) +
      " → " +
      miniDate(last[0]) +
      " " +
      price(last[4]) +
      " (" +
      (r.pct >= 0 ? "+" : "") +
      r.pct.toFixed(2) +
      "%)</p>" +
      run.news[i]
        .map(
          (n) =>
            '<p><a target="_blank" rel="noopener" href="' +
            esc(n.url) +
            '">' +
            esc(n.title) +
            "</a> · " +
            esc(n.source) +
            "</p>",
        )
        .join("") +
      '<a target="_blank" rel="noopener" href="https://finance.yahoo.com/quote/' +
      issue.symbol +
      '/history/">Historical prices · Yahoo Finance</a></div><footer><button data-act="close">Back to report</button></footer>';
    panel.showModal();
  };
}
function menu() {
  freeze();
  panel.innerHTML =
    '<header><h2 id="panel-title">Market break</h2><button class="close" data-act="close" aria-label="Close">×</button></header><div class="panel-body"><p>Read the bulletin. Then choose whether the stock will close above or below the marked price. Each correct call earns 100 points.</p><button data-act="learn" class="learn">▷ Practice a call</button><label><input type="checkbox" id="relaxed" ' +
    (read("relaxed") ? "checked" : "") +
    '> Untimed predictions</label><p>Keyboard: ↑ or W for UP, ↓ or S for DOWN. P pauses.</p></div><footer><button class="quiet" data-act="home">Back to home</button><button class="primary" data-act="close">Resume</button></footer>';
  if (!panel.open) panel.showModal();
  activeBoard?.sync();
  $("#relaxed").onchange = (e) => write("relaxed", e.target.checked);
}
panel.onclose = () => {
  activeBoard?.sync();
  clock();
};
$("#menu").onclick = menu;
document.addEventListener("visibilitychange", () => {
  if (document.hidden && phase === "answering" && !panel.open) menu();
  else if (!document.hidden) clock();
});
window.addEventListener("pagehide", freeze);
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
  if (a === "learn") {
    freeze();
    tutorial(panel);
    activeBoard?.sync();
  }
  if (a === "menu") menu();
  if (a === "close") panel.close();
  if (a === "daily") {
    if (!read("firstDailyTutorial") && !read(key("daily"))) {
      tutorial(panel, true);
      panel.addEventListener(
        "close",
        () => {
          write("firstDailyTutorial", true);
          start("daily");
        },
        { once: true },
      );
    } else {
      write("firstDailyTutorial", true);
      start("daily");
    }
  }
  if (a === "endless") start("endless");
  if (a === "more") {
    const prev = read(key("endless"));
    start("endless", prev?.results.length === 12);
  }
  if (a === "up" || a === "down") call(a);
  if (a === "share") {
    const s =
      "Daily Dividend · " +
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
