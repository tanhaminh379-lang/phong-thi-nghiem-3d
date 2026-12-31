// Giao diện sảnh: tên thí nghiệm ở chính giữa vòng, phím vào, ba khu, mục lục có ô tìm.
import { html } from 'htm/preact';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'preact/hooks';
import * as chuyen from '../chuyen.js';
import { MUC } from '../bai/muc-luc.js';
import { store } from '../store.js';
import { snd } from '../sound.js';
import { Icon } from './icons.js';

export const Dau = () => html`<svg class="dau" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#0f1f29"/><path d="M11 9v22" stroke="#ff5a26" stroke-width="3.4" stroke-linecap="round"/><path d="M19 9v22" stroke="#00b8f0" stroke-width="3.4" stroke-linecap="round"/><path d="M29 9v22" stroke="#35d46a" stroke-width="3.4" stroke-linecap="round"/></svg>`;
export const Den = ({ den, doiDen }) => html`<button class="phim o den" role="switch" aria-checked=${!den} aria-label="Đèn phòng" onClick=${() => { snd.click(); doiDen(); }}><${Icon} n=${den ? 'dem' : 'ngay'} /></button>`;
const KHU = [['tudo', 'Sáng tạo', 'nhao'], ['li', 'Vật lí', 'li'], ['hoa', 'Hóa học', 'lam']], TEN = { tudo: 'Khu sáng tạo', li: 'Vật lí', hoa: 'Hóa học' };
const anh = id => `img/${id}.webp`, xong = id => !!store.bai[id]?.xong, khong = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

