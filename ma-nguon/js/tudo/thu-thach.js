// Thử thách của các bàn sáng tạo: máy tự chấm từ trạng thái thật của bàn, bốn lần mỗi giây.
import { html } from 'htm/preact';
import { store, save } from '../store.js';
import { snd } from '../sound.js';
import { Rich } from '../rich.js';
import { Icon } from '../ui/icons.js';
const so = id => ((store.xuong ||= {})[id] ||= { luu: [] }).tt ||= {};
// ds: [mã, việc cần làm, giữ được bao nhiêu giây thì tính]; thu: { mã: () => đạt hay chưa }
export function chamThu(L, id, ds, thu, bao) {
  let t = 0; const giu = {}; L.each.push(dt => { if ((t += dt) < .25) return false; const h = t, o = so(id); t = 0; for (const [k, viec, g = 0] of ds) { if (o[k]) continue; const ok = !!thu[k]?.(); giu[k] = ok ? (giu[k] || 0) + h : 0; if (ok && giu[k] > g) { o[k] = 1; save(); snd.note(660, .12, .06); setTimeout(() => snd.note(990, .22, .06), 110); bao(viec); } } return false; });
}
export const daDat = (id, ds) => ds.filter(([k]) => store.xuong?.[id]?.tt?.[k]).length;
export function TheThu({ id, ds }) {
  const o = so(id), n = daDat(id, ds);
  return html`<div class="tiendo"><p><b>${n}</b>/${ds.length} thử thách đã đạt</p><i style=${{ '--k': n / ds.length }}></i></div>
    <ul class="thu">${ds.map(([k, t]) => html`<li key=${k} class=${o[k] ? 'dat' : ''}><i>${o[k] && html`<${Icon} n="xong" />`}</i><span><${Rich} s=${t} /></span></li>`)}</ul>`;
}
