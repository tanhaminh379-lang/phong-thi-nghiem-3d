// Điều phối chuyển cảnh giữa sảnh và bài: dựng xong phía sau rồi mới bay, mỗi lúc chỉ vẽ một cảnh, hai cảnh nối nhau bằng một ảnh chụp mờ dần.
import * as stage from './lab/stage.js';
import { taoSanh } from './lab/sanh.js';
import { MUC } from './bai/muc-luc.js';
import { TUDO } from './tudo/muc-luc.js';
import { store, save } from './store.js';

export const VONG = { tudo: TUDO, li: MUC.filter(m => m.mon === 'li'), hoa: MUC.filter(m => m.mon === 'hoa') };
export const tim = id => { for (const k in VONG) { const i = VONG[k].findIndex(m => m.id === id); if (i >= 0) return { khu: k, i, m: VONG[k][i] }; } };
const it = matchMedia('(prefers-reduced-motion: reduce)'), tinh = () => it.matches || stage.MANUAL, doi = ms => new Promise(r => setTimeout(r, ms)), khung = () => new Promise(r => stage.MANUAL ? setTimeout(r) : requestAnimationFrame(() => r()));

const nghe = new Set(); export const theoDoi = f => { nghe.add(f); return () => nghe.delete(f); }; const bao = () => nghe.forEach(f => f());
export const vitri = { khu: store.sanh?.khu in VONG ? store.sanh.khu : 'tudo', i: 0 }; vitri.i = Math.min(store.sanh?.i | 0, VONG[vitri.khu].length - 1); const nho = { [vitri.khu]: vitri.i };
export let sanh = null;
let hen; const taiTruoc = () => { clearTimeout(hen); hen = setTimeout(() => VONG[vitri.khu][vitri.i].tai().catch(() => {}), 350); }; // mục đang đứng giữa thì tải mã trước, bấm vào là có ngay
const ghi = () => { nho[vitri.khu] = vitri.i; store.sanh = { khu: vitri.khu, i: vitri.i }; save(); taiTruoc(); };

export function dungSanh() {
  sanh = taoSanh({ ve: stage.ve, qua(i) { if (i === vitri.i) return; vitri.i = i; ghi(); try { if (store.am && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(5); } catch {} bao(); }, vao() { location.hash = VONG[vitri.khu][vitri.i].id; } });
  stage.datSanh(sanh); sanh.vong(VONG[vitri.khu].map(m => m.id), vitri.khu, vitri.i, tinh()); if (tinh()) sanh.moXong(); taiTruoc(); return sanh;
}
export function doiKhu(k, i = nho[k] ?? 0) { if (k === vitri.khu) return i !== vitri.i && sanh?.toi_(i); vitri.khu = k; vitri.i = i; ghi(); sanh?.vong(VONG[k].map(m => m.id), k, i, tinh()); bao(); }
export const toiMuc = i => { sanh?.toi_(i); }, buoc = d => sanh?.buoc(d);

// Từ sảnh vào bài: gọi khi bài đã dựng xong ở phía sau
export async function vao() {
  stage.ready(); if (stage.dangHien() === 'phong') return;
  if (!sanh || tinh()) { if (sanh && !stage.MANUAL) { const mo = stage.chup(); stage.hien('phong'); stage.render(); mo(180); } else stage.hien('phong'); return; }
  await khung(); await stage.veThu(); await khung(); await khung();
  await sanh.bayVao(stage.tuThe()); const mo = stage.chup(); stage.hien('phong'); stage.tien(1.045, .55); stage.render(); mo(260);
}
// Từ bài ra sảnh: lùi máy quay khỏi mô hình đúng góc đang nhìn
export async function ra(id) {
  const t = tim(id); if (t && (t.khu !== vitri.khu || t.i !== vitri.i || !sanh)) { vitri.khu = t.khu; vitri.i = t.i; ghi(); if (sanh) sanh.vong(VONG[t.khu].map(m => m.id), t.khu, t.i, true); bao(); }
  if (!sanh) dungSanh(); sanh.moXong(); if (tinh()) { sanh.dung(vitri.i); sanh.veCho(); stage.hien('sanh'); if (!stage.MANUAL) stage.render(); return; }
  const co = await Promise.race([sanh.doi_(id), doi(450)]); const tt = stage.tuThe(), mo = stage.chup(); stage.hien('sanh');
  const bay = co ? sanh.bayRa(tt) : sanh.veCho(); stage.render(); mo(co ? 200 : 260); await bay;
}
// Từ bài này sang bài khác
export async function sang(dung) { const mo = stage.MANUAL ? () => {} : stage.chup(); await dung(); stage.render(); if (!tinh()) stage.tien(1.05, .5); mo(240); }
