import { chartMarkup, createChart } from "./explorer.js";
const art = "assets/dividend/";
const important =
  /\b(?:S&P 500|Kindle(?: Fire HD| DX)?|iPhone(?: [\dA-Z]+)?|iPad(?: Air| Pro)?|App Store|AWS|AmazonWireless|Roku|Microsoft|Windows|Apple Watch|MacBook Pro|Apple Pay|Android|sales|preorders|earnings|revenue|profit|dividend|on-demand|demand|guidance|stock|launch(?:es)?|quarterly|records?|gains?|loses?|falls?|climbs?|cloud|acqui\w+|\d+(?:[.,]\d+)*(?:%| billion| million)?)/gi;
function classify(n) {
  const s = n.title.toLowerCase();
  if (/(market|stock) tape/i.test(n.source))
    return /loses|falls|down|drops/.test(s)
      ? ["market-down", "Market tape"]
      : ["market-up", "Market tape"];
  if (
    /kindle|phone|ipad|ios|mac|app |apps |windows|radio|watch|device|digital|rok[u]|tablet|android|safari/.test(
      s,
    )
  )
    return ["device", "Technology"];
  if (
    /stor[e]|shipping|deliver|rental|retail|shop|gift|packag|order|books|textbook/.test(
      s,
    )
  )
    return ["warehouse", "Retail"];
  return ["digest", "Company news"];
}
export function newsTile(n, date, esc) {
  const [image, tag] = classify(n);
  let out = "",
    last = 0,
    count = 0;
  for (const m of n.title.matchAll(important)) {
    if (count++ === 3) break;
    out += esc(n.title.slice(last, m.index)) + "<mark>" + esc(m[0]) + "</mark>";
    last = m.index + m[0].length;
  }
  out += esc(n.title.slice(last));
  return (
    '<article class="story"><img alt="" src="' +
    art +
    image +
    '.png"><div><div class="dateline"><time>' +
    date(n.date) +
    "</time><span>" +
    tag +
    "</span></div><p>" +
    out +
    "</p></div></article>"
  );
}
export function tutorial(root, onExit, daily) {
  const focus = document.activeElement;
  const scene = document.createElement("section");
  scene.className = "floor-practice";
  scene.setAttribute("aria-label", "Practice on the trading floor");
  scene.innerHTML = `<header><div><small>OPENING BELL · PRACTICE</small><h1>Read the tape</h1></div><button class="skip-tutorial">Skip tutorial</button></header>
  <div class="candle-key"><i></i><span><b>Body</b> Open to close<br><b>Wick</b> High to low</span><span class="color-key">Green rises<br><em>Red falls</em></span></div>
  ${chartMarkup}
  <footer><h2 aria-live="polite">Will it close above $10?</h2><div><button data-demo="down"><img class="action-sprite point-down" src="assets/dividend/play.png" alt=""> Down</button><button data-demo="up"><img class="action-sprite point-up" src="assets/dividend/play.png" alt=""> Up</button></div></footer>`;
  const siblings = [...root.children].filter((el) => !el.inert);
  siblings.forEach((el) => (el.inert = true));
  root.append(scene);
  const closes = [
    8.2, 8.6, 8.4, 8.9, 9.2, 9, 9.5, 9.7, 9.4, 10, 10.3, 10.1, 10.6,
  ];
  const bars = closes.map((close, i) => {
    const open = closes[i - 1] ?? 8;
    return [
      "2000-01-" + String(i + 1).padStart(2, "0"),
      open,
      Math.max(open, close) + 0.18,
      Math.min(open, close) - 0.16,
      close,
    ];
  });
  const chart = createChart(
    scene.querySelector(".chart-lab"),
    bars.slice(0, 10),
    3,
    () => {},
  );
  chart.ready();
  const skip = scene.querySelector(".skip-tutorial");
  let timers = [];
  function leave() {
    timers.forEach(clearTimeout);
    document.removeEventListener("keydown", key);
    chart.destroy();
    scene.remove();
    siblings.forEach((el) => (el.inert = false));
    focus?.focus();
    onExit();
  }
  function key(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      leave();
    }
  }
  document.addEventListener("keydown", key);
  skip.onclick = leave;
  skip.focus();
  scene.querySelector("footer").onclick = (e) => {
    if (e.target.closest("[data-start]")) {
      leave();
      return;
    }
    const btn = e.target.closest("[data-demo]");
    if (!btn) return;
    chart.lock();
    for (let i = 1; i <= 3; i++)
      timers.push(
        setTimeout(() => chart.reveal(bars.slice(10, 10 + i)), i * 110),
      );
    scene.querySelector("footer h2").textContent =
      (btn.dataset.demo === "up" ? "Bullseye! " : "It rose. ") + "$10 → $10.60";
    const action = document.createElement("button");
    action.dataset.start = "";
    action.textContent = daily ? "Start daily" : "Back to game";
    btn.parentElement.replaceChildren(action);
    action.focus();
  };
}
