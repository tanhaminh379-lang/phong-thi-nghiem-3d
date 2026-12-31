// Hộp khí: thả hai loại khí vào hộp kính, đẩy pít-tông, đun nóng, đặt vách ngăn, xem áp suất và tốc độ phân tử.
import { html } from 'htm/preact';
import { useEffect, useReducer, useState } from 'preact/hooks';
import * as stage from '../lab/stage.js';
import * as K from '../lab/kit.js';
import { Puff } from '../lab/fx.js';
import { snd } from '../sound.js';
import { so, Rich } from '../rich.js';
import { store, save } from '../store.js';
import { Icon } from '../ui/icons.js';
import { Shell, Dk } from '../ui/shell.js';
import { Chart } from '../ui/chart.js';
import { TheMau } from './xuong.js';
import { chamThu, TheThu, daDat } from './thu-thach.js';
import { Khi, maxwell, CAO, SAU, BK, BKP, V_MS } from './khi.js';
const { THREE } = K, Y0 = .74, H_ = .14, MAU_K = ['#ff6a2b', '#2f86ff'], TEN_K = ['Khí nhẹ, helium', 'Khí nặng, argon'], D = 140, NB = 26;
const MAU = [
  { ten: 'Nén đẳng nhiệt', mo: 'Đẩy pít-tông cho thể tích còn một nửa, so p trước và sau', d: { v: [100, 0], w: 24, T: 300, g: 1 } },
  { ten: 'Nén cách nhiệt', mo: 'Đẩy nhanh, xem khí tự nóng lên', d: { v: [140, 0], w: 24, T: 300, g: 0 } },
  { ten: 'Khuếch tán qua vách ngăn', mo: 'Bỏ vách ngăn, chờ hai khí trộn vào nhau', d: { v: [80, 80], w: 24, T: 300, g: 1, vach: 1 } },
  { ten: 'Chuyển động Brown', mo: 'Hạt phấn hoa bị phân tử khí xô đẩy', d: { v: [60, 120], w: 24, T: 500, g: 1, phan: 1 } },
  { ten: 'Khí nhẹ và khí nặng cùng nhiệt độ', mo: 'Khí nào bay nhanh hơn, nhanh hơn mấy lần?', d: { v: [120, 120], w: 24, T: 300, g: 1 } },
];
const THU = [['doi', 'Giữ nhiệt độ, ghi hai điểm mà áp suất điểm sau gấp đôi điểm trước'], ['nong', 'Cách nhiệt rồi nén, làm khí nóng thêm 100 K mà không kéo thanh nhiệt độ'], ['tron', 'Bỏ vách ngăn và chờ hai khí trộn đều hai bên', 1], ['brown', 'Theo dõi hạt phấn hoa tới khi nó đi xa chỗ cũ hơn 2 ô'], ['nhanh', 'Cho khí nặng bay nhanh bằng khí nhẹ ở 100 K']];

