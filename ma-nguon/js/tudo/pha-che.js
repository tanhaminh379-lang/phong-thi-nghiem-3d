// Bàn pha chế: bình trên đế nhiệt thông minh, cho chất nào vào cũng được; phần tính nằm ở hoa-chat.js.
import { html } from 'htm/preact';
import { useEffect, useReducer, useRef, useState } from 'preact/hooks';
import * as stage from '../lab/stage.js';
import * as K from '../lab/kit.js';
import { sui, khoi, nho, rnd } from '../lab/hoa.js';
import { liquid, Puff } from '../lab/fx.js';
import { SANG, paint, sign, Vai } from '../lab/room.js';
import { drawRich, Rich, so } from '../rich.js';
import { snd } from '../sound.js';
import { store, save } from '../store.js';
import { Icon } from '../ui/icons.js';
import { Shell, Dk } from '../ui/shell.js';
import { TheMau } from './xuong.js';
import { chamThu, TheThu, daDat } from './thu-thach.js';
import { HC, KL, RAN, KHI, CHITHI, TONG, theoId, moiBinh, locBinh, them, buoc, rot, khuay, nhin, ongKhoi, phuongTrinh, pt, laRan, c } from './hoa-chat.js';

const { THREE } = K, V3 = (x, y, z) => new THREE.Vector3(x, y, z), CH = 'ABCDEFGH', DE = .34, trang = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o });
const LOAI = {
  ong: { ten: 'Ống nghiệm', cap: 25, day: .85, dd: [.1, 1, 3, 10], r: [.05, .2, .6, 2], tao: () => K.testTube(.25, 1.95), de: .56, vat: 1 },
  coc: { ten: 'Cốc', cap: 80, day: 1.5, dd: [.1, 5, 15, 40], r: [.1, .5, 2, 8], tao: () => K.beaker(.58, 1.3), de: .74, vat: 1.7 },
  tam: { ten: 'Bình tam giác', cap: 100, day: 1.6, dd: [.1, 5, 15, 40], r: [.1, .5, 2, 8], tao: () => K.conical(.7, 1.65, { neck: .27 }), de: .8, vat: 1.7 },
};
const NAU = ['agno3', 'ki', 'hno3d', 'nbr2', 'di2', 'h2o2d', 'ncl2'], mauLo = h => h.mau || '#dff0f4';

const THU = [['th', 'Trung hòa một acid mạnh bằng NaOH cho tới khi pH nằm giữa 6 và 8'], ['tan', 'Làm một kết tủa hiện ra rồi tan hết trong cùng một bình'], ['khi', 'Tạo ra ba loại khí khác nhau'], ['nong', 'Làm một bình nóng hơn 55 °C mà không bấm Đun'], ['lanh', 'Làm một dung dịch lạnh dưới 18 °C mà không bấm Lạnh'], ['mau', 'Pha năm bình năm màu khác nhau mà không dùng bắp cải tím']];

// ---- Mảnh kim loại ----
function manh(m, k = 1) {
  const mat = K.metal(KL[m][0], m === 'Zn' || m === 'Ca' ? .55 : .3), g = new THREE.Group(); g.userData.mat = mat; const add = (...x) => g.add(...x);
  if (m === 'Fe') { const d = K.cyl(.028, .72, mat, 0, 0, 0, .028, 14), mu = K.cyl(.07, .03, mat, 0, .36, 0), n = K.cyl(.002, .08, mat, 0, -.4, 0, .028, 14); add(d, mu, n); g.rotation.z = 1.05; }
  else if (m === 'Mg') add(K.tube(Array.from({ length: 9 }, (_, i) => [(i - 4) * .05, Math.sin(i * 1.5) * .05, Math.cos(i * 1.1) * .05]), .02, mat, 40));
  else if (m === 'Cu') add(K.tube(Array.from({ length: 50 }, (_, i) => [Math.cos(i * .55) * .11, (i - 25) * .0085, Math.sin(i * .55) * .11]), .016, mat, 160));
  else if (m === 'Al' || m === 'Ag') for (let i = 0; i < 3; i++) { const b = K.box(.2, .018, .13, mat, (i - 1) * .07, i * .045, (i % 2 - .5) * .07, 0); b.rotation.set(.2 * i, i * 1.1, .24 - i * .2); add(b); }
  else if (m === 'Na' || m === 'K') add(K.box(.17, .14, .17, mat, 0, 0, 0, .045));
  else for (let i = 0; i < 4; i++) { const b = K.mesh(new THREE.DodecahedronGeometry(.075, 0), mat, [-.08, .08, .01, -.02][i], [0, 0, .01, .1][i], [.03, .04, -.09, .01][i]); b.rotation.set(i, i * 2, 0); b.scale.y = .75; add(b); }
  g.scale.setScalar(k); return g;
}
const thia = mau => K.group(K.lie(K.cyl(.022, 1.1, K.M.steel(), .68, .1, 0)), K.mesh(new THREE.SphereGeometry(.17, 24, 12, 0, 6.3, 1.57, 1.57).scale(1, .55, .8), K.M.steel(), 0, .1, 0), K.mesh(new THREE.SphereGeometry(.15, 24, 12, 0, 6.3, 0, 1.57).scale(1, .75, .8), K.plastic(mau, .9), 0, .09, 0));
const mauRan = id => { const b = moiBinh(); them(b, id, 1); return nhin(b).langC; };
// Vật nhỏ làm biểu tượng trong kho
function bieuTuong(id) {
  if (id in LOAI) { const v = LOAI[id].tao(); v.fill = .45; v.liq.set('#35d46a', .5); return v.g; }
  const h = HC[id]; if (h.dang === 'kl') return manh(id); if (h.dang === 'r') { const m = mauRan(id); return K.group(K.lathe([[0, .02], [.3, .02], [.42, .1], [.45, .11]], K.glass('#cfe0e4', .2, .7)), K.mesh(new THREE.ConeGeometry(.3, .24, 40), K.plastic(m, .95), 0, .15, 0), ...Array.from({ length: 12 }, (_, i) => K.mesh(new THREE.DodecahedronGeometry(.035 + i % 3 * .014), K.plastic(m, .7), Math.cos(i * 2.4) * (.1 + i * .017), .22 - i * .012, Math.sin(i * 2.4) * (.1 + i * .017)))); }
  if (h.dang === 'k') return K.group(K.lathe([[0, 0], [.26, 0], [.28, .04], [.28, .8], [.2, .96], [.08, 1.02], [.08, 1.1]], K.metal('#dfe6e8', .3)), K.cyl(.283, .2, K.plastic(id === 'cl2' ? '#b7c92f' : id === 'co2' ? '#4a606c' : id === 'so2' ? '#e0b52c' : '#ff7a3d'), 0, .55, 0), K.box(.24, .06, .06, K.M.dark(), 0, 1.13, 0, .02));
  const lo = K.bottle(/\s/.test(h.ct) ? h.ct : `«${h.ct}»`, { r: .42, h: .86, color: mauLo(h), a: h.mau ? .88 : .3, brown: NAU.includes(id), fill: .66, band: h.dam ? '#c2261a' : '#0077ad' }); lo.cap.children[1].removeFromParent(); return lo.g;
}

