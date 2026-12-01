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
export function tutorial(panel) {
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
    '<header><h2 id="panel-title">Practice tape</h2><button class="close" data-act="close" aria-label="Close tutorial">×</button></header><div class="lesson"><div class="demo-wire"><img src="' +
    art +
    'warehouse.png" alt=""><span>MARKET WIRE<br><mark>Orders double</mark></span></div><div class="demo-chart" role="img" aria-label="Practice chart with a rising trend and a marked call price">' +
    candles +
    '<b>CALL</b></div><p aria-live="polite">Above or below the gold line?</p><div class="demo-actions"><button data-demo="down">▼ DOWN</button><button data-demo="up">▲ UP</button></div></div>';
  if (!panel.open) panel.showModal();
  for (const button of panel.querySelectorAll("[data-demo]"))
    button.onclick = () => {
      const up = button.dataset.demo === "up";
      panel.querySelector(".lesson").classList.add("played");
      panel.querySelector("p").textContent = up
        ? "Closed UP. +100 points."
        : "Closed UP. Next call?";
      const actions = panel.querySelector(".demo-actions");
      actions.innerHTML =
        '<button class="retry">Replay</button><button data-act="close">Got it ✓</button>';
      actions.querySelector(".retry").onclick = () => tutorial(panel);
      actions.lastElementChild.focus();
    };
}
