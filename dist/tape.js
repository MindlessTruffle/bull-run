export function drawTape(canvas, month, last) {
  const w = Math.max(220, canvas.clientWidth),
    h = canvas.clientHeight,
    scale = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * scale;
  canvas.height = h * scale;
  const g = canvas.getContext("2d");
  g.scale(scale, scale);
  const bars = month.bars.slice(0, last + 1),
    high = Math.max(...bars.map((b) => b[2])),
    low = Math.min(...bars.map((b) => b[3])),
    range = high - low || 1;
  const yy = (p) => 8 + ((high - p) / range) * (h - 30),
    right = w - 47,
    step = (right - 6) / month.bars.length;
  g.fillStyle = "#262b29";
  g.fillRect(0, 0, w, h);
  g.font = "13px VT323, monospace";
  g.textAlign = "left";
  for (let i = 0; i < 3; i++) {
    const val = low + (range * i) / 2,
      y = Math.round(yy(val));
    g.fillStyle = "#414744";
    g.fillRect(0, y, right, 1);
    g.fillStyle = "#b2bcb4";
    g.fillText(val.toFixed(2), right + 4, y + 4);
  }
  const boundary = 5 + (month.cutoff + 1) * step;
  g.fillStyle = "#ffffff08";
  g.fillRect(boundary, 0, right - boundary, h - 14);
  g.strokeStyle = "#c1c8bd";
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(boundary, 0);
  g.lineTo(boundary, h - 15);
  g.stroke();
  g.setLineDash([]);
  bars.forEach((b, i) => {
    const x = 5 + (i + 0.5) * step,
      y1 = yy(b[1]),
      y2 = yy(b[4]);
    g.fillStyle = b[4] >= b[1] ? "#8ee7a1" : "#ff8a84";
    g.fillRect(Math.floor(x), yy(b[2]), 1.5, Math.max(1, yy(b[3]) - yy(b[2])));
    g.fillRect(
      Math.round(x - step * 0.29),
      Math.min(y1, y2),
      Math.max(3, Math.floor(step * 0.58)),
      Math.max(2, Math.abs(y1 - y2)),
    );
  });
  g.fillStyle = "#b6c3b8";
  g.fillText(month.bars[0][0].slice(-2), 4, h - 2);
  g.fillText("CALL", boundary - 14, h - 2);
  g.textAlign = "right";
  g.fillText(month.bars.at(-1)[0].slice(-2), right, h - 2);
  if (last === month.cutoff) {
    g.textAlign = "center";
    g.fillStyle = "#9fa99f";
    g.fillText("?", (right + boundary) / 2, h * 0.5);
  }
}
