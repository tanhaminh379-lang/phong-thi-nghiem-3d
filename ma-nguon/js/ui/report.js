// Phiếu báo cáo: vẽ từng trang A4 lên canvas rồi gói thành PDF, nên chữ Việt và công thức luôn đúng trên mọi máy.
import { DOAN } from '../bai/du-doan.js';
import { drawRich, wrapRich, so, plain } from '../rich.js';
import { drawChart } from './chart.js';
import { diem, soCau } from './quiz.js';

const W = 1654, H = 2339, M = 130, B = n => `400 ${n}px "Be Vietnam Pro", sans-serif`, D = n => `600 ${n}px "Be Vietnam Pro", sans-serif`, HD = n => `700 ${n}px Saira, sans-serif`;
export function trungBinh(rows, k) { if (!rows.length) return null; const v = (k.loc ? k.loc(rows) : rows).map(r => r[k.k]).filter(Number.isFinite); if (!v.length) return null; const tb = v.reduce((a, b) => a + b, 0) / v.length; return { tb, ss: v.reduce((a, b) => a + Math.abs(b - tb), 0) / v.length, chuan: typeof k.chuan === 'function' ? k.chuan(rows) : k.chuan }; }
const tr = u => new TextEncoder().encode(u);

function pdf(pages) {
  const out = []; let len = 0; const off = []; const put = b => { b = typeof b === 'string' ? tr(b) : b; out.push(b); len += b.length; }; const obj = (n, f) => { off[n] = len; put(`${n} 0 obj\n`); f(); put('\nendobj\n'); };
  put('%PDF-1.4\n%\xE2\xE3\n');
  const n = pages.length, kid = i => 3 + i * 3;
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => put(`<</Type/Pages/Count ${n}/Kids[${pages.map((_, i) => kid(i) + ' 0 R').join(' ')}]>>`));
  pages.forEach((p, i) => {
    const k = kid(i), s = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(k, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Contents ${k + 1} 0 R/Resources<</XObject<</I ${k + 2} 0 R>>>>>>`));
    obj(k + 1, () => put(`<</Length ${s.length}>>stream\n${s}\nendstream`));
    obj(k + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.length}>>stream\n`); put(p); put('\nendstream'); });
  });
  const x = len, N = off.length; put(`xref\n0 ${N}\n0000000000 65535 f \n` + off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(out, { type: 'application/pdf' });
}

