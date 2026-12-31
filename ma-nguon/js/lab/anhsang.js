// Bước sóng (nm) → màu tuyến tính [r, g, b]
export function phoMau(w) {
  let r = 0, g = 0, b = 0;
  if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1;
  const f = w < 420 ? .35 + .65 * Math.max(0, w - 380) / 40 : w > 690 ? .35 + .65 * Math.max(0, 760 - w) / 70 : 1;
  return [r, g, b].map(x => (Math.max(0, x) * f) ** 1.5);
}
export const css = w => { const c = phoMau(w).map(x => Math.round(255 * x ** .45)); return `rgb(${c})`; };
