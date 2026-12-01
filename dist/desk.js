import { bulletin } from "./bulletin.js";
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
export function tutorial(panel, daily = false) {
  const values = [30, 38, 34, 45, 53, 49, 58, 67, 77],
    cutoff = 5;
  const candles = values
    .map(
      (v, i) =>
        '<i aria-hidden="true" class="demo-candle ' +
        (i > cutoff ? "future " : "") +
        (v < (values[i - 1] || 0) ? "red" : "") +
        '" style="--x:' +
        i +
        ";--bottom:" +
        v +
        "%;--delay:" +
        i * 0.075 +
        's"></i>',
    )
    .join("");
  panel.innerHTML =
    '<header><h2 id="panel-title">Practice round</h2><button class="skip-tutorial" data-act="close" aria-label="Skip tutorial">Skip tutorial</button></header><div class="practice-stage"><section class="candle-guide" hidden><span class="practice-step">2 / 4 · Read a candle</span><h3>One candle, one trading day</h3><div class="candle-pair"><figure><figcaption>Green · rose</figcaption><div class="candle-figure"><i></i><span>High $13</span><span>Close $12</span><span>Open $10</span><span>Low $9</span></div></figure><figure><figcaption>Red · fell</figcaption><div class="candle-figure fall"><i></i><span>High $13</span><span>Open $12</span><span>Close $10</span><span>Low $9</span></div></figure></div><p>The body connects open and close. The wick reaches the day’s high and low.</p><button class="try-call">Try a practice call ▸</button></section><div class="lesson" hidden><span class="practice-step">3 / 4 · Make your call</span><div class="demo-chart" role="img" aria-label="Example price chart with the call marked at ten dollars">' +
    candles +
    '<b>$10</b></div><p aria-live="polite">Will it close above or below $10?</p><div class="demo-actions"><button data-demo="down">▼ Down</button><button data-demo="up">▲ Up</button></div></div></div>';
  if (!panel.open) panel.showModal();
  const stage = panel.querySelector(".practice-stage"),
    lesson = stage.querySelector(".lesson"),
    guide = stage.querySelector(".candle-guide");
  guide.querySelector("button").onclick = () => {
    guide.hidden = true;
    lesson.hidden = false;
    lesson.querySelector("button").focus({ preventScroll: true });
  };
  const board = bulletin({
    host: stage,
    title: "Read the news",
    stories:
      '<article class="story"><img src="assets/dividend/warehouse.png" alt=""><div><span class="dateline">Practice company</span><p>New orders <mark>double</mark>.</p></div></article>',
    duration: 3200,
    prepare() {
      guide.hidden = false;
    },
    onDone() {
      guide.querySelector("button")?.focus({ preventScroll: true });
    },
  });
  const cleanup = () => board.destroy();
  panel.addEventListener("close", cleanup, { once: true });
  for (const button of lesson.querySelectorAll("[data-demo]"))
    button.onclick = () => {
      const hit = button.dataset.demo === "up";
      lesson.classList.add("played");
      lesson.querySelector(".practice-step").textContent =
        "4 / 4 · Closing bell";
      lesson.querySelector("p").textContent = hit
        ? "It closed above $10. +100 points."
        : "It closed above $10. That was an UP month.";
      const actions = lesson.querySelector(".demo-actions");
      actions.innerHTML =
        '<button class="retry">Replay</button><button data-act="close">' +
        (daily ? "Start daily ▸" : "Done ✓") +
        "</button>";
      actions.firstElementChild.onclick = () => {
        panel.removeEventListener("close", cleanup);
        cleanup();
        tutorial(panel, daily);
      };
      actions.lastElementChild.focus();
    };
}
