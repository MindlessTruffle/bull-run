export function drawExchange(ctx, left, top, width, height, depth) {
  ctx.fillStyle = "#414445";
  ctx.fillRect(left, top, width, height);
  const spacing = 36,
    scroll = Math.round(depth * 0.48);
  ctx.fillStyle = "#4e5152";
  for (let x = left; x < left + width; x += spacing)
    ctx.fillRect(x, top, 1, height);
  for (let y = top - (scroll % spacing); y < top + height; y += spacing)
    ctx.fillRect(left, y, width, 1);
  // World-space candle rows travel with the same camera as the prompt cards.
  const stride = width < 650 ? 20 : 31,
    rowHeight = 310;
  const firstRow = Math.floor((top + scroll) / rowHeight) - 1;
  const lastRow = Math.ceil((top + height + scroll) / rowHeight);
  for (let row = firstRow; row <= lastRow; row++) {
    const centre = row * rowHeight - scroll + 150;
    const value = (i) =>
      Math.round(
        centre +
          45 * Math.sin(i * 0.31 + row) +
          22 * Math.sin(i * 0.89 + row * 2) +
          10 * Math.cos(i * 1.5),
      );
    for (let i = 0; i < width / stride + 1; i++) {
      const start = value(i),
        end = value(i + 1),
        x = left + i * stride;
      ctx.fillStyle = end < start ? "#71a78a" : "#c27d79";
      ctx.fillRect(
        x + 5,
        Math.min(start, end) - 9,
        2,
        Math.abs(start - end) + 19,
      );
      ctx.fillRect(
        x,
        Math.min(start, end),
        12,
        Math.max(3, Math.abs(start - end)),
      );
    }
  }
}
