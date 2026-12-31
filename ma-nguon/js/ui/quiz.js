// Câu hỏi kiểu đề tốt nghiệp. Mỗi lời giải nối: thấy trên bàn, kiến thức, vì vậy chọn gì.
import { html } from 'htm/preact';
import { Rich } from '../rich.js';
import { Icon } from './icons.js';

export const soCau = c => c.reduce((n, q) => n + (q.y ? q.y.length : 1), 0);
export const diem = (c, a) => c.reduce((n, q, i) => n + (q.y ? q.y.filter((y, j) => a[i + 'abcd'[j]] === y[1]).length : +(a[i] === q.d)), 0);
export const Chuoi = ({ v }) => html`<div class="chuoi">${['Thấy trên bàn', 'Kiến thức', 'Vì vậy'].map((t, i) => v[i] && html`<div><b>${t}</b><p><${Rich} s=${v[i]} /></p></div>`)}</div>`;

export function Quiz({ cau, a, set, xoa }) {
  return html`<div class="cauhoi">
    ${cau.map((q, i) => html`<section id=${'cau' + (i + 1)} key=${i}>
      <h3>Câu ${i + 1}</h3><p class="de"><${Rich} s=${q.q} /></p>
      ${q.y ? html`<ol class="ds">${q.y.map((y, j) => { const k = i + 'abcd'[j], ch = a[k], ro = ch != null; return html`<li class=${ro ? (ch === y[1] ? 'dung' : 'sai') : ''}>
          <p><${Rich} s=${y[0]} /></p>
          <div class="haichon" role="group" aria-label=${'Ý ' + 'abcd'[j]}>${[true, false].map(v => html`<button aria-pressed=${ch === v} class=${ro && v === y[1] ? 'dap' : ''} disabled=${ro} onClick=${() => set(k, v)}>${v ? 'Đúng' : 'Sai'}</button>`)}</div>
          ${ro && html`<p class="vi"><${Rich} s=${y[2]} /></p>`}</li>`; })}</ol>`
      : html`<div class="chon4">${q.a.map((t, j) => { const ro = a[i] != null; return html`<button disabled=${ro} class=${ro ? (j === q.d ? 'dung' : j === a[i] ? 'sai' : '') : ''} onClick=${() => set(i, j)}><b>${'ABCD'[j]}</b><span><${Rich} s=${t} /></span>${ro && j === q.d && html`<${Icon} n="xong" />`}</button>`; })}</div>
        ${a[i] != null && html`<${Chuoi} v=${q.v} />`}`}
    </section>`)}
    ${Object.keys(a).length > 0 && html`<button class="nut phu" onClick=${xoa}><${Icon} n="lai" />Làm lại câu hỏi</button>`}
  </div>`;
}