export async function phieu(m, b, S, me, anh) {
  await Promise.all([B(30), D(30), HD(30)].map(f => document.fonts.load(f, 'Ưắ')));
  const pages = []; let c, g, y; const mau = m.mon === 'li' ? '#cf3c10' : '#0077ad';
  const moi = () => { c = document.createElement('canvas'); c.width = W; c.height = H; g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); pages.push(c); y = M; g.fillStyle = '#0d1a22'; };
  const can = h => { if (y + h > H - M) moi(); };
  const chu = (t, o = {}) => { const s = o.s || 32, f = o.f || B, x = o.x ?? M, w = o.w || W - M - x; g.font = f(s); for (const l of wrapRich(g, t, w, s, f)) { can(s * 1.42); g.fillStyle = o.c || '#0d1a22'; drawRich(g, l, x, y + s, s, f); y += s * 1.42; } y += o.sau ?? 6; };
  const muc = t => { can(130); y += 24; g.fillStyle = mau; g.fillRect(M, y + 8, 12, 34); chu(t, { f: HD, s: 42, x: M + 30, sau: 12 }); };
  moi();
  chu('Phiếu báo cáo thực hành', { f: HD, s: 68, sau: 2 }); chu(m.ten, { f: HD, s: 46, c: mau, sau: 4 }); chu(`${m.mon === 'li' ? 'Vật lí' : 'Hóa học'} ${m.lop}, ${m.bai}. ${m.tenBai}`, { s: 30, c: '#51666b', sau: 20 });
  const d = new Date(), o1 = [['Họ và tên', me.ten], ['Lớp', me.lop], ['Ngày làm', `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`]]; let x = M;
  o1.forEach(([k, v], i) => { const w = [760, 260, 334][i]; g.fillStyle = '#51666b'; drawRich(g, k, x, y + 26, 26, B); g.fillStyle = '#0d1a22'; drawRich(g, v || '', x, y + 72, 36, D); g.fillStyle = '#9fb0ab'; g.fillRect(x, y + 86, w, 2); x += w + 20; }); y += 118;
  if (anh) { const w = 880, h = w * anh.height / anh.width; g.drawImage(anh, M, y, w, h); g.strokeStyle = '#d9dfdc'; g.lineWidth = 2; g.strokeRect(M, y, w, h); const y0 = y; g.fillStyle = mau; chu('Dụng cụ, hóa chất', { f: HD, s: 34, x: M + w + 40, sau: 4 }); for (const t of b.dungCu) if (y < y0 + h - 50) chu('• ' + t, { s: 28, x: M + w + 40, sau: 0 }); y = Math.max(y, y0 + h) + 10; }
  const dd = DOAN[m.id]; if (dd && S.doan != null) { muc('Dự đoán trước khi làm'); chu(dd.hoi, { s: 30, sau: 2 }); chu('Em đoán: ' + dd.ds[S.doan], { s: 30, f: D, sau: 2 }); if (S.xong) chu((S.doan === dd.d ? 'Kết quả đúng như dự đoán. ' : `Kết quả: ${dd.ds[dd.d]}. `) + dd.vi, { s: 30 }); }
  muc('Các bước'); b.buoc.forEach((t, i) => chu(`${i + 1}. ${t.t}`, { s: 30, sau: 2 }));
  muc('Số liệu');
  if (S.rows.length) {
    const cot = b.bang.cot, w = (W - 2 * M) / cot.length, sz = cot.length > 6 ? 25 : 29;
    const hang = (cells, f, bg) => { can(56); if (bg) { g.fillStyle = bg; g.fillRect(M, y, W - 2 * M, 56); } g.fillStyle = '#0d1a22'; cells.forEach((t, i) => { let s = sz; const tw = drawRich(g, t, 0, 0, s, f, 'left', false); if (tw > w - 14) s *= (w - 14) / tw; drawRich(g, t, M + w * (i + .5), y + 28 + s * .36, s, f, 'center'); }); g.strokeStyle = '#c5cfcb'; g.lineWidth = 2; g.strokeRect(M, y, W - 2 * M, 56); for (let i = 1; i < cot.length; i++) { g.beginPath(); g.moveTo(M + w * i, y); g.lineTo(M + w * i, y + 56); g.stroke(); } y += 56; };
    hang(cot.map(k => k.ten + (k.dv ? ` (${k.dv})` : '')), D, '#eef2f0');
    for (const r of S.rows) hang(cot.map(k => typeof r[k.k] === 'number' ? so(r[k.k], k.so) : String(r[k.k] ?? '')), B);
    y += 18; for (const k of b.bang.tb || []) { const t = trungBinh(S.rows, k); if (t) chu(`${k.ten} = ${so(t.tb, k.so)} ± ${so(t.ss, k.so)} ${k.dv}` + (t.chuan ? `   (giá trị tham khảo ${so(t.chuan, k.so)} ${k.dv})` : ''), { f: D, s: 34 }); }
    for (const dt of b.doThi || []) { const R = (dt.loc ? dt.loc(S.rows) : S.rows).filter(r => Number.isFinite(r[dt.x]) && Number.isFinite(r[dt.y])); if (R.length < 2) continue; can(560); const p = document.createElement('canvas'); p.width = 1100; p.height = 520; const f = drawChart(p.getContext('2d'), 1100, 520, dt, [{ pts: R.map(r => [r[dt.x], r[dt.y]]), color: mau }], 2); chu(dt.ten, { f: D, s: 30, sau: 4 }); g.drawImage(p, M, y); y += 530; if (f && dt.kq) chu(dt.kq(f, S.rows), { s: 30 }); }
  } else chu('Chưa có số liệu.', { c: '#51666b' });
  muc('Kết luận'); b.ketLuan.forEach(k => { chu('Quan sát: ' + k.thay, { s: 29, sau: 0 }); chu('Kết luận: ' + k.biet, { s: 29, f: D, sau: 14 }); });
  muc('Nhận xét của em'); if (S.nx) chu(S.nx); else { can(190); for (let i = 0; i < 3; i++) { y += 58; g.fillStyle = '#c5cfcb'; g.fillRect(M, y, W - 2 * M, 2); } y += 16; }
  muc(`Câu hỏi: đúng ${diem(b.cau, S.ans)}/${soCau(b.cau)} ý`);
  b.cau.forEach((q, i) => { chu(`Câu ${i + 1}. ${q.q}`, { s: 28, f: D, sau: 0 }); if (q.y) q.y.forEach((t, j) => { const a = S.ans[i + 'abcd'[j]]; chu(`${'abcd'[j]}) ${t[0]}  →  ${a == null ? 'chưa trả lời' : a ? 'Đúng' : 'Sai'}${a == null || a === t[1] ? '' : ` (đáp án: ${t[1] ? 'Đúng' : 'Sai'})`}`, { s: 27, x: M + 30, sau: 0, c: a != null && a !== t[1] ? '#b3261e' : '#0d1a22' }); }); else { const a = S.ans[i]; chu(`Em chọn: ${a == null ? 'chưa trả lời' : 'ABCD'[a] + '. ' + q.a[a]}${a == null || a === q.d ? '' : `  (đáp án: ${'ABCD'[q.d]}. ${q.a[q.d]})`}`, { s: 27, x: M + 30, sau: 0, c: a != null && a !== q.d ? '#b3261e' : '#0d1a22' }); } y += 12; });
  pages.forEach((p, i) => { const k = p.getContext('2d'); k.fillStyle = '#51666b'; drawRich(k, 'Phòng thí nghiệm 3D', M, H - 60, 24, B); drawRich(k, `${i + 1}/${pages.length}`, W - M, H - 60, 24, B, 'right'); });
  const jpg = await Promise.all(pages.map(p => new Promise(r => p.toBlob(async q => r(new Uint8Array(await q.arrayBuffer())), 'image/jpeg', .9))));
  return pdf(jpg);
}
// Trong Claude phải xin quyền tải tệp; ngoài Claude thì tải thẳng.
export async function luuTep(blob, ten) {
  const d = await window.claude?.use?.('downloads');
  if (d) return d.save({ filename: ten, data: blob });
  if (window.claude?.use) throw new Error('khong-tai-duoc');
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
}
export const tenTep = s => plain(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
