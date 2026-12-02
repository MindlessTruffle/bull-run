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
// Keep the real controls in place. The transparent center is the active target.
export function tutorial(root, onDecision, onSkip) {
  const steps = [
    ["[data-range=year]", "Tap 1Y", "See the year leading into January."],
    ['[data-range="63"]', "Tap 3M", "Look at the last three months."],
    [
      '[data-range="21"]',
      "Tap 1M",
      "One candle is one trading day. Green rose, red fell.",
    ],
    [
      ".call-controls",
      "Make your January call",
      "Will the month close above or below the marked price?",
    ],
  ];
  const overlay = document.createElement("div");
  overlay.className = "chart-guide";
  overlay.innerHTML =
    '<div class="guide-frame"></div><div class="guide-note"><div aria-live="polite"><small></small><h2></h2><p></p></div><button type="button">Skip tutorial</button></div>';
  root.append(overlay);
  const frame = overlay.firstElementChild,
    note = overlay.lastElementChild;
  const controller = new AbortController(),
    options = { signal: controller.signal };
  let step = 0,
    target;
  const buttons = [...root.querySelectorAll("button, canvas[tabindex]")].filter(
    (el) => !overlay.contains(el) && !el.inert,
  );
  function position() {
    const r = target.getBoundingClientRect(),
      bounds = root.getBoundingClientRect();
    const x = r.left - bounds.left,
      y = r.top - bounds.top;
    Object.assign(frame.style, {
      left: x - 3 + "px",
      top: y - 3 + "px",
      width: r.width + 6 + "px",
      height: r.height + 6 + "px",
    });
    const left = Math.max(
      8,
      Math.min(
        x + r.width / 2 - note.offsetWidth / 2,
        bounds.width - note.offsetWidth - 8,
      ),
    );
    note.style.left = left + "px";
    note.style.top = Math.max(5, y - note.offsetHeight - 14) + "px";
  }
  function show() {
    const [selector, title, copy] = steps[step];
    target = root.querySelector(selector);
    note.querySelector("small").textContent =
      "JANUARY · " + (step + 1) + " / 4";
    note.querySelector("h2").textContent = title;
    note.querySelector("p").textContent = copy;
    buttons.forEach(
      (el) => (el.inert = !(target === el || target.contains(el))),
    );
    (target.matches("button") ? target : target.querySelector("button")).focus({
      preventScroll: true,
    });
    position();
  }
  function destroy() {
    controller.abort();
    observer.disconnect();
    overlay.remove();
    buttons.forEach((el) => (el.inert = false));
  }
  const observer = new ResizeObserver(position);
  show();
  observer.observe(root);
  observer.observe(note);
  observer.observe(root.querySelector(".chart-tools"));
  window.addEventListener("resize", position, options);
  root.addEventListener(
    "click",
    (e) => {
      if (step === 3 || !target.contains(e.target)) return;
      step++;
      show();
      if (step === 3) onDecision();
    },
    options,
  );
  overlay.querySelector("button").onclick = onSkip;
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        onSkip();
      }
    },
    { capture: true, signal: controller.signal },
  );
  return destroy;
}