function Moc({ ds, i, khu }) { // vạch vị trí trên vòng, bài lớp nào nằm dưới lớp đó
  const V = ds.map((m, j) => html`<i class=${`${j === i ? 'nay' : ''}${xong(m.id) ? ' xong' : ''}`}></i>`);
  return html`<div class="moc"><button class="phim o nho" aria-label="Thí nghiệm trước" onClick=${() => chuyen.buoc(-1)}><${Icon} n="ve" /></button>
    ${khu === 'tudo' ? html`<div class="vachs" aria-hidden="true">${V}</div>` : html`<div class="lop3" role="group" aria-label="Chọn khối">${[10, 11, 12].map(l => { const dau = ds.findIndex(m => m.lop === l); return html`<button aria-pressed=${ds[i].lop === l} onClick=${() => { snd.click(); chuyen.toiMuc(dau); }}><span>Lớp ${l}</span><b class="vachs" aria-hidden="true">${V.filter((_, j) => ds[j].lop === l)}</b></button>`; })}</div>`}
    <button class="phim o nho" aria-label="Thí nghiệm sau" onClick=${() => chuyen.buoc(1)}><${Icon} n="toi" /></button></div>`;
}
function MucLuc({ dong }) {
  const [q, setQ] = useState(''), o = useRef(), k = khong(q.trim()), hop = m => !k || k.split(/\s+/).every(t => khong(`${m.ten} ${m.tenBai || ''} ${m.lop ? 'lop ' + m.lop : ''} ${TEN[m.mon || 'tudo']} ${m.mo || ''}`).includes(t));
  useEffect(() => { const f = e => { if (e.key === 'Escape') dong(); }; addEventListener('keydown', f); o.current?.focus({ preventScroll: true }); return () => removeEventListener('keydown', f); }, []);
  const nhom = [['tudo', 'Khu sáng tạo', chuyen.VONG.tudo], ...[10, 11, 12].flatMap(l => [['li', `Vật lí ${l}`, MUC.filter(m => m.lop === l && m.mon === 'li')], ['hoa', `Hóa học ${l}`, MUC.filter(m => m.lop === l && m.mon === 'hoa')]])].map(([a, b, c]) => [a, b, c.filter(hop)]).filter(x => x[2].length);
  return html`<div class="mucluc" role="dialog" aria-modal="true" aria-label="Mục lục"><header><h2 tabindex="-1" ref=${o}>Mục lục</h2><button class="phim o" aria-label="Đóng" onClick=${dong}><${Icon} n="dong" /></button></header>
    <label class="tim"><${Icon} n="tim" /><input type="search" placeholder="Tìm bài, bàn, lớp" aria-label="Tìm trong mục lục" value=${q} onInput=${e => setQ(e.currentTarget.value)} /></label>
    <div class="cuonmuc">${nhom.length ? nhom.map(([a, b, c]) => html`<section class=${a} key=${b}><h3>${b}</h3><div class="luoi">${c.map(m => html`<a class="the" href=${'#' + m.id} key=${m.id} onClick=${dong}><span><img src=${anh(m.id)} loading="lazy" width="480" height="360" alt="" />${xong(m.id) && html`<em><${Icon} n="xong" />Đã làm</em>`}</span><b>${m.ten}</b><small>${m.bai || m.mo}</small></a>`)}</div></section>`) : html`<p class="trong">Không có bài nào khớp với "${q}"</p>`}
      <p class="nhac">Mọi phản ứng ở đây là mô phỏng. Không tự làm lại các thí nghiệm với hóa chất, lửa hay điện ở nhà.</p></div></div>`;
}
export function Sanh({ an, co, den, doiDen }) {
  const [, ve] = useReducer(x => x + 1, 0), [ml, setMl] = useState(!co), dau = useRef(), o = useRef(), { khu, i } = chuyen.vitri, ds = chuyen.VONG[khu], m = ds[Math.min(i, ds.length - 1)], daXong = MUC.filter(x => xong(x.id)).length;
  useEffect(() => chuyen.theoDoi(ve), []);
  useLayoutEffect(() => { // báo cho sân khấu biết chữ và phím đang chiếm chỗ nào
    const f = () => { const a = dau.current?.getBoundingClientRect(), b = o.current?.getBoundingClientRect(), W = innerWidth, H = innerHeight; if (!a || !b) return; const ngang = matchMedia('(min-width:900px),(orientation:landscape) and (max-height:560px)').matches; chuyen.sanh?.le(ngang ? { tren: a.bottom * .7, duoi: 24, trai: b.right * .86, phai: 0 } : { tren: a.bottom, duoi: H - b.top + 4, trai: 0, phai: 0 }); };
    f(); const r = new ResizeObserver(f); r.observe(o.current); r.observe(document.documentElement); return () => r.disconnect(); }, []);
  useEffect(() => { const f = e => { if (an || ml || e.target.closest?.('input')) return; if (e.key === 'ArrowLeft') chuyen.buoc(-1); else if (e.key === 'ArrowRight') chuyen.buoc(1); else return; e.preventDefault(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [an, ml]);
  return html`<main class=${`sanh ${khu}${an ? ' an' : ''}`} inert=${an}>
    <header ref=${dau}><${Dau} /><div><h1>Phòng thí nghiệm 3D</h1><p>Vật lí, Hóa học lớp 10, 11, 12</p></div><${Den} den=${den} doiDen=${doiDen} /><button class="phim o" aria-label="Mục lục" onClick=${() => { snd.click(); setMl(true); }}><${Icon} n="muc" /></button></header>
    <section class="o_" ref=${o}><div class="ten"><div key=${m.id}><h2>${m.ten}</h2><p>${m.lop ? html`<span>Lớp ${m.lop}, ${m.bai.toLowerCase()}</span>${m.hiem ? html`<b>Hiếm gặp</b>` : ''}${xong(m.id) ? html`<b class="da"><${Icon} n="xong" />Đã làm</b>` : ''}` : html`<span>${m.mo}</span>`}</p></div></div>
      <a class="phim lon chinh" href=${'#' + m.id}>${m.lop ? 'Vào bài' : 'Vào bàn'}<${Icon} n="toi" /></a><${Moc} ds=${ds} i=${i} khu=${khu} /></section>
    <nav class="khu3" role="tablist" aria-label="Khu">${KHU.map(([k, t, ic]) => html`<button class=${`phim ${k}`} role="tab" aria-selected=${k === khu} onClick=${() => { snd.click(); chuyen.doiKhu(k); }}><${Icon} n=${ic} />${t}</button>`)}</nav>
    ${daXong > 0 && html`<p class="dem">${daXong}/${MUC.length} bài đã làm</p>`}
  </main>${ml && !an && html`<${MucLuc} dong=${() => setMl(!co)} />`}`;
}
