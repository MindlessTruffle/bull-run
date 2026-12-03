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
export function tutorial(root, onDecision, onSkip, sound, onStep) {
  const steps = [
    ["[data-range=year]", "Tap 1Y"],
    ['[data-range="63"]', "Tap 3M"],
    ['[data-range="21"]', "Tap 1M"],
    [".call-controls", "January: up or down?"],
  ];
  const overlay = document.createElement("div");
  overlay.className = "chart-guide";
  overlay.innerHTML =
    '<svg class="guide-shade" aria-hidden="true"><path fill-rule="evenodd"/></svg><div class="guide-frame"></div><div class="guide-note"><h2 aria-live="polite"></h2><button type="button" aria-label="Skip tutorial">Skip</button></div>';
  root.append(overlay);
  const shade = overlay.querySelector("path"),
    frame = overlay.querySelector(".guide-frame"),
    note = overlay.lastElementChild;
  const controller = new AbortController(),
    options = { signal: controller.signal };
  let step = 0,
    target, reminder;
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
    // Cut separate windows in one scrim so their shadows never cover each other.
    const rectangle = (left, top, width, height) =>
      `M${left} ${top}h${width}v${height}h${-width}Z`;
    let windows = rectangle(0, 0, bounds.width, bounds.height) +
      rectangle(x - 3, y - 3, r.width + 6, r.height + 6);
    const decision = step === steps.length - 1;
    if (decision) {
      const plot = root.querySelector(".tape").getBoundingClientRect();
      const top = Math.max(plot.top, root.querySelector(".year-route").getBoundingClientRect().bottom + 4);
      const bottom = Math.min(plot.bottom, root.querySelector(".chart-tools").getBoundingClientRect().top - 4);
      if (bottom > top) windows += rectangle(plot.left - bounds.left, top - bounds.top, plot.width, bottom - top);
    }
    shade.setAttribute("d", windows);
    const left = Math.max(
      8,
      Math.min(
        x + r.width / 2 - note.offsetWidth / 2,
        bounds.width - note.offsetWidth - 8,
      ),
    );
    note.style.left = (decision ? (bounds.width - note.offsetWidth) / 2 : left) + "px";
    note.style.top = (decision ? 6 : Math.max(5, y - note.offsetHeight - 14)) + "px";
  }
  function show() {
    onStep(["start", "1y", "3m", "1m"][step]);
    sound("guide");
    const [selector, title] = steps[step];
    target = root.querySelector(selector);
    note.querySelector("h2").textContent = title;
    buttons.forEach(
      (el) => (el.inert = !(target === el || target.contains(el))),
    );
    (target.matches("button") ? target : target.querySelector("button")).focus({
      preventScroll: true,
    });
    position();
  }
  function destroy() {
    clearTimeout(reminder);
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
      if (step === 3) {
        onDecision();
        reminder = setTimeout(() => {
          sound("guide");
          const choices = document.createElement("div");
          choices.className = "guide-choices";
          choices.setAttribute("role", "group");
          choices.setAttribute("aria-label", "Make your January call");
          for (const side of ["down", "up"]) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "guide-" + side;
            button.textContent = side === "up" ? "▲ Up" : "▼ Down";
            button.onclick = () => target.querySelector('[data-act="' + side + '"]').click();
            choices.append(button);
          }
          note.append(choices);
          note.classList.add("awaiting-call");
          position();
        }, 5000);
      }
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
        sound("switch");
        onSkip();
      }
    },
    { capture: true, signal: controller.signal },
  );
  return destroy;
}