// ---- Bàn thí nghiệm ----
function dungBan(L, m, bao) {
  const st = { ds: [], sel: null, luong: 2, rot: false, nk: [], tin: null, tb: '' }, luu = (store.xuong ||= {})[m.id] ||= { luu: [] }, kp = luu.kp ||= {}, lich = []; let dem = 0, xi = null, acc = 0, uiT = 0, chuT = 0;
  L.each.push(dt => { let d = false; for (const f of lua) if (f.tick(dt)) d = true; return d; }); const lua = [], tia = new Puff('tia', 120), vay = new Puff('hat', 140); L.add(tia.mesh, vay.mesh);
  // đế nhiệt: màn hình nhỏ báo tên bình, nhiệt độ, pH
  const taoDe = r => {
    const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: '#1b2c36', roughness: .32, emissive: '#000000' }), vien = trang('#5d727d'), cv = paint(300, 76, () => {}), t = new Vai(cv, 4);
    const scr = K.mesh(new THREE.PlaneGeometry(1.14, .289), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, .155, r + .125); scr.rotation.x = -.32; scr.castShadow = false;
    const than = K.box(1.24, .3, .34, K.plastic('#dfe7ea', .35), 0, .15, r - .06, .06); than.rotation.x = -.32; g.add(K.cyl(r, .26, K.plastic('#eef3f5', .3), 0, .13, 0, r * .96, 56), K.cyl(r * .9, .05, mat, 0, .295, 0, r * .88, 56), K.mesh(new THREE.TorusGeometry(r * .97, .022, 8, 72).rotateX(Math.PI / 2), vien, 0, .27, 0), than, scr, K.blob(r * 1.8));
    let cu = ''; return { g, mat, vien, viet(ten, b, chon) { const s = ten + Math.round(b.T) + (b.V > .05 && b.ph != null ? b.ph.toFixed(1) : '') + chon; if (s === cu) return; cu = s; const c = cv.getContext('2d'); c.fillStyle = '#0a1820'; c.fillRect(0, 0, 300, 76); c.fillStyle = chon ? SANG.tudo : '#33505e'; c.beginPath(); c.roundRect(8, 9, 50, 58, 12); c.fill(); c.fillStyle = chon ? '#0a1820' : '#fff'; drawRich(c, ten, 33, 54, 46, sign, 'center'); c.fillStyle = b.T > 60 ? '#ff9a5c' : b.T < 15 ? '#7fd0ff' : '#eaf7fd'; drawRich(c, Math.round(b.T) + '°C', 68, 51, 36, sign); if (b.V > .05 && b.ph != null) { c.fillStyle = '#9fe8b8'; drawRich(c, 'pH ' + so(b.ph, 1), 292, 51, 32, sign, 'right'); } t.needsUpdate = true; } };
  };
  const taoBinh = (loai, b = moiBinh()) => {
    const T = LOAI[loai], v = T.tao(), de = taoDe(T.de), o = { id: ++dem, loai, T, v, de, b, hang: Promise.resolve(), cho: 0, kl: {}, phu: [], x: 0, z: 0 };
    v.g.children.filter(q => q.renderOrder === 1).forEach(q => q.removeFromParent()); // bỏ bóng mờ vì bình đứng trên đế
    if (loai === 'ong') { const s = K.M.steel(); de.g.add(K.cyl(.035, 1.75, s, 0, 1.1, -.4)); for (const y of [.62, 1.42]) de.g.add(K.mesh(new THREE.TorusGeometry(.285, .02, 8, 40).rotateX(Math.PI / 2), s, 0, y + DE, 0), K.box(.04, .04, .14, s, 0, y + DE, -.34, 0)); }
    L.add(de.g, v.g); o.sui = sui(L, v, { co: loai === 'ong' ? .06 : .085, n: 80 }); o.khoi = khoi(L, { n: 60, r: v.R(v.H) * .7, a: .3 }); o.lk = v.max * .92 / T.cap;
    let y0; L.on(v.g, { start(p) { o.keo = p.clone(); y0 = v.g.position.clone(); }, off: () => o.cho > 0, drag(p) { const d = p.clone().sub(o.keo); if (d.length() < .12 && !o.dang) return; o.dang = 1; v.g.position.set(y0.x + d.x, y0.y + Math.max(0, d.y), y0.z + d.z); o.sui.tat = 1; }, end(e, tap) { o.sui.tat = 0; if (tap || !o.dang) { o.dang = 0; v.g.position.copy(y0); return cham(o); } o.dang = 0; const q = st.ds.filter(w => w !== o).map(w => [Math.hypot(w.x - v.g.position.x, (w.z - v.g.position.z) * .6), w]).sort((a, z) => a[0] - z[0])[0]; if (q && q[0] < 1) rotSang(o, q[1], y0); else { const f = v.g.position.clone(); L.tw(.25, k => v.g.position.lerpVectors(f, y0, k)); } } }, .12);
    st.ds.push(o); return o;
  };
  const boBinh = o => { st.ds = st.ds.filter(w => w !== o); L.drop(o.v.g); o.de.g.removeFromParent(); don(o); o.sui.rate = o.khoi.rate = 0; if (st.sel === o) st.sel = st.ds.at(-1) || null; };
  const don = o => { for (const p of o.phu) p.removeFromParent(); o.phu = []; for (const k in o.kl) o.kl[k].removeFromParent(); o.kl = {}; for (const k of ['guong', 'khi', 'cotc', 'bot', 'gai']) { o[k]?.mesh?.removeFromParent?.(); o[k] = null; } if (o.lua) { o.lua.on = false; } };
  const xep = (sec = 0) => {
    const n = st.ds.length, h = n > 4 ? 2 : 1, cot = Math.ceil(n / h); st.ds.forEach((o, i) => { const r = Math.floor(i / cot), k = r === h - 1 ? n - cot * (h - 1) : cot; o.x = ((i % cot) - (k - 1) / 2) * 1.86; o.z = h > 1 ? (r ? 1.7 : -1.9) : .1; const p0 = o.v.g.position.clone(), p1 = V3(o.x, DE, o.z), f = k => { o.v.g.position.lerpVectors(p0, p1, k); o.de.g.position.set(o.v.g.position.x, 0, o.v.g.position.z); }; sec ? L.tw(sec, f) : f(1); });
    L.look({ c: [0, h > 1 ? .62 : 1.36, h > 1 ? .25 : 0], w: Math.max(3, cot) * 1.86 + .5, h: h > 1 ? 6.7 : 4, az: 0, el: h > 1 ? .62 : .2 }, sec);
  };
  const chon = o => { if (!o) return; st.sel = o; L.ui(); L.touch(); }, cham = o => { if (st.rot && st.sel && st.sel !== o) { st.rot = false; return rotSang(st.sel, o); } st.rot = false; snd.glass(); chon(o); };
  const xuat = () => ({ v: st.ds.map(o => [o.loai, { V: +o.b.V.toFixed(3), nuoc: +o.b.nuoc.toFixed(3), T: +o.b.T.toFixed(1), n: Object.fromEntries(Object.entries(o.b.n).filter(e => e[1] > 1e-6).map(([k, v]) => [k, +v.toPrecision(5)])), goc: { ...o.b.goc } }]) });
  const nap = d => { if (!Array.isArray(d?.v)) throw new Error('ma-sai'); for (const o of [...st.ds]) boBinh(o); for (const [l, x] of d.v.slice(0, 8)) { if (!Object.hasOwn(LOAI, l)) continue; let b; if (Array.isArray(x)) { b = moiBinh(); for (const [i, q] of x) them(b, i, q); } else b = locBinh(x); for (let i = 0; i < 24; i++) buoc(b, .05); b.su.length = 0; /* để yên một giây cho cân bằng, không báo như phản ứng mới */ taoBinh(l, b); } if (!st.ds.length) taoBinh('ong'); st.sel = st.ds[0]; st.rot = false; st.tin = null; L.room.board([]); xep(); L.ui(); };
  const nhoLai = () => { lich.push(JSON.stringify(xuat())); if (lich.length > 25) lich.shift(); }, ghi = () => { luu.nhap = xuat(); save(); };
  const baoTin = (t, sec = 4) => { st.tin = { chu: t }; st.het = L.t + sec; L.ui(); };
  // --- xếp hàng thao tác trên một bình ---
  const lam = (o, f) => { if (o.cho > 3) return; o.cho++; o.hang = o.hang.then(f).catch(e => console.error(e)).then(() => { o.cho--; ghi(); L.ui(); }); L.ui(); };
  const mieng = o => V3(o.x, DE + o.v.H, o.z);
  function themChat(id) {
    const o = st.sel, h = HC[id]; if (!o) return; const q = h.dang === 'dd' ? o.T.dd[st.luong] : h.dang === 'ct' ? Math.max(.3, o.b.V * .04) : h.dang === 'k' ? [.1, .4, 1.2, 4][st.luong] * (o.loai === 'ong' ? .5 : 2) : o.T.r[st.luong]; if (h.dang === 'dd' && o.b.V + q > o.T.cap) return baoTin('Bình đã đầy. Rửa bình hoặc thêm bình mới.'); nhoLai();
    lam(o, async () => {
      if (!st.ds.includes(o)) return; const M = mieng(o);
      if (h.dang === 'ct' || (h.dang === 'dd' && q < .2)) { const d = K.dropper(mauLo(h), h.mau ? .9 : .4); d.g.position.set(M.x + .9, M.y + .9, M.z + .5); L.add(d); await nho(L, d, M, h.dang === 'ct' ? 3 : 2, () => DE + Math.max(.1, o.v.liq.level), mauLo(h), (i, n) => them(o.b, id, q / n), { cao: .2, nghi: .05 }); return d.g.removeFromParent(); }
      if (h.dang === 'dd') { const lo = K.bottle(/\s/.test(h.ct) ? h.ct : `«${h.ct}»`, { r: .34, h: 1, color: mauLo(h), a: h.mau ? .9 : .32, brown: NAU.includes(id), fill: .75, band: h.dam ? '#c2261a' : '#0077ad' }); lo.g.position.set(M.x + (o.x > 2.6 ? -1.5 : 1.5), M.y + .35, M.z + .7); L.add(lo); snd.glass(); L.tw(.16, k => lo.g.scale.setScalar(.01 + .99 * k)); let k0 = 0; await K.pour(L, lo, M, k => { if (k > k0) { them(o.b, id, q * (k - k0), q); k0 = k; } }, { sec: .4 + q / 60, use: .18 * lo.max, up: .16, y1: () => DE + Math.max(.03, o.v.liq.level), nhip: .55 }); await L.tw(.14, k => lo.g.scale.setScalar(1 - .99 * k)); return lo.g.removeFromParent(); }
      if (h.dang === 'r') { const t = thia(mauRan(id)), mau = mauRan(id), a = V3(M.x + 1, M.y + .7, M.z + .4), z = V3(M.x + .16, M.y + .22, M.z); t.position.copy(a); L.add(t); await L.tw(.35, k => { t.position.lerpVectors(a, z, k); }); snd.hit(4200, .06, .25, 1); const n = 10; await L.tw(.5, k => { t.rotation.z = k * 1.1; if (k > .25) t.children[2].scale.setScalar(Math.max(.01, 1 - (k - .25) * 1.5)); for (let i = 0; i < 2; i++) vay.spawn({ p: [M.x + rnd(-.06, .06), M.y + .12, M.z + rnd(-.06, .06)], v: [0, -1.4, 0], g: -9, life: 1.2, size: rnd(.04, .075), color: mau, a: 1, bot: DE + Math.max(.08, o.v.liq.level * .3) }); }); them(o.b, id, q); if (o.b.n['SiO3^2-'] > .5) trong(o, id); await L.tw(.25, k => { t.position.lerpVectors(z, a, k); }); return t.removeFromParent(); }
      if (h.dang === 'kl') { const g = manh(id, o.T.vat * (.55 + .2 * st.luong)), noi = id === 'Na' || id === 'K', y1 = () => DE + (noi && o.b.V > 1 ? o.v.liq.level : .12); g.position.set(M.x, M.y + .8, M.z); L.add(g); await L.tw(.25, k => { g.position.y = M.y + .8 - .3 * k; }); await L.tw(.34, k => { g.position.y = M.y + .5 + (y1() - M.y - .5) * k; g.rotation.y = k * 3; }, stage.fall); snd.glass(); g.removeFromParent(); them(o.b, id, q); return; }
      const ong = K.cyl(.045, 2.6, K.glass('#cfe0e4', .25, .7), M.x, M.y + 1.6, M.z); L.add(ong); await L.tw(.3, k => { ong.position.y = M.y + 1.6 - (o.v.H - .1) * k; }); o.thoi = 1; let k0 = 0; await L.tw(1.3, k => { them(o.b, id, q * (k - k0)); k0 = k; }, stage.linear); o.thoi = 0; await L.tw(.25, k => { ong.position.y = M.y + 1.7 - o.v.H * (1 - k); }); ong.removeFromParent();
    });
  }
  function rotSang(a, b, nha) {
    if (a.b.V < .05) { if (nha) a.v.g.position.copy(nha); return baoTin('Bình này chưa có dung dịch để rót.'); } const q = Math.min(a.b.V, b.T.cap - b.b.V); if (q < .1) { if (nha) a.v.g.position.copy(nha); return baoTin('Bình nhận đã đầy.'); } nhoLai(); const V0 = a.b.V, g0 = V3(a.x, DE, a.z);
    lam(a, async () => { let k0 = 0; a.sui.tat = 1; await K.pour(L, a.v, mieng(b), k => { rot(a.b, b.b, q * (k - k0)); k0 = k; ve(a); }, { sec: .6 + q / 40, use: 0, refill: false, nha: g0, up: .18, y1: () => DE + Math.max(.03, b.v.liq.level), a: .85, nhip: .8 }); a.sui.tat = 0; chon(b); });
  }
  const lacBinh = () => { const o = st.sel; if (!o) return; snd.glass(); lam(o, async () => { khuay(o.b); const p = o.v.g; await L.tw(.9, (k, u) => { const w = Math.sin(u * 26) * Math.sin(u * Math.PI); p.rotation.z = w * .17; p.position.y = DE + Math.sin(u * Math.PI) * .28; if (u > .5) khuay(o.b); }); p.rotation.z = 0; p.position.y = DE; }); };
  const bep = d => { const o = st.sel; if (!o) return; o.b.bep = o.b.bep === d ? 0 : d; snd.click(); L.ui(); };
  const thuQue = () => { const o = st.sel; if (!o) return; lam(o, async () => {
    const f = K.flame(.2, .5), g = K.group(K.lie(K.cyl(.022, 1.5, K.M.cork(), .75, 0, 0)), f.mesh), M = mieng(o), a = V3(M.x + 1.6, M.y + .9, M.z + .5), z = V3(M.x, M.y + .06, M.z); lua.push(f); g.rotation.z = .25; g.position.copy(a); L.add(g); await L.tw(.5, k => g.position.lerpVectors(a, z, k)); const h = o.b.hoi, tatBoi = (h.CO2 || 0) + (h.SO2 || 0) + (h.Cl2 || 0) + (h.NO2 || 0) + (h.HCl || 0);
    if ((h.H2 || 0) > .08) { snd.boom(); for (let i = 0; i < 26; i++) tia.spawn({ p: [M.x, M.y, M.z], v: [rnd(-1.6, 1.6), rnd(.5, 3), rnd(-1.6, 1.6)], life: .4, size: .22, color: '#ffcf8a', a: 1 }); h.H2 = 0; su(o, 'que-H2'); await L.tw(.3, k => f.U.uS.value.set(.2 + .7 * Math.sin(k * 3.1), .5 + 1.1 * Math.sin(k * 3.1))); }
    else if ((h.O2 || 0) > .1) { su(o, 'que-O2'); f.set('#ffb03a', '#ffffff'); await L.tw(1, k => f.U.uS.value.set(.2 + .28 * Math.sin(k * 3.1), .5 + .7 * Math.sin(k * 3.1))); h.O2 *= .4; }
    else if (tatBoi > .08) { await L.tw(.35, k => { f.U.uK.value = 1 - k; }); f.on = false; su(o, 'que-CO2'); for (let i = 0; i < 6; i++) o.khoi.p && tia.spawn({ p: [z.x, z.y + .1, z.z], v: [0, .6, 0], life: 1, size: .12, color: '#8fa0a8', a: .5 }); await L.wait(.4); } else { await L.wait(.6); baoTin('Que đóm cháy bình thường: chưa có khí đặc biệt ở miệng bình.'); }
    await L.tw(.4, k => g.position.lerpVectors(z, a, k)); g.removeFromParent(); lua.splice(lua.indexOf(f), 1); }); };
  const rua = () => { const o = st.sel; if (!o) return; nhoLai(); lam(o, async () => { const v0 = o.v.liq.level; o.b = moiBinh(); don(o); await L.tw(.35, k => { o.v.liq.level = v0 * (1 - k); }); }); snd.hit(1500, .12, .5, .8); };
  const themBinh = l => { if (st.ds.length >= 8) return baoTin('Bàn chỉ đặt được tám bình.'); nhoLai(); const o = taoBinh(l); xep(.35); snd.glass(); chon(o); ghi(); }, xoaBinh = () => { if (st.ds.length < 2 || !st.sel || st.sel.cho) return; nhoLai(); boBinh(st.sel); xep(.35); ghi(); L.ui(); }, nhanBinh = () => { if (!st.sel || st.ds.length >= 8) return; nhoLai(); const q = xuat().v[st.ds.indexOf(st.sel)], o = taoBinh(q[0], locBinh(q[1])); xep(.35); chon(o); ghi(); }, lui = () => { if (st.ds.some(o => o.cho)) return; const s = lich.pop(); if (s) { const i = st.ds.indexOf(st.sel); nap(JSON.parse(s)); chon(st.ds[i] || st.ds[0]); ghi(); } };
  // --- sự kiện hóa học: nhật ký, thông báo, màn hình lớn ---
  function su(o, id) {
    const r = theoId[id]; if (!r) return; const ten = CH[st.ds.indexOf(o)], moi = !kp[id], p = pt(r, o.b), ion = r.can ? phuongTrinh(r) : r.ion; if (moi) { kp[id] = 1; save(); }
    const cu = st.nk.find(k => k.id === id && L.t - k.luc < 4); if (cu) { if (!cu.binh.includes(ten)) cu.binh += ', ' + ten; return; }
    st.nk.unshift({ id, binh: ten, moi, p, ion, t: ++dem, luc: L.t }); st.nk.length = Math.min(st.nk.length, 60); if (moi || !st.tin?.r) { st.tin = { r, moi, p, ion, binh: ten }; st.het = L.t + (moi ? 7 : 4); } if (moi) { snd.note(880, .14, .05); setTimeout(() => snd.note(1320, .2, .05), 90); }
    manHinh(r.ten, p || ion || r.hien, !!(p || ion)); L.ui();
  }
  // phần thấp của màn hình lớn luôn nằm trong khung nhìn
  const manHinh = (ten, q, ct) => innerWidth > 899 && L.room.board([{ ve(g, w, h, font, chu) { const v = (t, y, s0, mau) => { let s = s0; const d = chu(g, t, 0, 0, s, font, 'left', false); if (d > w * .45) s *= w * .45 / d; g.fillStyle = mau; g.shadowColor = '#59c8ff'; g.shadowBlur = 14; chu(g, t, w / 2, y, s, font, 'center'); }; v(ten, h - 108, 44, SANG.tudo); v(ct ? `«${q}»` : q, h - 40, 58, '#eef9ff'); } }]);
  // --- hình ảnh đặc biệt ---
  const cotHat = (o, bot) => { const N = bot ? 240 : 150, mat = bot ? new THREE.MeshStandardMaterial({ color: '#f7fbf4', roughness: .55 }) : new THREE.MeshStandardMaterial({ color: '#191817', roughness: .85, flatShading: true }), m = new THREE.InstancedMesh(bot ? new THREE.SphereGeometry(1, 14, 10) : new THREE.IcosahedronGeometry(1, 0), mat, N), R = o.v.R(o.v.H * .5), H = o.v.H, D = new THREE.Object3D(); m.castShadow = true; m.frustumCulled = false; L.add(m); const q = Array.from({ length: N }, (_, i) => { const u = i / N, a = i * 2.4, r = Math.sqrt((i * .618) % 1); if (!bot) return [Math.cos(a) * r * R * .8, .1 + u * H * 1.75 + rnd(-.05, .05), Math.sin(a) * r * R * .8, rnd(.12, .2) * (R / .55)]; const Rm = o.v.R(H); if (u < .4) { const y = u / .4 * H; return [Math.cos(a) * r * o.v.R(y) * .8, y, Math.sin(a) * r * o.v.R(y) * .8, Math.min(.2, o.v.R(y) * .5)]; } if (u < .62) { const k = (u - .4) / .22; return [Math.cos(a) * r * Rm * 1.9, H + k * .75 * (1 - r * .5), Math.sin(a) * r * Rm * 1.9, rnd(.17, .26)]; } const k = (u - .62) / .38, y = H * (1 - k) + .1, e = Math.max(o.v.R(y), Rm) * 1.12 + .1 + k * .28; return [Math.cos(a) * e, y - DE * .6 * k, Math.sin(a) * e, rnd(.15, .24)]; }); let c0 = -1;
    return { mesh: m, dat(k) { if (Math.abs(k - c0) < .004) return; c0 = k; q.forEach(([x, y, z, s], i) => { const e = Math.min(1, Math.max(0, k * N - i) / 14); D.position.set(o.x + x, DE + y, o.z + z); D.scale.setScalar(Math.max(.0001, s * e)); D.rotation.set(i, i * 2, 0); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }); m.instanceMatrix.needsUpdate = true; } }; };
  const trong = (o, id) => { const i = Object.keys(HC[id].io).find(s => /\+$/.test(s))?.replace('(r)', ''), mau = { 'Cu^2+': '#3a8fe6', 'Co^2+': '#6a45c4', 'Ni^2+': '#45bd7c', 'Fe^3+': '#c27a2c' }[i]; if (!mau) return; const mat = K.plastic(mau, .45), R = o.v.R(.2) * .75, cao = Math.max(.3, o.v.liq.level * .94); for (let j = 0; j < 11; j++) { const a = rnd(0, 6.28), r = R * Math.sqrt(Math.random()), p = []; let x = Math.cos(a) * r, z = Math.sin(a) * r; const h = cao * rnd(.45, 1); for (let k = 0; k <= 9; k++) { p.push([x, .06 + h * k / 9, z]); x += rnd(-.07, .07); z += rnd(-.07, .07); const l = Math.hypot(x, z), m = o.v.R(h * k / 9) * .84; if (l > m) { x *= m / l; z *= m / l; } } const t = K.tube(p, rnd(.014, .032), mat, 70); t.position.set(o.x, DE, o.z); const n = t.geometry.index.count; t.geometry.setDrawRange(0, 0); L.add(t); o.phu.push(t); L.tw(rnd(5, 11), k => t.geometry.setDrawRange(0, Math.floor(n * k / 3) * 3), k => 1 - (1 - k) ** 2); } };
  function ve(o, dt = 0) {
    const b = o.b, v = o.v, h = nhin(b, o.T.day), ran = v.lev(Math.max(h.lang > 1e-4 ? .4 : 0, h.lang * o.lk * 1.5)), nung = b.V < .3 && b.toa > 25 ? Math.min(1, b.toa / 160) : 0, lc = nung ? '#' + new THREE.Color(h.langC).lerp(new THREE.Color('#ff5a14'), nung).getHexString() : h.langC, bot = b.bot > .03 && b.n.xaphong > 0, cotc = b.n.C > 3 && b.goc.C !== 'c' && (b.n.H2SO4 || 0) + (b.n['SO4^2-'] || 0) > 1;
    if (b.V > .02) { v.ml = Math.max(b.V * o.lk, 0); v.liq.set(h.mau, h.a); v.liq.turb(h.duc, h.langC); v.liq.sed(h.lang > 1e-4 ? Math.min(ran, v.liq.level * .98 + (b.V < 1 ? ran : 0)) : 0, lc); if (ran > v.liq.level) v.liq.level = ran; } else { v.liq.level = ran; v.liq.set(lc, 1); v.liq.turb(0); v.liq.sed(ran, lc); }
    // mảnh kim loại, lớp bám và cây bạc
    for (const m in KL) { const n = b.goc[m] === m ? b.n[m] || 0 : 0, g = n * KL[m][1] / 1000; let q = o.kl[m]; if (g < 4e-3) { if (q) { q.removeFromParent(); delete o.kl[m]; } continue; } const noi = (m === 'Na' || m === 'K') && b.V > 1; if (!q) { q = o.kl[m] = manh(m); q.a = rnd(0, 6.28); L.add(q); } const s = Math.min(1.12, Math.max(.28, Math.cbrt(g / .6))) * o.T.vat; q.scale.setScalar(s); const i = Object.keys(o.kl).indexOf(m), R = v.R(.25);
      if (noi) { q.a += dt * (m === 'K' ? 5 : 3.2); const r = (R * .62) * Math.abs(Math.sin(q.a * .37)); q.position.set(o.x + Math.cos(q.a) * r, DE + v.liq.level + .02, o.z + Math.sin(q.a) * r); q.rotation.y += dt * 7; } else q.position.set(o.x + (i % 2 ? .3 : -.12) * R * (Object.keys(o.kl).length > 1 ? 1 : 0), DE + (m === 'Fe' ? .27 * s : .1 * s) + ran * .4, o.z + (i > 1 ? .2 : 0) * R);
      const bam = ['Cu', 'Ag', 'Pb', 'Ni', 'Fe'].filter(x => x !== m && b.goc[x] !== x && (b.n[x] || 0) > .003).map(x => [x, b.n[x]]).sort((a, z) => z[1] - a[1])[0], oxi = m === 'Cu' && b.n.CuO > .01 && b.V < .3 ? ['CuO', b.n.CuO * 6] : null, lop = oxi || bam; const cl = new THREE.Color(KL[m][0]); if (lop) cl.lerp(new THREE.Color({ Cu: '#a34a28', Ag: '#e6ebed', CuO: '#191716' }[lop[0]] || KL[lop[0]]?.[0]), Math.min(.95, lop[1] / 1.2)); q.userData.mat.color.copy(cl);
      if (m === 'Cu' && b.n.Ag > .02) { const N = 320; if (!o.gai) { o.gai = { mesh: new THREE.InstancedMesh(new THREE.ConeGeometry(.0075, 1, 5).translate(0, .5, 0), K.metal('#eef2f4', .2), N), k: -1, q: Array.from({ length: N }, (_, j) => { const t = j / N * 50, a = t * .55; return [a, (t - 25) * .0085, V3(Math.cos(a) + rnd(-.7, .7), rnd(-.7, .9), Math.sin(a) + rnd(-.7, .7)).normalize(), rnd(.35, 1)]; }) }; L.add(o.gai.mesh); }
        const G = o.gai, dai = Math.min(.17, v.R(.4) * .86 / s - .11), k = Math.min(1, Math.cbrt(b.n.Ag / o.T.vat / 2)); G.mesh.position.copy(q.position); G.mesh.scale.setScalar(s); if (Math.abs(k - G.k) > .015) { G.k = k; const D = new THREE.Object3D(); G.q.forEach(([a, y, d, l], j) => { D.position.set(Math.cos(a) * .11, y, Math.sin(a) * .11); D.quaternion.setFromUnitVectors(V3(0, 1, 0), d); D.scale.set(1 + k, Math.max(.001, dai * l * k), 1 + k); D.updateMatrix(); G.mesh.setMatrixAt(j, D.matrix); }); G.mesh.instanceMatrix.needsUpdate = true; } } }
    if (o.gai && !(o.kl.Cu)) { o.gai.mesh.removeFromParent(); o.gai = null; }
    // khí màu trong bình, khói ở miệng
    const kh = ongKhoi(b); if (kh && !o.khi) { const l = liquid(v.prof.map(([r, y]) => [Math.max(0, r - (r ? .05 : 0)), y])); o.khi = { l, mesh: l.g }; L.add(l.g); } if (o.khi) { o.khi.mesh.position.copy(v.g.position); o.khi.mesh.rotation.copy(v.g.rotation); o.khi.l.level = v.H * .985; o.khi.l.set(kh?.[0] || '#ffffff', (kh?.[1] || 0) * .5); o.khi.mesh.visible = !!kh; }
    let r = 0; for (const g in b.luong) r += b.luong[g]; const kiem = b.V > 1 && ['K', 'Na'].some(m => o.kl[m]), trangK = Math.min(1, (b.hoi.HCl || 0) * .4 + (b.hoi.NH3 || 0) * .3), hoiN = b.V > .3 ? Math.max(0, (b.T - 66) / 34) : 0;
    o.sui.rate = o.sui.tat || o.cho && o.v.g.rotation.z ? 0 : o.thoi ? 46 : b.soi ? 38 : b.V > .3 && !kiem ? Math.min(72, r > .004 ? 5 + r * 34 : 0) : 0; o.sui.co = (o.loai === 'ong' ? .055 : .08) * (b.soi || o.thoi ? 1.5 : 1);
    const k = o.khoi; k.p = [v.g.position.x, DE + v.H * .98, v.g.position.z]; if (kh) { k.mau = kh[0]; k.a = .05 + kh[1] * .1; k.co = .38; k.v = .85; k.life = 2.6; k.grow = 3.4; k.rate = 5 + kh[1] * 20; k.g = b.hoi.I2 > .1 ? 0 : -.12; } else { k.mau = '#ffffff'; k.g = 0; k.v = .9; k.life = 2; k.grow = 1.6; k.a = .16 + trangK * .3; k.co = .42; k.rate = kiem ? 24 : trangK > .05 ? 6 + trangK * 26 : hoiN > .05 || b.soi ? 3 + hoiN * 15 : 0; if (kiem) { const q = o.kl.K || o.kl.Na; k.p = [q.position.x, q.position.y + .1, q.position.z]; k.a = .3; } }
    // lửa: potassium tím, magnesium trắng, lưu huỳnh xanh
    const chay = o.kl.K && b.V > 1 ? ['#c79bff', '#ffffff', .4, .75] : b.V < .3 && b.T > 420 && o.kl.Mg ? ['#ffffff', '#ffffff', .9, 1.3] : b.V < .3 && b.T > 260 && (b.n.S || 0) > .05 && !(b.n.Fe > .05) ? ['#3f6bff', '#b8c8ff', .34, .8] : null; if (chay && !o.lua) { o.lua = K.flame(.4, .8); lua.push(o.lua); L.add(o.lua.mesh); } if (o.lua) { o.lua.on = !!chay; if (chay) { o.lua.set(chay[0], chay[1], chay[0]); o.lua.U.uS.value.set(chay[2], chay[3]); const q = o.kl.K || o.kl.Mg; o.lua.mesh.position.set(q ? q.position.x : o.x, q ? q.position.y + .03 : DE + ran, q ? q.position.z : o.z); if (o.kl.Mg) { sangM = 1; L.room.fire.position.set(o.x, 2, o.z + 1); for (let i = 0; i < 3; i++) tia.spawn({ p: [o.x, DE + .3, o.z], v: [rnd(-1, 1), rnd(1, 4), rnd(-1, 1)], life: .5, size: .2, color: '#ffffff', a: 1 }); } } }
    if (b.n.guong > .01) { if (!o.guong) { const H = Math.max(.4, v.liq.level), p = []; for (let i = 0; i <= 24; i++) { const y = H * i / 24; p.push([Math.max(0, v.R(y) - .014), y + .01]); } const mt = new THREE.MeshStandardMaterial({ color: '#e8edf0', metalness: 1, roughness: .06, side: THREE.DoubleSide, transparent: true, opacity: 0, envMapIntensity: 1.7 }), q = K.lathe([[0, .012], ...p.slice(1)], mt); q.renderOrder = 4; o.guong = { mesh: q, mt }; v.g.add(q); } o.guong.mt.opacity = Math.min(1, b.n.guong * 7 / o.T.vat); }
    if (bot && !o.bot) o.bot = cotHat(o, 1); if (o.bot) { o.bot.mesh.visible = bot; if (bot) o.bot.dat(Math.min(1, b.bot)); } if (cotc && !o.cotc) o.cotc = cotHat(o, 0); if (o.cotc) o.cotc.dat(Math.min(1, b.n.C / (o.loai === 'ong' ? 70 : 280)));
    if (b.n.PbI2 > .01 && b.lo > .06 && dt) for (let i = 0; i < 2; i++) { const a = rnd(0, 6.28), y = v.liq.level * rnd(.3, 1), r = v.R(y) * .85 * Math.sqrt(Math.random()); vay.spawn({ p: [o.x + Math.cos(a) * r, DE + y, o.z + Math.sin(a) * r], v: [0, -rnd(.12, .3), 0], life: 4, size: rnd(.022, .045), color: Math.random() < .4 ? '#fff0a0' : '#f7c300', a: 1, wob: .1, bot: DE + ran }); }
    if (b.ban) { b.ban = 0; snd.boom(); const M = mieng(o); for (let i = 0; i < 40; i++) vay.spawn({ p: [M.x, M.y - .1, M.z], v: [rnd(-1.6, 1.6), rnd(2, 4.6), rnd(-1.4, 1.4)], g: -9.8, life: 1.3, size: rnd(.05, .1), color: '#dff0f4', a: .9, bot: .02 }); }
    const d = o.de; d.mat.emissive.set(b.bep > 0 ? '#ff4a12' : b.bep < 0 ? '#1f8fff' : '#000000'); d.mat.emissiveIntensity = b.bep ? .55 + .25 * Math.sin(L.t * 3) : 0; d.vien.color.set(o === st.sel ? SANG.tudo : '#8fa3ad');
    return `${h.mau}${h.duc.toFixed(2)}${ran.toFixed(3)}${b.V.toFixed(2)}${Math.round(b.T)}${b.bep}`;
  }
  // Thử thách: nhớ những gì đã xảy ra với từng dung dịch
  const khiDaCo = new Set(), theo = b => { const M = b.moc ||= { p0: 14, p1: 0, ran: 0 }; if (b.bep > 0) M.dun = 1; if (b.bep < 0) M.lam = 1; if (b.V > 1 && b.ph != null) { M.p0 = Math.min(M.p0, b.ph); M.p1 = Math.max(M.p1, b.ph); } for (const k in b.hoi) if (b.hoi[k] > .06) khiDaCo.add(k); }, hue = m => { const h = {}; new THREE.Color(m).getHSL(h); return h; };
  const THUF = {
    th: () => st.ds.some(({ b }) => b.V >= 3 && b.ph > 6 && b.ph < 8 && b.moc && (b.moc.p0 < 2.5 || b.moc.p1 > 11.5) && b.n['Na^+'] > .3 && ((b.n['Cl^-'] || 0) + (b.n['SO4^2-'] || 0) + (b.n['NO3^-'] || 0)) > .3),
    tan: () => st.ds.some(({ b, T }) => { const l = nhin(b, T.day).lang + (nhin(b, T.day).duc || 0), M = b.moc; if (!M || b.V < 1) return false; if (l > .12) M.ran = 1; return M.ran && l < .01; }),
    nong: () => st.ds.some(({ b }) => b.T > 55 && b.moc && !b.moc.dun), lanh: () => st.ds.some(({ b }) => b.T < 18 && b.V > 2 && b.moc && !b.moc.lam), khi: () => khiDaCo.size >= 3,
    mau: () => { const h = st.ds.filter(({ b }) => b.V > 1 && !(b.n.bc > 0)).map(({ b, T }) => { const q = nhin(b, T.day); return { ...hue(q.duc > .4 ? q.langC : q.mau), a: Math.max(q.a, q.duc) }; }).filter(q => q.s > .3 && q.a > .25 && q.l < .93).map(q => q.h * 360).sort((a, b) => a - b); const c = []; for (const x of h) if (c.every(y => Math.min(Math.abs(x - y), 360 - Math.abs(x - y)) >= 28)) c.push(x); return c.length >= 5; },
  };
  chamThu(L, m.id, THU, THUF, t => { st.tin = { chu: t, dat: 1 }; st.het = L.t + 7; L.ui(); });
  let sangM = 0, sg = '';
  L.each.push(dt => {
    acc += dt; let n = 0; while (acc > .05 && n++ < 4) { acc -= .05; for (const o of st.ds) { buoc(o.b, .05); theo(o.b); while (o.b.su.length) su(o, o.b.su.shift()); } } if (acc > .2) acc = 0; sangM = 0; let s = '', to = 0;
    for (const o of st.ds) { s += ve(o, dt); to = Math.max(to, o.sui.rate / 70); } const f = L.room.fire; if (sangM) { f.color.set('#ffffff'); f.intensity = 60 + Math.random() * 25; } else if (f.intensity) f.intensity = f.intensity < 1 ? 0 : f.intensity * .8;
    if (to > .02 && !xi && store.am) xi = snd.fizz(); xi?.set(to); const p1 = tia.tick(dt), p2 = vay.tick(dt); if ((chuT += dt) > .2) { chuT = 0; st.ds.forEach((o, i) => o.de.viet(CH[i], o.b, o === st.sel)); if (st.tin && L.t > st.het) { st.tin = null; L.ui(); } }
    const doi = s !== sg; sg = s; if ((uiT += dt) > .3 && doi) { uiT = 0; L.ui(); } return doi || p1 || p2 || st.ds.some(o => o.b.bep || Object.keys(o.kl).length && o.b.V > 1 && (o.kl.Na || o.kl.K));
  });
  try { nap(luu.nhap?.v?.length ? luu.nhap : MAU[0].d); } catch { nap(MAU[0].d); }
  st.ds.forEach((o, i) => o.de.viet(CH[i], o.b, o === st.sel)); // ghi số lên đế ngay, không để màn hình đen lúc mới vào
  if (!luu.biet) { luu.biet = 1; baoTin('Chạm một bình, rồi chọn hóa chất', 7); }
  const moBan = d => { const cu = JSON.stringify(xuat()); nap(d); lich.push(cu); st.nk = []; ghi(); };
  return { st, kp, moBan, themChat, bep, lacBinh, thuQue, rua, themBinh, xoaBinh, nhanBinh, lui, xuat, nap, chon, rotSang, ghi, get coLui() { return lich.length > 0; }, off: () => { xi?.stop(); ghi(); } };
}
const MAU = [
  { ten: 'Cầu vồng bắp cải tím', mo: 'Sáu ống giống nhau, chỉ khác pH. Thêm giấm vào ống xanh xem sao', d: { v: [['ong', [['nuoc', 6], ['hcl', 3], ['bc', .9]]], ['ong', [['nuoc', 7], ['giam', .8], ['bc', .9]]], ['ong', [['nacl', 9], ['bc', .9]]], ['ong', [['nahco3', 9], ['bc', .9]]], ['ong', [['nuoc', 8], ['na2co3', .3], ['bc', .9]]], ['ong', [['nuoc', 6], ['naoh', 3], ['bc', .9]]]] } },
  { ten: 'Đồng hồ iodine', mo: 'Rót B vào A rồi đếm giây. Đun A trước thì nhanh hơn bao nhiêu?', d: { v: [['coc', [['ki', 12], ['na2s2o3', 8], ['tinhbot', 2]]], ['coc', [['h2o2', 12], ['h2so4', 8]]]] } },
  { ten: 'Chai xanh', mo: 'Bấm Lắc thì xanh, để yên thì mất màu, lắc lại lần nữa', d: { v: [['tam', [['nuoc', 40], ['naoh', 12], ['glu', 10], ['mb', .5]]]] } },
  { ten: 'Kem đánh răng voi', mo: 'Rót B vào A', d: { v: [['tam', [['h2o2d', 20], ['xaphong', 6]]], ['ong', [['ki', 12]]]] } },
  { ten: 'Khu vườn hóa học', mo: 'Thả tinh thể đồng, cobalt, nickel, sắt (nhóm Chất rắn) vào thủy tinh lỏng', d: { v: [['coc', [['na2sio3', 68]]]] } },
  { ten: 'Mưa vàng', mo: 'Rót B vào A, đun tới khi trong, rồi làm lạnh', d: { v: [['ong', [['nuoc', 8], ['pbno3', 2.4]]], ['ong', [['nuoc', 6], ['ki', .8]]]] } },
  { ten: 'Tắc kè hoa hóa học', mo: 'Rót B vào A rồi chờ: tím, xanh, lục, vàng', d: { v: [['coc', [['nuoc', 30], ['naoh', 14], ['kmno4', 8]]], ['ong', [['glu', 10]]]] } },
  { ten: 'Cột than từ đường', mo: 'Rót acid đặc ở B vào đường ở A', d: { v: [['coc', [['duong', 8]]], ['ong', [['h2so4d', 12]]]] } },
  { ten: 'Cây bạc', mo: 'Thả đồng (nhóm Kim loại) vào rồi chờ nhánh bạc mọc ra', d: { v: [['coc', [['agno3', 60]]]] } },
  { ten: 'Ba kim loại gặp nước', mo: 'Thả sodium, potassium, calcium vào ba cốc có phenolphthalein', d: { v: [0, 1, 2].map(() => ['coc', [['nuoc', 50], ['pp', 2]]]) } },
  { ten: 'Đồng đổi ba màu', mo: 'Thêm «NH3» vào A, HCl đặc vào B, NaOH vào C', d: { v: [0, 1, 2].map(() => ['ong', [['cuso4', 4], ['nuoc', 3]]]) } },
  { ten: 'Cobalt đổi màu theo nhiệt', mo: 'Đun thì xanh lam, làm lạnh thì hồng', d: { v: [['ong', [['cocl2', 6], ['hcld', 3]]]] } },
  { ten: 'Thuốc tím ở ba môi trường', mo: 'Thêm «Na2SO3» vào cả ba: có acid, trung tính, có kiềm', d: { v: [['ong', [['kmno4', 5], ['h2so4', 5]]], ['ong', [['kmno4', 5], ['nuoc', 5]]], ['ong', [['kmno4', 5], ['naoh4', 5]]]] } },
  { ten: 'Ba ion halide', mo: 'Thêm «AgNO3» vào cả ba, rồi thêm «NH3»', d: { v: [['ong', [['nacl', 6]]], ['ong', [['nabr', 6]]], ['ong', [['ki', 6]]]] } },
];

