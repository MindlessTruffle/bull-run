// Pixel scenery and market tape share a low-resolution canvas.
const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function poly(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}
function seeded(seed) {
  let n = 2166136261;
  for (const ch of String(seed)) n = Math.imul(n ^ ch.charCodeAt(0), 16777619);
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function bull(x, y, scale) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  const ink = "#172017",
    dark = "#485b31",
    shade = "#789447",
    gold = "#a4bf65",
    light = "#c3d981";
  // Tail, back legs and hooves.
  poly(
    [
      [10, 27],
      [2, 28],
      [-4, 21],
      [-5, 14],
      [-11, 15],
      [-14, 10],
      [-13, 5],
      [-7, 4],
      [-4, 8],
      [-2, 17],
      [3, 22],
      [11, 22],
    ],
    ink,
  );
  rect(-12, 6, 6, 5, gold);
  rect(-4, 15, 2, 5, shade);
  poly(
    [
      [18, 32],
      [35, 33],
      [30, 43],
      [22, 48],
      [20, 55],
      [10, 55],
      [10, 49],
      [15, 43],
    ],
    ink,
  );
  poly(
    [
      [20, 35],
      [30, 36],
      [25, 42],
      [19, 46],
      [16, 51],
      [13, 51],
      [17, 43],
    ],
    dark,
  );
  poly(
    [
      [44, 32],
      [56, 33],
      [57, 43],
      [65, 48],
      [65, 54],
      [55, 54],
      [50, 48],
      [44, 44],
    ],
    ink,
  );
  poly(
    [
      [48, 34],
      [54, 36],
      [54, 44],
      [60, 48],
      [56, 49],
      [49, 44],
    ],
    dark,
  );
  // Angular shoulders and haunch.
  poly(
    [
      [4, 20],
      [9, 14],
      [17, 12],
      [25, 12],
      [31, 14],
      [39, 9],
      [45, 6],
      [57, 6],
      [65, 12],
      [69, 23],
      [61, 36],
      [50, 40],
      [40, 40],
      [34, 37],
      [25, 41],
      [18, 41],
      [10, 36],
      [5, 30],
    ],
    ink,
  );
  poly(
    [
      [8, 20],
      [14, 15],
      [24, 15],
      [31, 17],
      [40, 12],
      [46, 9],
      [55, 9],
      [62, 14],
      [64, 25],
      [57, 34],
      [48, 37],
      [37, 35],
      [27, 36],
      [20, 38],
      [13, 35],
      [8, 28],
    ],
    shade,
  );
  poly(
    [
      [10, 20],
      [16, 16],
      [24, 16],
      [31, 19],
      [39, 15],
      [38, 21],
      [28, 24],
      [22, 22],
      [14, 26],
      [9, 26],
    ],
    gold,
  );
  poly(
    [
      [39, 15],
      [47, 10],
      [54, 10],
      [59, 14],
      [53, 17],
      [49, 24],
      [42, 26],
      [36, 23],
    ],
    light,
  );
  poly(
    [
      [9, 29],
      [16, 27],
      [21, 29],
      [21, 35],
      [28, 32],
      [35, 32],
      [42, 28],
      [47, 30],
      [45, 37],
      [35, 35],
      [25, 39],
      [16, 37],
    ],
    dark,
  );
  // Foreground legs.
  poly(
    [
      [15, 32],
      [25, 34],
      [25, 43],
      [20, 49],
      [19, 57],
      [6, 57],
      [6, 51],
      [11, 47],
      [11, 40],
    ],
    ink,
  );
  poly(
    [
      [16, 33],
      [22, 35],
      [21, 42],
      [16, 48],
      [15, 53],
      [10, 53],
      [14, 46],
      [14, 40],
    ],
    shade,
  );
  rect(7, 54, 11, 3, "#333c31");
  poly(
    [
      [42, 32],
      [54, 32],
      [53, 42],
      [49, 48],
      [49, 55],
      [52, 58],
      [38, 58],
      [36, 54],
      [39, 46],
    ],
    ink,
  );
  poly(
    [
      [44, 34],
      [51, 34],
      [49, 42],
      [45, 47],
      [45, 53],
      [40, 54],
      [42, 45],
    ],
    gold,
  );
  rect(39, 55, 11, 3, "#343d31");
  // Ears, swept ivory horns and squared muzzle.
  poly(
    [
      [54, 12],
      [49, 8],
      [45, 8],
      [43, 10],
      [45, 17],
      [53, 21],
      [57, 19],
    ],
    ink,
  );
  poly(
    [
      [47, 11],
      [51, 12],
      [55, 16],
      [52, 17],
      [47, 15],
    ],
    gold,
  );
  poly(
    [
      [65, 12],
      [69, 7],
      [70, 0],
      [73, -2],
      [76, 3],
      [75, 12],
      [70, 18],
    ],
    ink,
  );
  poly(
    [
      [67, 12],
      [71, 7],
      [72, 1],
      [74, 4],
      [73, 10],
      [69, 15],
    ],
    "#e8eac8",
  );
  poly(
    [
      [54, 14],
      [62, 11],
      [70, 14],
      [75, 20],
      [75, 25],
      [83, 27],
      [85, 31],
      [83, 37],
      [76, 40],
      [65, 39],
      [59, 35],
      [54, 29],
      [51, 23],
    ],
    ink,
  );
  poly(
    [
      [55, 16],
      [62, 14],
      [69, 17],
      [72, 21],
      [72, 26],
      [78, 29],
      [79, 33],
      [72, 36],
      [63, 34],
      [57, 29],
      [54, 23],
    ],
    gold,
  );
  poly(
    [
      [54, 20],
      [59, 20],
      [62, 24],
      [62, 29],
      [68, 33],
      [65, 35],
      [59, 32],
      [55, 28],
    ],
    shade,
  );
  poly(
    [
      [55, 19],
      [49, 17],
      [45, 13],
      [43, 6],
      [44, 0],
      [47, -3],
      [47, 3],
      [50, 8],
      [57, 10],
      [61, 14],
      [60, 18],
    ],
    ink,
  );
  poly(
    [
      [55, 16],
      [50, 14],
      [47, 10],
      [45, 6],
      [45, 1],
      [48, 7],
      [51, 10],
      [57, 12],
      [59, 15],
    ],
    "#f5f2d2",
  );
  rect(64, 21, 8, 2, ink);
  rect(68, 23, 4, 3, ink);
  rect(69, 23, 1, 1, "#f3f5da");
  poly(
    [
      [69, 29],
      [75, 27],
      [81, 29],
      [82, 32],
      [80, 36],
      [73, 37],
      [67, 35],
      [67, 32],
    ],
    "#c1c998",
  );
  rect(77, 30, 3, 2, ink);
  rect(71, 31, 2, 2, ink);
  rect(77, 35, 2, 4, "#e1ba55");
  rect(79, 37, 3, 2, "#e1ba55");
  rect(82, 34, 2, 4, "#e1ba55");
  ctx.restore();
}
function candle(x, open, close, high, low, width) {
  const c = close < open ? "#a9d968" : "#ed8179";
  rect(x + Math.floor(width / 2), high, 1, Math.max(1, low - high), c);
  rect(x, Math.min(open, close), width, Math.max(2, Math.abs(close - open)), c);
}
function drawScene(t, market) {
  const w = Math.max(210, Math.round(canvas.clientWidth / 2)),
    h = Math.round(canvas.clientHeight / 2);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  rect(0, 0, w, h, "#272c29");
  for (let x = 0; x < w; x += 16) rect(x, 0, 1, h, "#323833");
  for (let y = 0; y < h; y += 16) rect(0, y, w, 1, "#323833");
  if (market) {
    drawMarket(w, h, market);
    return;
  }
  const rand = seeded(211);
  for (let i = 0; i < w / 3; i++) {
    const x = rand() * w,
      y = rand() * h;
    rect(x, y, 1, 1, "#515950");
  }
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -3; x < w; ) {
      const bw = 6 + Math.floor(rand() * 12),
        bh = 6 + Math.floor(rand() * 24);
      rect(x, h - 12 - bh, bw, bh + 12, layer ? "#353d36" : "#414941");
      for (let by = h - 9 - bh; by < h - 10; by += 4)
        for (let bx = x + 2; bx < x + bw - 1; bx += 4)
          if (rand() > 0.55) rect(bx, by, 1, 2, "#646d56");
      x += bw + 2;
    }
  }
  // Two wings of candlesticks frame the bull while leaving title clear.
  const step = w < 300 ? 10 : 14;
  let previous = h * 0.78;
  for (let i = 0, x = -4; x < w + 2; x += step, i++) {
    const z = x / w;
    const y =
      h *
        (0.71 -
          0.18 * Math.sin(z * 8 + 0.2) +
          0.13 * Math.sin(z * 18) -
          0.27 * z) +
      (rand() - 0.5) * 10;
    if (z < 0.34 || z > 0.66)
      candle(
        x,
        previous,
        y,
        Math.min(previous, y) - 3 - rand() * 6,
        Math.max(previous, y) + 3 + rand() * 5,
        step - 5,
      );
    previous = y;
  }
  const base = h - 18,
    bs = w < 300 ? 1 : Math.min(1.38, h / 140);
  ctx.fillStyle = "#1b211c";
  ctx.beginPath();
  ctx.ellipse(w * 0.5, base + 1, 47 * bs, 4, 0, 0, 7);
  ctx.fill();
  bull(
    w / 2 - 35 * bs,
    base -
      58 * bs +
      (reduced.matches ? 0 : Math.floor(Math.sin(t / 420) * 1.1)),
    bs,
  );
}
function drawMarket(w, h, m) {
  const bars = m.path.slice(Math.max(0, m.at - 27), m.at + 1),
    last = bars.at(-1),
    v = bars.flatMap((b) => [b.h, b.l]);
  if (m.entry) v.push(m.entry);
  const lo = Math.min(...v) - 0.4,
    hi = Math.max(...v) + 0.4;
  const top = 40,
    bottom = h - 22,
    yy = (p) => bottom - ((p - lo) / (hi - lo)) * (bottom - top);
  const step = (w - 55) / 28;
  if (m.entry) {
    const y = yy(m.entry);
    for (let x = 0; x < w - 35; x += 5) rect(x, y, 2, 1, "#d7b66b");
    ctx.font = "9px VT";
    ctx.fillStyle = "#edd496";
    ctx.fillText("ENTRY", 5, y - 2);
  }
  bars.forEach((b, i) =>
    candle(
      8 + i * step,
      yy(b.o),
      yy(b.c),
      yy(b.h),
      yy(b.l),
      Math.max(3, Math.floor(step * 0.62)),
    ),
  );
  const y = yy(last.c);
  for (let x = 0; x < w - 38; x += 4) rect(x, y, 2, 1, "#829374");
  rect(w - 39, y - 5, 37, 11, "#c5e799");
  ctx.fillStyle = "#233021";
  ctx.font = "10px VT";
  ctx.fillText(last.c.toFixed(2), w - 35, y + 3);
}