function dungBan(L, m, ve) {
  const g = new Khi(), st = { g, ghi: [], xem: 'v', dem: [new Float32Array(NB), new Float32Array(NB)], dp: [], vet: [], nong0: null, moVach: false, p: null }; let uiT = 0, keo = 0;
  L.look({ c: [0, 2.5, 0], w: 12.6, h: 6.8, az: .16, el: .2 }); L.room.board([{ t: 'pV = nRT', s: 118 }]);
  // vỏ hộp
  const kinh = K.glass('#cfe3ea', .05, .5), khung = K.M.steel(), de = K.plastic('#e9eff2', .35), nhiet = new THREE.MeshStandardMaterial({ color: '#2a3942', emissive: '#ff4a12', emissiveIntensity: 0, roughness: .5 }); L.add(K.box(10.8, .34, SAU + .8, de, 0, .17, 0, .08), K.box(10.3, .26, SAU + 2 * H_, nhiet, 0, .47, 0, .04), K.blob(6.2, 0, 0, 3));
  for (const z of [-1, 1]) { const t = K.box(10.3, CAO + 2 * H_, .05, kinh, 0, Y0 + CAO / 2, z * (SAU / 2 + H_ + .03), 0); L.add(t); for (const y of [-H_, CAO + H_]) L.add(K.lie(K.cyl(.045, 10.4, khung, 0, Y0 + y, z * (SAU / 2 + H_ + .04)))); } L.add(K.box(10.3, .05, SAU + 2 * H_, kinh, 0, Y0 + CAO + H_ + .03, 0, 0), K.box(.12, CAO + 2 * H_ + .1, SAU + 2 * H_ + .14, K.plastic('#dfe7ea', .35), -5 - H_ - .06, Y0 + CAO / 2, 0, .03));
  const th = K.ruler(10, 0, 24, { w: .3, big: 6, mm: false }); th.position.set(0, .2, SAU / 2 + .43); L.add(th);
  const pt = K.group(K.box(.26, CAO + 2 * H_ - .04, SAU + 2 * H_ - .04, K.plastic('#e2452f', .3), .13 + H_, CAO / 2, 0, .06), K.lie(K.cyl(.1, 3, khung, 1.7, CAO / 2, 0)), K.box(.3, 1.2, 1.2, K.plastic('#22343d', .4), 3.2, CAO / 2, 0, .1)); pt.position.y = Y0; L.add(pt); L.vat.pt = pt;
  L.on(pt, { start() { keo = 1; }, drag(p) { datV((Math.max(2.5, Math.min(10, p.x + 5 - lech))) * 2.4); }, end() { keo = 0; L.ui(); } }, .25); const lech = L.hits.at(-1).position.x;
  const vach = K.box(.08, CAO - .02, SAU - .02, new THREE.MeshStandardMaterial({ color: '#ffd23e', transparent: true, opacity: .55, roughness: .25 }), 0, Y0 + CAO / 2, 0, 0); vach.castShadow = false; vach.visible = false; L.add(vach);
  const hinh = [new THREE.IcosahedronGeometry(BK[0] * 1.15, 2), new THREE.IcosahedronGeometry(BK[1] * 1.12, 2)], hat = hinh.map((h, i) => { const x = new THREE.InstancedMesh(h, new THREE.MeshStandardMaterial({ color: MAU_K[i], roughness: .28, emissive: MAU_K[i], emissiveIntensity: .22 }), 320); x.frustumCulled = false; x.count = 0; L.add(x); return x; }), M4 = new THREE.Matrix4();
  const phan = K.group(K.mesh(new THREE.IcosahedronGeometry(BKP, 1), K.plastic('#f2c21a', .8))); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1 - (i + .5) / 7, r = Math.sqrt(1 - y * y), c = K.mesh(new THREE.ConeGeometry(.06, .16, 6), K.plastic('#d99a00', .8)); c.position.set(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(BKP * .98); c.quaternion.setFromUnitVectors(K.vec(0, 1, 0), c.position.clone().normalize()); phan.add(c); } phan.visible = false; L.add(phan);
  const NV = 700, vp = new Float32Array(NV * 3), vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.BufferAttribute(vp, 3)); const vet = new THREE.Line(vg, new THREE.LineBasicMaterial({ color: '#cf3c10' })); vet.frustumCulled = false; vet.visible = false; L.add(vet);
  const dap = new Puff('tia', 70); L.add(dap.mesh); const hp = K.at(K.digi('ÁP SUẤT (kPa)', '', { w: 2, h: 1.1, d: .7 }), -4.1, 0, SAU / 2 + 1.7), hT = K.at(K.digi('NHIỆT ĐỘ (K)', '', { w: 2, h: 1.1, d: .7, led: '#7dc8ff' }), -1.8, 0, SAU / 2 + 1.7); for (const h of [hp, hT]) { h.g.rotation.x = 0; L.add(h.g); }
  const ghiLai = () => { (store.xuong ||= {})[m.id] = Object.assign(store.xuong[m.id] || { luu: [] }, { nhap: xuat() }); save(); };
  const datV = V => { g.wd = V / 2.4; g.toc = keo ? 5 : 1.6; L.touch(); }, xuat = () => ({ v: [...g.n], w: Math.round(g.wd * 24) / 10, T: Math.round(g.T), g: g.giuT ? 1 : 0, vach: g.vach ? 1 : 0, phan: g.phan ? 1 : 0 });
  const nap = d => { const v = d?.v; if (!Array.isArray(v) || v.length !== 2) throw new Error('ma-sai'); const kep = (x, a, b, c) => Number.isFinite(+x) ? Math.min(b, Math.max(a, +x)) : c; g.dat(0, 0); g.dat(1, 0); g.w = g.wd = kep(d.w, 6, 24, 24) / 2.4; g.T = kep(d.T, 100, 1000, 300); g.giuT = !!d.g; g.vach = !!d.vach; g.phanHoa(false); g.dat(0, Math.round(kep(v[0], 0, 150, 0))); g.dat(1, Math.round(kep(v[1], 0, 150, 0))); g.nhietDo(g.T); g.phanHoa(!!d.phan); g.lich = []; st.ghi = []; st.vet = []; st.nong0 = g.Tdo; st.moVach = false; st.dem.forEach(a => a.fill(0)); st.dp = []; ghiLai(); L.touch(); L.ui(); };
  const dungHinh = () => {
    const c = [0, 0]; for (let i = 0; i < g.N; i++) hat[g.k[i]].setMatrixAt(c[g.k[i]]++, M4.makeTranslation(g.p[i * 3], g.p[i * 3 + 1] + Y0, g.p[i * 3 + 2])); hat.forEach((h, i) => { h.count = c[i]; h.instanceMatrix.needsUpdate = true; }); pt.position.x = -5 + g.w; vach.visible = g.vach; vach.position.x = -5 + g.w / 2;
    const f = g.phan; phan.visible = vet.visible = !!f; if (f) { phan.position.set(f.x, f.y + Y0, f.z); phan.rotation.x += f.vy * .02; phan.rotation.z -= f.vx * .02; const q = st.vet, l = q.at(-1); if (!l || Math.hypot(l[0] - f.x, l[1] - f.y, l[2] - f.z) > .05) { q.push([f.x, f.y, f.z]); if (q.length > NV) q.splice(1, 1); q.forEach((a, i) => { vp[i * 3] = a[0]; vp[i * 3 + 1] = a[1] + Y0; vp[i * 3 + 2] = a[2]; }); vg.setDrawRange(0, q.length); vg.attributes.position.needsUpdate = true; } }
    const n = Math.max(0, Math.min(1, (g.Tdo - 300) / 600)); nhiet.emissiveIntensity = n * 1.5; nhiet.color.set('#2a3942').lerp(new THREE.Color('#2f86ff'), Math.max(0, Math.min(.8, (300 - g.Tdo) / 220)));
  };
  L.each.push(dt => {
    if (!g.N) { g.w += Math.max(-dt * 3, Math.min(dt * 3, g.wd - g.w)); dungHinh(); return Math.abs(g.wd - g.w) > .001; }
    g.buoc(dt); for (const i of g.va.slice(0, 3)) dap.spawn({ p: [-5 + g.w - .04, g.p[i * 3 + 1] + Y0, g.p[i * 3 + 2]], life: .22, size: .34, color: '#ffd9a0', a: .85 }); dap.tick(dt); dungHinh();
    if ((uiT += dt) > .25) { uiT = 0; const b = new Float32Array(NB); for (const k of [0, 1]) { g.dem(k, b, D); const e = st.dem[k]; for (let i = 0; i < NB; i++) e[i] += (b[i] - e[i]) * .16; } st.p = g.pDo; if (st.p != null) { hp.show(so(st.p, st.p < 100 ? 1 : 0)); st.dp.push([L.t, st.p]); if (st.dp.length > 120) st.dp.shift(); } hT.show(so(g.Tdo, 0)); L.ui(); }
    return true;
  });
  const ghi = () => { st.ghi.push({ V: g.V, T: g.Tdo, n: g.N * .01, p: g.pTinh, giu: g.giuT }); if (st.ghi.length > 12) st.ghi.shift(); snd.note(1320, .08, .04); L.ui(); };
  chamThu(L, m.id, THU, {
    doi: () => { const a = st.ghi; return a.some((x, i) => a.slice(i + 1).some(y => Math.abs(x.T - y.T) < x.T * .06 && x.n === y.n && y.p > x.p * 1.9 && y.p < x.p * 2.25)); }, nong: () => !g.giuT && g.N > 20 && st.nong0 && g.Tdo > st.nong0 + 100,
    tron: () => { if (!st.moVach || g.n[0] < 20 || g.n[1] < 20) return false; const c = [0, 0]; for (let i = 0; i < g.N; i++) if (g.p[i * 3] > -5 + g.w / 2) c[g.k[i]]++; return [0, 1].every(k => c[k] > g.n[k] * .38 && c[k] < g.n[k] * .62); },
    brown: () => { const f = g.phan, a = st.vet[0]; return f && a && Math.hypot(f.x - a[0], f.y - a[1], f.z - a[2]) > 2; }, nhanh: () => g.n[1] >= 20 && g.Tdo > 930,
  }, t => { st.dat = t; L.ui(); L.wait(6).then(() => { st.dat = null; L.ui(); }); });
  try { nap(store.xuong?.[m.id]?.nhap || MAU[0].d); } catch { nap(MAU[0].d); }
  return { st, g, xuat, nap, datV, ghi, ghiLai, datT(T) { g.nhietDo(T); st.nong0 = g.Tdo; ghiLai(); L.ui(); }, so_(k, n) { g.dat(k, n); st.dem[k].fill(0); st.ghi.length = 0; ghiLai(); L.touch(); L.ui(); }, giu(v) { g.giuT = v; g.T = Math.max(100, Math.min(1000, Math.round(g.Tdo / 10) * 10)); st.nong0 = g.Tdo; ghiLai(); L.ui(); }, vach(v) { if (v) { for (let i = 0; i < g.N; i++) { const h = g.k[i] ? 1 : -1, x0 = -5 + g.w / 2; g.p[i * 3] = x0 + h * (.15 + Math.random() * (g.w / 2 - .3)); } st.moVach = false; } else st.moVach = g.vach; g.vach = v; snd.click(); ghiLai(); L.touch(); L.ui(); }, phan(v) { g.phanHoa(v); st.vet = []; ghiLai(); L.touch(); L.ui(); } };
}
const the = (W, m) => [['lam', 'Điều khiển', 'chinh'], ['do', 'Đo', 'so', W?.st.ghi.length || ''], ['thu', 'Thử thách', 'co', daDat(m.id, THU) ? `${daDat(m.id, THU)}/${THU.length}` : ''], ['mau', 'Mẫu', 'mau']];
export function HopKhi({ m, pha, dung, den, doiDen }) {
  const [W, setW] = useState(null), [loi, setLoi] = useState(''), [tab, setTab] = useState('lam'), [, ve] = useReducer(x => x + 1, 0);
  useEffect(() => { if (!stage.ready()) { setLoi('Máy này không bật được đồ họa 3D (WebGL).'); return dung?.(); } let w; stage.load(L => { L.onui = ve; w = dungBan(L, m, ve); L.xuong = w; return w; }, 'tudo'); setW(w); dung?.(); return () => stage.unload(); }, []);
  const g = W?.g, s = W?.st, doc = g ? [['V', so(g.V, 1) + ' L'], ['T', so(g.Tdo, 0) + ' K'], ['p', s.p == null ? '…' : so(s.p, s.p < 100 ? 1 : 0) + ' kPa']] : [];
  const noi = W && (s.dat ? html`<p class="tin dat" role="status"><b><i>Đạt</i></b><${Rich} s=${s.dat} /></p>` : '');
  return html`<${Shell} mon="tudo" ten=${m.ten} the=${the(W, m)} tab=${tab} setTab=${setTab} ...${{ pha, den, doiDen }} nhip=${!!W} noi=${noi} doc=${doc} lai=${() => W.nap(MAU[0].d)}>
    ${loi ? html`<p class="loi" role="alert">${loi}</p>` : !W ? html`<p class="cho">Đang bày dụng cụ…</p>`
      : tab === 'lam' ? html`<div class="dk"><${Dk} d=${{ loai: 'keo', ten: 'Thể tích, hoặc kéo pít-tông', v: Math.round(g.wd * 24) / 10, min: 6, max: 24, buoc: .5, so: 1, dv: 'L', dat: v => { W.datV(v); W.ghiLai(); ve(); } }} />
          <${Dk} d=${{ loai: 'keo', ten: 'Nhiệt độ', v: g.giuT ? g.T : Math.round(g.Tdo / 10) * 10, min: 100, max: 1000, buoc: 10, dv: 'K', dat: W.datT }} /><${Dk} d=${{ loai: 'chon', ten: 'Vỏ hộp', v: g.giuT, ds: [[true, 'Giữ nhiệt độ'], [false, 'Cách nhiệt']], dat: W.giu }} />
          <${Dk} d=${{ loai: 'keo', ten: TEN_K[0], v: g.n[0], min: 0, max: 150, buoc: 10, dv: 'phân tử', dat: n => W.so_(0, n) }} /><${Dk} d=${{ loai: 'keo', ten: TEN_K[1], v: g.n[1], min: 0, max: 150, buoc: 10, dv: 'phân tử', dat: n => W.so_(1, n) }} />
          <div class="hang"><${Dk} d=${{ loai: 'bat', ten: 'Vách ngăn', v: g.vach, dat: W.vach }} /><${Dk} d=${{ loai: 'bat', ten: 'Hạt phấn hoa', v: !!g.phan, dat: W.phan }} /></div></div>`
      : tab === 'do' ? html`<${Do} W=${W} ve=${ve} />` : tab === 'thu' ? html`<${TheThu} id=${m.id} ds=${THU} />` : html`<${TheMau} id=${m.id} mau=${MAU} xuat=${W.xuat} nap=${W.nap} />`}
  <//>`;
}
function Do({ W, ve }) {
  const { g, st } = W, T = g.Tdo, buoc = k => { const p = []; st.dem[k].forEach((n, i) => p.push([i * D, n], [(i + 1) * D, n])); return p; }, cong = k => Array.from({ length: 60 }, (_, i) => { const v = (i + .5) / 60 * D * NB; return [v, maxwell(v, D, g.n[k], T, k)]; }), co = [0, 1].filter(k => g.n[k]);
  const hang = r => html`<div class="cuon"><table><tbody>${r.filter(Boolean).map(([a, v]) => html`<tr><td><${Rich} s=${a} /></td><td class="so">${v}</td></tr>`)}</tbody></table></div>`;
  return html`<div class="hang"><button class="nut" disabled=${!g.N} onClick=${W.ghi}><${Icon} n="them" />Ghi điểm p, V, T</button></div>
    ${co.length > 0 && html`<h3>Phân bố tốc độ phân tử</h3><${Chart} c=${{ xl: 'v (m/s)', yl: 'số phân tử', x0: 0, x1: D * NB, ten: 'Phân bố tốc độ' }} series=${co.flatMap(k => [{ line: 1, color: MAU_K[k], pts: buoc(k) }, { line: 1, color: k ? '#9cc4ff' : '#ffc3a6', pts: cong(k) }])} h=${200} /><p class="ghichu">Đường gấp khúc là số đếm được trong hộp, đường cong nhạt là phân bố Maxwell.</p>`}
    ${hang([['Áp suất đo từ va chạm lên thành', st.p == null ? '…' : so(st.p, 1) + ' kPa'], ['nRT/V', so(g.pTinh, 1) + ' kPa'], ...co.map(k => [`Tốc độ căn quân phương, ${TEN_K[k].toLowerCase()}`, so(g.vrms(k), 0) + ' m/s']), ['Động năng trung bình của một phân tử', so(1.5 * 1.380649e-2 * T, 2) + '·10⁻²¹ J']])}
    ${st.ghi.length > 0 && html`<h3>Các điểm đã ghi</h3><div class="cuon"><table><thead><tr><th>V <small>(L)</small></th><th>T <small>(K)</small></th><th>p <small>(kPa)</small></th><th>pV/T</th></tr></thead><tbody>${st.ghi.map(r => html`<tr>${[so(r.V, 1), so(r.T, 0), so(r.p, 1), so(r.p * r.V / r.T, 2)].map(x => html`<td class="so">${x}</td>`)}</tr>`)}</tbody></table></div><${Chart} c=${{ xl: 'V (L)', yl: 'p (kPa)', x0: 0, x1: 26, ten: 'p theo V' }} series=${[{ pts: st.ghi.map(r => [r.V, r.p]), color: '#137a3e' }]} h=${190} /><button class="nut phu" onClick=${() => { st.ghi = []; ve(); }}><${Icon} n="xoa" />Xóa các điểm</button>`}`;
}
