// Một hàm vẽ đồ thị dùng chung cho màn hình và phiếu PDF.
import { html } from 'htm/preact';
import { useEffect, useRef } from 'preact/hooks';
import { so } from '../rich.js';

const F = (n, w = 500) => `${w} ${n}px Saira, sans-serif`;
function ticks(a, b, n) { const r = (b - a) / n, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 5, 10].find(m => m * p >= r) * p, o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) o.push(+v.toPrecision(10)); return [o, Math.max(0, -Math.floor(Math.log10(s) + 1e-9))]; }
export function fitLine(pts, origin) {
  const n = pts.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; }
  if (origin) return sxx ? { a: sxy / sxx, b: 0 } : null;
  const d = n * sxx - sx * sx; return n > 1 && Math.abs(d) > 1e-12 ? { a: (n * sxy - sx * sy) / d, b: (sy * sxx - sx * sxy) / d } : null;
}
// c: { xl, yl, fit:'goc'|'thang', x0,x1,y0,y1 }, series: [{ pts, line, color, ten }]
const GIAY = { ink: '#0d1a22', mo: '#51666b', luoi: '#e3e8e5', vien: '#fff', net: m => m }, TOI = { ink: '#eff5f8', mo: '#a6bbc5', luoi: '#30454f', vien: '#1a2a34', net: sangLen };
// Nền tối: pha trắng dần cho nét đủ nổi trên thẻ
export function sangLen(m) {
  const x = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(m)?.[1]; if (!x) return m;
  let c = (x.length === 3 ? [...x].map(k => k + k) : x.match(/../g)).map(k => parseInt(k, 16)); const doSang = () => c.reduce((a, v, i) => a + (v / 255) ** 2.2 * [.2126, .7152, .0722][i], 0);
  while (doSang() < .24) c = c.map(v => v + (255 - v) * .14); return `rgb(${c.map(Math.round)})`;
}
export function drawChart(g, w, h, c, series, u = 1, M = GIAY) {
  const all = series.flatMap(s => s.pts).filter(p => p.every(Number.isFinite)), L = 50 * u, B = 42 * u, T = 26 * u, Rr = 14 * u;
  let x0 = c.x0 ?? 0, x1 = c.x1, y0 = c.y0 ?? 0, y1 = c.y1;
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  if (x1 == null) x1 = Math.max(x0 + 1e-6, ...xs) * (xs.length ? 1.12 : 1) || 1; if (y1 == null) y1 = Math.max(y0 + 1e-6, ...ys) * 1.15 || 1;
  if (ys.length) { if (Math.min(...ys) < y0) y0 = Math.min(...ys) * 1.15; if (Math.max(...ys) > y1) y1 = Math.max(...ys) * 1.1; } if (xs.length && Math.max(...xs) > x1) x1 = Math.max(...xs) * 1.05;
  if (!all.length && c.x1 == null) { x1 = 1; y1 = 1; }
  const X = v => L + (v - x0) / (x1 - x0) * (w - L - Rr), Y = v => h - B - (v - y0) / (y1 - y0) * (h - B - T);
  g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round'; g.textBaseline = 'middle'; g.font = F(12.5 * u);
  const [tx, dx] = ticks(x0, x1, Math.max(3, Math.round(w / u / 85))), [ty, dy] = ticks(y0, y1, 5);
  g.lineWidth = u; g.strokeStyle = M.luoi; g.fillStyle = M.mo;
  g.textAlign = 'center'; for (const v of tx) { g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), h - B); g.stroke(); g.fillText(so(v, dx), X(v), h - B + 12 * u); }
  g.textAlign = 'right'; for (const v of ty) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - Rr, Y(v)); g.stroke(); g.fillText(so(v, dy), L - 7 * u, Y(v)); }
  g.strokeStyle = M.ink; g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(L, T - 6 * u); g.lineTo(L, h - B); g.lineTo(w - Rr, h - B); g.stroke();
  if (y0 < 0 && y1 > 0) { g.globalAlpha = .5; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(w - Rr, Y(0)); g.stroke(); g.globalAlpha = 1; }
  g.fillStyle = M.ink; g.font = F(13.5 * u, 600); g.textAlign = 'left'; g.fillText(c.yl, 6 * u, 10 * u); g.textAlign = 'right'; g.fillText(c.xl, w - Rr, h - 10 * u);
  g.save(); g.beginPath(); g.rect(L, T - 8 * u, w - L - Rr + 6 * u, h - B - T + 9 * u); g.clip();
  let fit = null;
  for (const s of series) {
    const p = s.pts.filter(q => q.every(Number.isFinite)); g.strokeStyle = g.fillStyle = M.net(s.color);
    if (s.line) { g.lineWidth = 2.2 * u; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); continue; }
    if (c.fit && p.length > 1) { const f = fitLine(p, c.fit === 'goc'); if (f) { fit ||= f; g.lineWidth = 1.8 * u; g.globalAlpha = .55; g.beginPath(); g.moveTo(X(x0), Y(f.a * x0 + f.b)); g.lineTo(X(x1), Y(f.a * x1 + f.b)); g.stroke(); g.globalAlpha = 1; } }
    if (c.cong && p.length > 1) { const k = p.reduce((a, q) => a + c.cong.hs(q), 0) / p.length; g.lineWidth = 1.8 * u; g.globalAlpha = .55; g.beginPath(); for (let i = 0; i <= 80; i++) { const x = x0 + (x1 - x0) * (i + 1) / 81, y = c.cong.f(x, k); i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); } g.stroke(); g.globalAlpha = 1; }
    for (const [x, y] of p) { g.beginPath(); g.arc(X(x), Y(y), 5 * u, 0, 7); g.fill(); g.lineWidth = 1.6 * u; g.strokeStyle = M.vien; g.stroke(); }
  }
  g.restore(); return fit;
}
export function Chart({ c, series, h = 230 }) {
  const ref = useRef(), cur = useRef(); cur.current = { c, series };
  const draw = () => { const el = ref.current, w = el?.clientWidth; if (!w) return; const k = Math.min(devicePixelRatio || 1, 2.5), H = el.clientHeight; if (el.width !== Math.round(w * k)) { el.width = Math.round(w * k); el.height = Math.round(H * k); } const u = Math.max(1, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16); const g = el.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); drawChart(g, w, H, cur.current.c, cur.current.series, u, document.documentElement.dataset.den === 'toi' ? TOI : GIAY); };
  useEffect(() => { const ro = new ResizeObserver(() => { ref.current.width = 0; draw(); }); ro.observe(ref.current); return () => ro.disconnect(); }, []);
  useEffect(draw);
  return html`<figure class="dothi"><canvas ref=${ref} style=${{ height: h / 16 + 'rem' }} role="img" aria-label=${`Đồ thị ${c.ten || c.yl + ' theo ' + c.xl}`}></canvas></figure>`;
}
