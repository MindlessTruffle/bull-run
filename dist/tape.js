export function drawTape(canvas, month, last) {
  const w = Math.max(200, canvas.clientWidth),
    h = Math.max(70, canvas.clientHeight),
    dpr = Math.min(2, devicePixelRatio || 1);
  const width = Math.round(w * dpr),
    height = Math.round(h * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const bars = month.bars.slice(0, last + 1),
    high = Math.max(...bars.map((b) => b[2])),
    low = Math.min(...bars.map((b) => b[3])),
    range = high - low || 1;
  const left = w < 600 ? 14 : Math.max(32, w * 0.04),
    right = w - (w < 600 ? 47 : 75),
    top = Math.min(24, h * 0.1),
    bottom = h - 26,
    step = (right - left) / month.bars.length,
    yy = (p) => bottom - ((p - low) / range) * (bottom - top);
  const line = (x, y, x2, y2, color, dash = []) => {
    g.strokeStyle = color;
    g.lineWidth = 1;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x2, y2);
    g.stroke();
    g.setLineDash([]);
  };
  g.font = (w < 600 ? 14 : 18) + "px VT323, monospace";
  g.textAlign = "left";
  const rows = h < 130 ? 2 : 4;
  for (let i = 0; i <= rows; i++) {
    const v = low + (range * i) / rows,
      y = yy(v);
    line(left, y, right, y, "#afc3b329");
    g.fillStyle = "#bdc9bf";
    g.fillText(v.toFixed(2), right + 6, y + 4);
  }
  for (let i = 0; i < month.bars.length; i += 3)
    line(
      left + (i + 0.5) * step,
      0,
      left + (i + 0.5) * step,
      bottom,
      "#bdc9bf14",
    );
  const boundary = left + (month.cutoff + 1) * step,
    call = month.bars[month.cutoff][4];
  g.fillStyle = "#0f151752";
  g.fillRect(boundary, 0, right - boundary, bottom);
  line(boundary, 1, boundary, bottom, "#e7c68088", [4, 5]);
  line(left, yy(call), right, yy(call), "#e7c68088", [4, 5]);
  bars.forEach((b, i) => {
    const x = left + (i + 0.5) * step,
      y1 = yy(b[1]),
      y2 = yy(b[4]),
      cw = Math.max(3, Math.floor(step * 0.55));
    g.fillStyle = b[4] >= b[1] ? "#8de8a8" : "#f88b83";
    g.fillRect(
      Math.floor(x),
      yy(b[2]),
      Math.max(1, Math.min(3, cw / 5)),
      Math.max(2, yy(b[3]) - yy(b[2])),
    );
    g.fillRect(
      Math.floor(x - cw / 2),
      Math.min(y1, y2),
      cw,
      Math.max(3, Math.abs(y1 - y2)),
    );
  });
  g.fillStyle = "#c7d2c8";
  g.fillText(month.bars[0][0].slice(-2), left, h - 6);
  g.textAlign = "right";
  g.fillText(month.bars.at(-1)[0].slice(-2), right, h - 6);
  g.textAlign = "center";
  g.fillStyle = "#eed08a";
  g.fillText("CALL", boundary, h - 6);
  if (last === month.cutoff) {
    g.fillStyle = "#d5dfd2aa";
    g.fillText(
      w < 500 ? "SEALED" : "TAPE SEALED",
      (right + boundary) / 2,
      top + 18,
    );
  }
}