const anh = {}, NHOM = ['Dụng cụ', ...new Set(Object.values(HC).map(h => h.nhom))];
export function PhaChe({ m, pha, dung, den, doiDen }) {
  const [W, setW] = useState(null), [loi, setLoi] = useState(''), [tab, setTab] = useState('kho'), [nhom, setNhom] = useState('Acid'), [, ve] = useReducer(x => x + 1, 0);
  useEffect(() => { if (!stage.ready()) { setLoi('Máy này không bật được đồ họa 3D (WebGL).'); return dung?.(); } let w; const L = stage.load(L => { L.onui = ve; w = dungBan(L, m, ve); L.xuong = w; return w; }, 'tudo'); setW(w); dung?.(); return () => stage.unload(); }, []);
  const muc = nhom === 'Dụng cụ' ? Object.keys(LOAI) : Object.keys(HC).filter(k => HC[k].nhom === nhom);
  // biểu tượng dựng dần mỗi nhịp hai hình để không khựng máy
  useEffect(() => { if (!W || tab !== 'kho') return; let t; const f = () => { const con = muc.filter(k => !anh[k]).slice(0, 2); if (!con.length) return; for (const k of con) anh[k] = stage.icon(bieuTuong(k)); ve(); t = setTimeout(f, 16); }; f(); return () => clearTimeout(t); }, [W, nhom, tab]);
  const s = W?.st, o = s?.sel, b = o?.b, n = Object.keys(W?.kp || {}).length, ten = o && CH[s.ds.indexOf(o)];
  const nut = (ic, t, lam, bat, tat) => html`<button aria-pressed=${bat} disabled=${tat} onClick=${lam}><${Icon} n=${ic} />${t}</button>`;
  const noi = W && html`<div class="congcu"><button class="tron" aria-label="Hoàn tác" disabled=${!W.coLui} onClick=${W.lui}><${Icon} n="hoan" /></button><button class="tron" aria-label="Nhân đôi bình" onClick=${W.nhanBinh}><${Icon} n="nhan" /></button><button class="tron" aria-label="Bỏ bình" disabled=${s.ds.length < 2} onClick=${W.xoaBinh}><${Icon} n="xoa" /></button></div>
    <div class="thaotac" role="toolbar" aria-label=${'Thao tác với bình ' + ten}>${nut('lua', 'Đun', () => W.bep(1), b?.bep === 1)}${nut('lanh', 'Lạnh', () => W.bep(-1), b?.bep === -1)}${nut('lac', 'Lắc', W.lacBinh)}${nut('rot', 'Rót', () => { s.rot = !s.rot; ve(); }, s.rot, s.ds.length < 2)}${nut('que', 'Que đóm', W.thuQue)}${nut('rua', 'Rửa', W.rua)}</div>
    ${s.rot ? html`<p class="tin nho">Chạm vào bình muốn rót sang</p>` : s.tin && (s.tin.dat ? html`<p class="tin dat" role="status"><b><i>Đạt</i></b><${Rich} s=${s.tin.chu} /></p>` : s.tin.chu ? html`<p class="tin nho">${s.tin.chu}</p>` : html`<button class="tin" onClick=${() => { setTab('nk'); s.tin = null; }}><b>${s.tin.moi && html`<i>Mới</i>`}<span><${Rich} s=${s.tin.r.ten} /></span></b>${(s.tin.p || s.tin.ion) && html`<em><${Rich} s=${`«${s.tin.p || s.tin.ion}»`} /></em>`}</button>`)}`;
  const luong = b && (nhom === 'Kim loại' || nhom === 'Chất rắn' ? o.T.r.map(x => so(x, x < .1 ? 2 : x < 1 ? 1 : 0) + ' g') : nhom === 'Khí' ? ['Một chút', 'Ít', 'Vừa', 'Nhiều'] : o.T.dd.map(x => x < .5 ? 'Vài giọt' : so(x, 0) + ' mL'));
  return html`<${Shell} mon="tudo" ten=${m.ten} the=${[['kho', 'Hóa chất', 'lam'], ['trong', 'Bên trong', 'soi'], ['nk', 'Nhật ký', 'nk', s?.nk.length || ''], ['thu', 'Thử thách', 'co', daDat(m.id, THU) ? `${daDat(m.id, THU)}/${THU.length}` : ''], ['mau', 'Mẫu', 'mau']]} tab=${tab} setTab=${setTab} ...${{ pha, den, doiDen }} noi=${noi} doc=${b ? [['Bình ' + ten, so(b.V, b.V < 10 ? 1 : 0) + ' mL'], ['Nhiệt độ', so(b.T, 0) + ' °C'], ...(b.V > .05 && b.ph != null ? [['pH', so(b.ph, 1)]] : [])] : []} lai=${() => W.moBan({ v: [['ong', []], ['coc', []], ['tam', []]] })}>
    ${loi ? html`<p class="loi" role="alert">${loi}</p>` : !W ? html`<p class="cho">Đang bày dụng cụ…</p>`
      : tab === 'kho' ? html`<div class="nhom" role="group" aria-label="Nhóm hóa chất">${NHOM.map(x => html`<button aria-pressed=${x === nhom} onClick=${() => setNhom(x)}>${x}</button>`)}</div>
        ${nhom !== 'Dụng cụ' && nhom !== 'Chỉ thị' && html`<div class="luong" role="group" aria-label="Lượng mỗi lần cho">${luong.map((t, i) => html`<button aria-pressed=${s.luong === i} onClick=${() => { s.luong = i; ve(); }}>${t}</button>`)}</div>`}
        <div class="kho hoachat">${muc.map(k => { const h = HC[k]; return html`<button key=${k} onClick=${() => h ? W.themChat(k) : W.themBinh(k)}>${anh[k] ? html`<img src=${anh[k]} alt="" />` : html`<i></i>`}${h ? html`${h.ct !== h.ten && h.dang !== 'ct' && html`<b><${Rich} s=${/\s/.test(h.ct) ? h.ct : `«${h.ct}»`} /></b>`}<span><${Rich} s=${h.ten} /></span>` : html`<span>${LOAI[k].ten}</span>`}</button>`; })}</div>`
      : tab === 'trong' ? html`<${BenTrong} b=${b} ten=${ten} />`
      : tab === 'thu' ? html`<${TheThu} id=${m.id} ds=${THU} />`
      : tab === 'nk' ? html`<div class="tiendo"><p><b>${n}</b>/${TONG} hiện tượng đã khám phá</p><i style=${{ '--k': n / TONG }}></i></div>${s.nk.length ? html`<div class="nhatki">${s.nk.map(x => html`<${Muc} key=${x.t} x=${x} />`)}</div>` : html`<p class="trong">Chưa có phản ứng nào</p>`}`
      : html`<${TheMau} id=${m.id} mau=${MAU} xuat=${W.xuat} nap=${W.moBan} />`}
  <//>`;
}
const Muc = ({ x }) => { const r = theoId[x.id]; return html`<article class=${x.moi ? 'moi' : ''}><b><${Rich} s=${r.ten} /></b>${x.p && html`<p class="pt"><${Rich} s=${`«${x.p}»`} /></p>`}${x.ion && x.ion !== x.p && html`<p class=${x.p ? 'ion' : 'pt'}><${Rich} s=${`«${x.ion}»`} /></p>`}<p><${Rich} s=${`Bình ${x.binh}: ${r.hien[0].toLowerCase() + r.hien.slice(1)}.`} /></p><p><${Rich} s=${r.vi} /></p>${r.canh && html`<p class="canhbao"><${Icon} n="canh" /><span><${Rich} s=${r.canh} /></span></p>`}${r.bai && html`<a href=${'#' + r.bai}>Làm bài này theo SGK</a>`}</article>`; };
function BenTrong({ b, ten }) {
  const n = Object.entries(b.n).filter(([s, v]) => v > 1e-4 && !['mbh', 'guong'].includes(s) && !(s in CHITHI)), ion = n.filter(([s]) => /\^/.test(s) && !s.startsWith('(r)')), ran = n.filter(([s]) => laRan(s) || s.startsWith('(r)')), tu = n.filter(e => !ion.includes(e) && !ran.includes(e) && !['tinhbot', 'trung', 'xaphong', 'biuret', 'xanto', 'Sirong'].includes(e[0])), khi = Object.entries(b.hoi).filter(([s, v]) => v > .02 && (s in KHI || s === 'NH3' || s === 'I2')), to = Math.max(1e-6, ...[...ion, ...tu].map(([s]) => c(b, s)));
  if (!n.length && b.V < .05) return html`<p class="trong">Bình ${ten} đang rỗng</p>`;
  const hang = (l, f) => l.sort((a, z) => z[1] - a[1]).map(([s, v]) => html`<li><span><${Rich} s=${`«${s.replace('(r)', '')}»`} /></span><i style=${{ '--k': Math.max(.02, f ? 1 : c(b, s) / to) }}></i><b>${f ? f(v) : so(c(b, s), c(b, s) < .01 ? 4 : c(b, s) < .1 ? 3 : 2) + ' M'}</b></li>`);
  return html`<h3>Bình ${ten} đang chứa gì</h3>${b.V > .05 && (ion.length || tu.length) ? html`<p class="ghichu">Trong dung dịch</p><ul class="tp">${hang([...ion, ...tu])}</ul>` : ''}${ran.length ? html`<p class="ghichu">Chất rắn</p><ul class="tp ran">${hang(ran, v => so(v, v < 1 ? 2 : 1) + ' mmol')}</ul>` : ''}${khi.length ? html`<p class="ghichu">Khí ở miệng bình</p><p>${khi.map(([s]) => html`<span class="the_"><${Rich} s=${`«${s}»`} /> ${KHI[s]?.[1] || (s === 'NH3' ? 'mùi khai' : 'tím')}</span>`)}</p>` : ''}`;
}
