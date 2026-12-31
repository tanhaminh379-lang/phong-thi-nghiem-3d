// Bảng tuần hoàn nổi: mỗi nguyên tố là một cột, chiều cao cột là tính chất đang xem. Kéo để dời bảng, chạm để xem nguyên tố.
import { html } from 'htm/preact';
import { useEffect, useReducer, useState } from 'preact/hooks';
import * as stage from '../lab/stage.js';
import * as K from '../lab/kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Vai, paint, sign } from '../lab/room.js';
import { snd } from '../sound.js';
import { Rich, so } from '../rich.js';
import { store, save } from '../store.js';
import { Icon } from '../ui/icons.js';
import { Shell } from '../ui/shell.js';
import { Chart } from '../ui/chart.js';
import { NTO } from './nguyen-to.js';
const { THREE } = K, O = .66, C0 = 8.5;
const LOAI = { k: ['Kim loại kiềm', '#ff7a4a'], t: ['Kim loại kiềm thổ', '#ffb648'], c: ['Kim loại chuyển tiếp', '#7fb7d6'], m: ['Kim loại khác', '#8fc9b4'], a: ['Á kim', '#b7c46a'], p: ['Phi kim', '#35d46a'], l: ['Halogen', '#2ec7c0'], h: ['Khí hiếm', '#a99be8'], n: ['Họ lanthanide', '#e59ab8'], i: ['Họ actinide', '#d08a9b'] };
const LM = ['IA', 'IIA', 'IIIB', 'IVB', 'VB', 'VIB', 'VIIB', 'VIIIB', 'VIIIB', 'VIIIB', 'IB', 'IIB', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA'];
// vị trí: [hàng, cột, chu kì, nhóm]; họ lanthanide và actinide nằm hai hàng riêng
export const VT = NTO.map((_, i) => { const z = i + 1; if (z === 1) return [0, 0, 1, 0]; if (z === 2) return [0, 17, 1, 17]; for (const [a, b, ck] of [[3, 10, 2], [11, 18, 3]]) if (z <= b) { const c = z - a < 2 ? z - a : z - a + 10; return [ck - 1, c, ck, c]; } if (z <= 54) { const c = (z - 19) % 18, ck = z < 37 ? 4 : 5; return [ck - 1, c, ck, c]; } const ck = z <= 86 ? 6 : 7, d = z - (ck === 6 ? 55 : 87); if (d < 2) return [ck - 1, d, ck, d]; if (d < 17) return [ck + 1.5, d + 1, ck, null]; return [ck - 1, d - 14, ck, d - 14]; });
export const TINH = {
  loai: { ten: 'Loại nguyên tố' },
  r: { ten: 'Bán kính', dv: 'pm', i: 5, noi: 'Bán kính cộng hóa trị', vi: ['Trong một chu kì, từ trái sang phải, điện tích hạt nhân tăng mà số lớp electron không đổi nên electron bị hút mạnh hơn: bán kính giảm dần.', 'Trong một nhóm A, từ trên xuống, số lớp electron tăng: bán kính tăng dần.'] },
  en: { ten: 'Độ âm điện', dv: '', i: 4, noi: 'Độ âm điện theo Pauling', vi: ['Độ âm điện cho biết nguyên tử hút electron liên kết mạnh tới đâu. Trong một chu kì, nó tăng dần từ trái sang phải; trong một nhóm A, nó giảm dần từ trên xuống.', 'Fluorine lớn nhất, 3,98. Vì vậy góc trên bên phải là các phi kim mạnh, góc dưới bên trái là các kim loại mạnh.'] },
  ie: { ten: 'Năng lượng ion hóa', dv: 'kJ/mol', i: 6, noi: 'Năng lượng ion hóa thứ nhất', vi: ['Đây là năng lượng để tách electron đầu tiên ra khỏi nguyên tử ở thể khí. Nhìn chung nó tăng dần trong một chu kì và giảm dần trong một nhóm A, ngược với bán kính.', 'Có vài chỗ tụt xuống như từ Be sang B, từ N sang O.'] },
  nc: { ten: 'Nhiệt độ nóng chảy', dv: '°C', i: 7, noi: 'Nhiệt độ nóng chảy', vi: ['Tính chất này không biến đổi tuần hoàn đều đặn như ba tính chất trên.', 'Đỉnh cao nằm giữa vùng kim loại chuyển tiếp, khó nóng chảy nhất là tungsten. Thủy ngân (Hg) là kim loại lỏng ở nhiệt độ phòng.'] },
  d: { ten: 'Khối lượng riêng', dv: 'g/cm^3', i: 8, noi: 'Khối lượng riêng ở điều kiện thường', vi: ['Nặng nhất là osmium và iridium, khoảng 22,6 g/cm^3, gấp hơn 22 lần nước.', 'Các chất khí gần như không có chiều cao vì nhẹ hơn chất rắn cả nghìn lần.'] },
};
const gt = (z, k) => NTO[z][TINH[k].i];
// Cấu hình electron: số electron mỗi lớp, tính cả phần khí hiếm viết tắt
const LOI = { He: [2], Ne: [2, 8], Ar: [2, 8, 8], Kr: [2, 8, 18, 8], Xe: [2, 8, 18, 18, 8], Rn: [2, 8, 18, 32, 18, 8] };
export const lop = z => { const c = NTO[z][9], m = /^\[(\w+)\]\s*/.exec(c), l = m ? [...LOI[m[1]]] : []; for (const [, n, , e] of c.replace(m?.[0] || '', '').matchAll(/(\d)([spdf])(\d+)/g)) l[n - 1] = (l[n - 1] || 0) + +e; return Array.from(l, x => x || 0); };
const cauHinh = z => NTO[z][9].replace(/([spdf])(\d+)/g, '$1^{$2}');
// ---- Đố nhanh ---- mỗi câu: lời hỏi, đáp án, giải thích
const A_ = NTO.map((_, i) => i).filter(i => VT[i][3] != null && !/B$/.test(LM[VT[i][3]])), chuKi = p => A_.filter(i => VT[i][2] === p), nhomA = c => A_.filter(i => VT[i][3] === c), nhat = (d, k, s) => d.filter(i => gt(i, k) != null).reduce((a, b) => (gt(b, k) - gt(a, k)) * s > 0 ? b : a);
export function raDe(rnd = Math.random) {
  const b = a => a[Math.floor(rnd() * a.length)], T = i => NTO[i][1], kieu = Math.floor(rnd() * 8);
  if (kieu === 0) { const p = b([2, 3, 4, 5]), a = nhat(chuKi(p), 'en', 1); return { hoi: `Nguyên tố nào có độ âm điện lớn nhất chu kì ${p}?`, a, vi: `Độ âm điện tăng dần từ trái sang phải trong một chu kì, nên lớn nhất là halogen ${T(a)}.` }; }
  if (kieu === 1) { const p = b([2, 3, 4, 5, 6]), a = nhat(chuKi(p), 'r', 1); return { hoi: `Nguyên tố nào có bán kính nguyên tử lớn nhất chu kì ${p}?`, a, vi: `Bán kính giảm dần từ trái sang phải, nên lớn nhất là kim loại kiềm ${T(a)}.` }; }
  if (kieu === 2) { const a = b(A_.filter(i => i > 2 && i < 38)), c = cauHinh(a).split(' ').slice(1).filter(x => !/d/.test(x)).join(''); return { hoi: `Nguyên tử nào có cấu hình electron lớp ngoài cùng là ${c}?`, a, vi: `Lớp ngoài cùng là lớp ${VT[a][2]} nên ở chu kì ${VT[a][2]}, có ${lop(a).at(-1)} electron hóa trị nên ở nhóm ${LM[VT[a][3]]}.` }; }
  if (kieu === 3) { const a = b(A_.filter(i => i < 54)); return { hoi: `Nguyên tố nào ở chu kì ${VT[a][2]}, nhóm ${LM[VT[a][3]]}?`, a, vi: `Hàng thứ ${VT[a][2]}, cột ${LM[VT[a][3]]}: ${T(a)}.` }; }
  if (kieu === 4) { const a = b(NTO.map((_, i) => i).slice(0, 36)); return { hoi: `Nguyên tử trung hòa có ${a + 1} electron là của nguyên tố nào?`, a, vi: `Số electron bằng số proton, bằng số hiệu nguyên tử: Z = ${a + 1} là ${T(a)}.` }; }
  if (kieu === 5) { const [ten, c] = b([['Kim loại kiềm', 0], ['Halogen', 16], ['Khí hiếm', 17], ['Kim loại kiềm thổ', 1]]), a = b(nhomA(c).filter(i => i > 1 && i < 86)); return { hoi: `${ten} ở chu kì ${VT[a][2]} là nguyên tố nào?`, a, vi: `${ten} nằm ở nhóm ${LM[c]}, tới hàng ${VT[a][2]} là ${T(a)}.` }; }
  if (kieu === 6) { const c = b([1, 13, 14, 15, 16]), a = nhat(nhomA(c), 'ie', 1); return { hoi: `Trong nhóm ${LM[c]}, nguyên tố nào có năng lượng ion hóa thứ nhất lớn nhất?`, a, vi: `Năng lượng ion hóa giảm dần từ trên xuống trong một nhóm A, nên lớn nhất là nguyên tố trên cùng, ${T(a)}.` }; }
  const c = b([1, 13, 14, 15, 16]), d = nhomA(c).filter(i => gt(i, 'r') != null && i < 86), a = nhat(d, 'r', -1); return { hoi: `Trong nhóm ${LM[c]}, nguyên tử nào có bán kính nhỏ nhất?`, a, vi: `Từ trên xuống số lớp electron tăng nên bán kính tăng. Nhỏ nhất là ${T(a)} ở trên cùng.` };
}

function dungBan(L, m, ve) {
  const st = { sel: null, xem: 'loai', noi: 'het', de: null, dung: 0, sai: null, chuoi: 0 }, n = NTO.length, o = (store.xuong ||= {})[m.id] ||= { luu: [] }, hep = innerWidth < 900 && innerHeight > innerWidth;
  const X = i => (VT[i][1] - C0) * O, Z = i => (VT[i][0] - 4) * O + .1; L.room.board([]);
  L.add(K.box(18 * O + .7, .24, 9.5 * O + .7, K.plastic('#14242d', .4), 0, .02, .1, .1));
  const vienM = new THREE.MeshBasicMaterial({ color: '#35d46a', toneMapped: false }); L.add(K.box(18 * O + .74, .03, .03, vienM, 0, .1, (9.5 * O + .7) / 2 + .1, 0));
  const than = new THREE.InstancedMesh(new THREE.BoxGeometry(O - .09, 1, O - .09).translate(0, .5, 0), new THREE.MeshStandardMaterial({ roughness: .5 }), n), mu = new THREE.InstancedMesh(new RoundedBoxGeometry(O - .05, .14, O - .05, 2, .05), new THREE.MeshStandardMaterial({ roughness: .34 }), n);
  // chữ trên mặt mỗi ô, gom vào một anhO
  const CO = 128, anhO = paint(12 * CO, 10 * CO, g => NTO.forEach((e, i) => { const x = i % 12 * CO, y = Math.floor(i / 12) * CO; g.fillStyle = '#0d1a22'; g.textAlign = 'center'; g.font = sign(e[0].length > 1 ? 58 : 64); g.fillText(e[0], x + CO / 2, y + 80); g.textAlign = 'left'; g.font = sign(23); g.fillText(String(i + 1), x + 9, y + 27); let c = 18; g.textAlign = 'center'; g.font = `500 ${c}px Saira, sans-serif`; const w = g.measureText(e[1]).width; if (w > CO - 10) g.font = `500 ${c * (CO - 10) / w}px Saira, sans-serif`; g.fillText(e[1], x + CO / 2, y + 112); })), t = new Vai(anhO, 8); document.fonts?.load(sign(40)).then(() => { t.needsUpdate = true; });
  const chuG = new THREE.PlaneGeometry(O - .08, O - .08).rotateX(-Math.PI / 2), uv = new Float32Array(n * 2); NTO.forEach((_, i) => { uv[i * 2] = i % 12 / 12; uv[i * 2 + 1] = 1 - (Math.floor(i / 12) + 1) / 10; }); chuG.setAttribute('aO', new THREE.InstancedBufferAttribute(uv, 2));
  const chuM = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }); chuM.onBeforeCompile = s => { s.vertexShader = 'attribute vec2 aO;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=uv*vec2(1./12.,1./10.)+aO;'); }; chuM.customProgramCacheKey = () => 'tuanhoan'; const chu = new THREE.InstancedMesh(chuG, chuM, n);
  for (const x of [than, mu, chu]) { x.frustumCulled = false; L.add(x); } than.castShadow = mu.castShadow = than.receiveShadow = mu.receiveShadow = true; chu.renderOrder = 4;
  // ô trống ghi 57-71, 89-103
  for (const [r, s] of [[5, '57-71'], [6, '89-103']]) { const p = K.plate(s, O - .1, O - .1, { bg: '#20343f', c: '#a9c3ce', s: .17 }); p.rotation.x = -Math.PI / 2; p.position.set((2 - C0) * O, .15, (r - 4) * O + .1); p.castShadow = false; L.add(p); }
  // mô hình lớp electron của nguyên tố đang chọn, đặt ở khoảng trống phía trên các kim loại chuyển tiếp
  const mh = new THREE.Group(), hn = K.ball(.17, K.plastic('#ff5a26', .3)), vongG = Array.from({ length: 7 }, (_, k) => { const v = K.mesh(new THREE.TorusGeometry(.36 + k * .19, .012, 6, 72), new THREE.MeshBasicMaterial({ color: '#7f9aa7', toneMapped: false })); v.castShadow = false; mh.add(v); return v; }), eMax = 120, em = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 12, 8), new THREE.MeshBasicMaterial({ color: '#00b8f0', toneMapped: false }), eMax); em.frustumCulled = false; em.count = 0; mh.add(hn, em); mh.position.set((7 - C0) * O, 1.95, (1 - 4) * O - .3); mh.rotation.set(-.35, 0, 0); mh.visible = false; L.add(mh); let lp = [], goc = 0;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = K.vec(0, 0, 0), S = K.vec(1, 1, 1), c = new THREE.Color(), cao = new Float32Array(n).fill(.12), tu = new Float32Array(n), den = new Float32Array(n).fill(.12), nhac = new Float32Array(n);
  const max = {}, hCao = (i, k) => { if (k === 'loai') return .12; const v = gt(i, k); if (v == null) return .06; max[k] ||= [Math.min(...NTO.map(e => e[TINH[k].i]).filter(x => x != null)), Math.max(...NTO.map(e => e[TINH[k].i]).filter(x => x != null))]; const [a, b] = max[k]; return .14 + (k === 'nc' ? (v - a) / (b - a) : v / b) * 2.3; };
  const sangO = i => { if (st.de) return st.dung ? i === st.de.a || i === st.sai : true; if (st.noi === 'het' || st.sel == null) return true; return st.noi === 'ck' ? VT[i][2] === VT[st.sel][2] : VT[i][3] === VT[st.sel][3] && (VT[st.sel][3] != null || NTO[i][3] === NTO[st.sel][3]); };
  const mauO = () => { for (let i = 0; i < n; i++) { const s = sangO(i), dg = st.de && st.dung; c.set(dg && i === st.de.a ? '#35d46a' : dg && i === st.sai ? '#ff6a5a' : LOAI[NTO[i][3]][1]); if (!s) c.lerp(new THREE.Color('#24363f'), .82); else if (st.xem !== 'loai' && gt(i, st.xem) == null) c.lerp(new THREE.Color('#5b6d76'), .7); mu.setColorAt(i, c); than.setColorAt(i, c.multiplyScalar(.78)); } mu.instanceColor.needsUpdate = than.instanceColor.needsUpdate = true; L.touch(); };
  const dat = () => { for (let i = 0; i < n; i++) { const h = cao[i], y = .14 + nhac[i]; M4.compose(P.set(X(i), y, Z(i)), Q, S.set(1, Math.max(.01, h), 1)); than.setMatrixAt(i, M4); M4.makeTranslation(X(i), y + h + .05, Z(i)); mu.setMatrixAt(i, M4); M4.makeTranslation(X(i), y + h + .1215, Z(i)); chu.setMatrixAt(i, M4); } for (const x of [than, mu, chu]) x.instanceMatrix.needsUpdate = true; than.boundingSphere = mu.boundingSphere = null; L.touch(); };
  const vong = K.mesh(new THREE.TorusGeometry(.44, .035, 6, 4).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); vong.castShadow = false; vong.visible = false; L.add(vong);
  const datVong = () => { const i = st.sel; vong.visible = i != null && !st.de; if (i != null) vong.position.set(X(i), .14 + nhac[i] + cao[i] + .06, Z(i)); };
  const xem = (k, sec = .8) => { st.xem = k; tu.set(cao); for (let i = 0; i < n; i++) den[i] = hCao(i, k); mauO(); L.tw(sec, (_, u) => { for (let i = 0; i < n; i++) { const e = Math.min(1, Math.max(0, u * 1.5 - VT[i][1] / 36)), s = 1 - (1 - e) ** 3; cao[i] = tu[i] + (den[i] - tu[i]) * s; } dat(); datVong(); }); L.ui(); };
  let v0 = null; const nhinO = (i, sec = .5) => { const q = stage.huong(), g = hep ? { c: [Math.max(-2.6, Math.min(2.6, X(i))), .5, Math.max(-.6, Math.min(1, Z(i)))], w: 6.6, h: 5.4 } : null; if (g) L.look({ ...g, az: q.az, el: q.el }, sec); };
  const chon = (i, dich) => { if (st.de) return traLoi(i); const cu = st.sel; st.sel = cu === i && !dich ? null : i; snd.click(); const a = st.sel, n0 = nhac.slice(); L.tw(.28, k => { for (const j of new Set([cu, a])) if (j != null) nhac[j] = n0[j] + ((j === a ? .22 : 0) - n0[j]) * k; dat(); datVong(); }); mh.visible = a != null; if (a != null) { lp = lop(a); vongG.forEach((v, k) => { v.visible = k < lp.length; }); em.count = Math.min(eMax, lp.reduce((x, y) => x + y, 0)); const k = Math.min(1, 1.5 / (.36 + (lp.length - 1) * .19 + .1)); mh.scale.setScalar(k); L.room.board([{ t: `${NTO[a][1]}, Z = ${a + 1}`, s: 70 }, { t: cauHinh(a), s: 84, c: 1 }]); if (dich) nhinO(a); } else L.room.board([]); mauO(); L.ui(); };
  const traLoi = i => { if (st.dung) return; st.dung = i === st.de.a ? 1 : -1; st.sai = i === st.de.a ? null : i; if (st.dung > 0) { st.chuoi++; o.ky = Math.max(o.ky || 0, st.chuoi); save(); snd.note(660, .12, .06); setTimeout(() => snd.note(990, .2, .06), 100); } else { st.chuoi = 0; snd.note(220, .18, .06, 'triangle'); nhinO(st.de.a); } mauO(); L.ui(); };
  const hoi = () => { const cu = st.de?.hoi; do st.de = raDe(); while (st.de.hoi === cu); st.dung = 0; st.sai = null; if (st.sel != null) { nhac.fill(0); st.sel = null; mh.visible = false; L.room.board([]); } dat(); datVong(); mauO(); L.ui(); }, thoiHoi = () => { if (!st.de) return; st.de = null; st.dung = 0; st.sai = null; mauO(); datVong(); L.ui(); };
  mu.userData.h = than.userData.h = { tap(e) { const i = stage.tro(e, mu, than); if (i != null) chon(i); } }; L.hits.push(mu, than);
  const nhin = () => hep ? { c: [-2.7, .4, .3], w: 6.6, h: 5.4, az: 0, el: .86 } : { c: [0, .7, .35], w: 13.4, h: 7.6, az: 0, el: .86 }; L.look(nhin()); stage.keoPhang([-6, 6, -3, 3]);
  L.each.push(dt => { if (!mh.visible) return false; goc += dt; let k = 0; lp.forEach((e, l) => { const r = .36 + l * .19, w = 1.1 / (1 + l * .45); for (let i = 0; i < e && k < eMax; i++) { const a = goc * w + i / e * Math.PI * 2; em.setMatrixAt(k++, M4.makeTranslation(Math.cos(a) * r, Math.sin(a) * r, 0)); } }); em.instanceMatrix.needsUpdate = true; mh.rotation.y = Math.sin(goc * .5) * .5; return true; });
  dat(); mauO(); return { st, xem, chon, hoi, thoiHoi, ky: () => o.ky || 0, noi(v) { st.noi = v; mauO(); L.ui(); }, het() { st.noi = 'het'; if (st.sel != null) chon(st.sel); thoiHoi(); xem('loai'); L.look(nhin(), .6); }, toanBang() { L.look({ c: [0, .7, .35], w: 13.4, h: 7.6, az: 0, el: .86 }, .6); } };
}
export function TuanHoan({ m, pha, dung, den, doiDen }) {
  const [W, setW] = useState(null), [loi, setLoi] = useState(''), [tab, setTab_] = useState('xh'), [, ve] = useReducer(x => x + 1, 0);
  useEffect(() => { if (!stage.ready()) { setLoi('Máy này không bật được đồ họa 3D (WebGL).'); return dung?.(); } let w; stage.load(L => { L.onui = ve; w = dungBan(L, m, ve); L.xuong = w; return w; }, 'tudo'); setW(w); dung?.(); return () => stage.unload(); }, []);
  const s = W?.st, i = s?.sel, setTab = k => { if (k === 'do') { if (!s.de) W.hoi(); } else if (s?.de) W.thoiHoi(); setTab_(k); };
  useEffect(() => { if (i != null && tab === 'xh' && s.xem === 'loai') setTab_('tt'); }, [i]);
  const noi = W && html`<div class="congcu"><button class="tron" aria-label="Xem cả bảng" onClick=${W.toanBang}><${Icon} n="phong" /></button></div>${s.de && html`<p class=${'tin ' + (s.dung ? 'dat' : 'nho hoi')} role="status">${s.dung ? html`<b><i>${s.dung > 0 ? 'Đúng' : 'Chưa đúng'}</i>${NTO[s.de.a][1]}</b>` : html`<${Rich} s=${s.de.hoi} />`}</p>`}`;
  const doc = i != null ? [['Z', String(i + 1)], ['Kí hiệu', NTO[i][0]], ...(s.xem !== 'loai' ? [[TINH[s.xem].ten, gt(i, s.xem) == null ? 'Chưa có' : gtChu(i, s.xem)]] : [])] : [];
  return html`<${Shell} mon="tudo" ten=${m.ten} the=${[['xh', 'Xu hướng', 'so'], ['tt', 'Nguyên tố', 'soi'], ['do', 'Đố nhanh', 'cau', s?.chuoi || '']]} tab=${tab} setTab=${setTab} ...${{ pha, den, doiDen }} noi=${noi} doc=${doc} lai=${() => { W.het(); setTab_('xh'); }}>
    ${loi ? html`<p class="loi" role="alert">${loi}</p>` : !W ? html`<p class="cho">Đang bày dụng cụ…</p>` : tab === 'xh' ? html`<${XuHuong} W=${W} />` : tab === 'tt' ? html`<${NguyenTo} W=${W} />` : html`<${DoNhanh} W=${W} />`}<//>`;
}
const gtChu = (i, k) => { const v = gt(i, k); return `${so(v, k === 'en' ? 2 : k === 'd' ? (v < .1 ? 5 : 2) : 0)}${TINH[k].dv ? ' ' + TINH[k].dv : ''}`; };
function XuHuong({ W }) {
  const s = W.st, T = TINH[s.xem], i = s.sel ?? 10, ck = VT[i][2], nh = VT[i][3], day = d => d.filter(j => gt(j, s.xem) != null);
  return html`<fieldset class="chon"><legend>Chiều cao cột là</legend><div>${Object.entries(TINH).map(([k, t]) => html`<button aria-pressed=${s.xem === k} onClick=${() => { snd.click(); W.xem(k); }}>${t.ten}</button>`)}</div></fieldset>
    ${s.xem === 'loai' ? html`<ul class="chugiai">${Object.values(LOAI).map(([t, c]) => html`<li><i style=${{ background: c }}></i>${t}</li>`)}</ul>` : html`<h3>${T.noi}${T.dv && html` (<${Rich} s=${T.dv} />)`}</h3>${T.vi.map(t => html`<p><${Rich} s=${t} /></p>`)}
      <${Chart} c=${{ xl: 'Z', yl: `Chu kì ${ck}`, ten: 'Theo chu kì', x0: Math.min(...day(NTO.map((_, j) => j).filter(j => VT[j][2] === ck))) }} series=${[{ line: 1, color: '#137a3e', pts: day(NTO.map((_, j) => j).filter(j => VT[j][2] === ck)).map(j => [j + 1, gt(j, s.xem)]) }]} h=${170} />
      ${nh != null && html`<${Chart} c=${{ xl: 'chu kì', yl: `Nhóm ${LM[nh]}`, ten: 'Theo nhóm', x0: 1 }} series=${[{ line: 1, color: '#0077ad', pts: day(NTO.map((_, j) => j).filter(j => VT[j][3] === nh)).map(j => [VT[j][2], gt(j, s.xem)]) }]} h=${170} />`}<p class="ghichu">Chạm một nguyên tố để đổi chu kì và nhóm trong đồ thị.</p>`}
    <fieldset class="chon"><legend>Làm nổi</legend><div>${[['het', 'Cả bảng'], ['ck', 'Chu kì đang chọn'], ['nh', 'Nhóm đang chọn']].map(([k, t]) => html`<button aria-pressed=${s.noi === k} disabled=${k !== 'het' && s.sel == null} onClick=${() => { snd.click(); W.noi(k); }}>${t}</button>`)}</div></fieldset>`;
}
function NguyenTo({ W }) {
  const s = W.st, i = s.sel, [q, setQ] = useState(''), k = q.trim().toLowerCase(), tim = k && NTO.map((e, j) => [e, j]).filter(([e, j]) => e[0].toLowerCase() === k || String(j + 1) === k || e[1].toLowerCase().startsWith(k)).slice(0, 6), o = html`<input type="text" aria-label="Tìm nguyên tố" placeholder="Tìm theo tên, kí hiệu hoặc số hiệu" value=${q} onInput=${e => setQ(e.currentTarget.value)} />${tim?.length > 0 && html`<div class="chon"><div>${tim.map(([e, j]) => html`<button onClick=${() => { setQ(''); W.chon(j, true); }}>${e[0]}, ${e[1]}</button>`)}</div></div>`}${tim && !tim.length && html`<p class="ghichu">Không có nguyên tố nào khớp</p>`}`;
  if (i == null) return html`${o}<p class="trong">Chạm một nguyên tố trên bảng</p>`; const e = NTO[i], v = VT[i];
  const h = [['Số hiệu nguyên tử Z', String(i + 1)], ['Khối lượng nguyên tử', e[10] ? `[${so(e[2], 0)}]` : so(e[2], i ? 2 : 3)], ['Vị trí', `Chu kì ${v[2]}, ${v[3] == null ? LOAI[e[3]][0].toLowerCase() : 'nhóm ' + LM[v[3]]}`], ['Loại', LOAI[e[3]][0]], ['Cấu hình electron', cauHinh(i) + (i > 102 ? ' (dự đoán)' : '')], ['Electron mỗi lớp', lop(i).join(', ')], ...Object.keys(TINH).slice(1).map(k => [TINH[k].noi, gt(i, k) == null ? 'Chưa có số liệu' : gtChu(i, k)])];
  return html`${o}<div class="tennt"><i style=${{ background: LOAI[e[3]][1] }}>${e[0]}</i><div><h3>${e[1]}</h3><p>${LOAI[e[3]][0]}${e[10] ? ', phóng xạ' : ''}</p></div></div><div class="cuon"><table><tbody>${h.map(([a, b]) => html`<tr><td>${a}</td><td class="so"><${Rich} s=${b} /></td></tr>`)}</tbody></table></div>
    <div class="hang"><button class="nut phu" disabled=${i === 0} onClick=${() => W.chon(i - 1, true)}><${Icon} n="ve" />Z = ${i}</button><button class="nut phu" disabled=${i === 117} onClick=${() => W.chon(i + 1, true)}>Z = ${i + 2}<${Icon} n="toi" /></button></div>`;
}
function DoNhanh({ W }) {
  const s = W.st, d = s.de; if (!d) return html`<button class="nut" onClick=${W.hoi}>Bắt đầu</button>`;
  return html`<div class="doan"><h3><${Icon} n="cau" />Chạm vào bảng để trả lời</h3><p><${Rich} s=${d.hoi} /></p></div>${s.dung ? html`<p class=${s.dung > 0 ? 'trung' : 'truot'}><b>${s.dung > 0 ? 'Đúng rồi' : `Em chọn ${NTO[s.sai][1]}, đáp án là ${NTO[d.a][1]}`}</b></p><p><${Rich} s=${d.vi} /></p><button class="nut" onClick=${W.hoi}>Câu tiếp theo<${Icon} n="toi" /></button>` : html`<button class="nut phu" onClick=${W.hoi}>Đổi câu khác</button>`}
    <div class="ketqua">Đúng liên tiếp <b>${s.chuoi}</b><small>Kỉ lục của em: ${W.ky()}</small></div>`;
}
