// Chữ có chỉ số: «H2SO4», «Cu^2+» là công thức hóa học (tự hạ chỉ số); v_0, t^2, 10^{-3} cho vật lí.
import { html } from 'htm/preact';

export function parts(src) {
  const out = [];
  const push = (t, k = 0) => { if (!t) return; const l = out.at(-1); l && l.k === k ? l.t += t : out.push({ t, k }); };
  String(src).split(/[«»]/).forEach((s, n) => {
    const chem = n % 2;
    for (let i = 0; i < s.length; i++) {
      const c = s[i], rest = s.slice(i + 1);
      if ((c === '^' || c === '_') && rest) {
        const m = /^\{([^}]*)\}/.exec(rest) || (chem ? /^([0-9]*[+\-−]|[0-9]+)/ : /^([+\-−]?[0-9]+|\S)/u).exec(rest);
        if (m) { push(m[1].replace(/-/g, '−'), c === '^' ? 1 : -1); i += m[0].length; continue; }
      }
      if (chem && /[0-9]/.test(c) && /[A-Za-z)\]]/.test(s[i - 1] || '')) {
        const m = /^[0-9]+/.exec(s.slice(i))[0]; push(m, -1); i += m.length - 1; continue;
      }
      push(c);
    }
  });
  return out;
}
export const Rich = ({ s }) => parts(s).map(p => p.k < 0 ? html`<sub>${p.t}</sub>` : p.k > 0 ? html`<sup>${p.t}</sup>` : p.t);
export const plain = s => parts(s).map(p => p.t).join('');

// Vẽ lên canvas, trả về bề rộng. font là hàm (cỡ) => chuỗi font.
export function drawRich(ctx, s, x, y, size, font, align = 'left', draw = true) {
  const seg = parts(s).map(p => { ctx.font = font(p.k ? size * .66 : size); return { ...p, w: ctx.measureText(p.t).width }; });
  const W = seg.reduce((a, p) => a + p.w, 0);
  let cx = align === 'center' ? x - W / 2 : align === 'right' ? x - W : x;
  if (draw) for (const p of seg) {
    ctx.font = font(p.k ? size * .66 : size);
    ctx.fillText(p.t, cx, y + (p.k < 0 ? size * .2 : p.k > 0 ? -size * .36 : 0)); cx += p.w;
  }
  return W;
}
// Xuống dòng theo bề rộng, giữ nguyên đánh dấu công thức.
export function wrapRich(ctx, s, max, size, font) {
  const words = []; let buf = '', inChem = false;
  for (const c of String(s)) { if (c === '«') inChem = true; if (c === '»') inChem = false; if (c === ' ' && !inChem) { words.push(buf); buf = ''; } else buf += c; }
  words.push(buf);
  const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (cur && drawRich(ctx, t, 0, 0, size, font, 'left', false) > max) { lines.push(cur); cur = w; } else cur = t; }
  return lines.concat(cur);
}
export const so = (x, d = 2) => Number.isFinite(x) ? x.toFixed(d).replace('-', '−').replace('.', ',') : '…';
