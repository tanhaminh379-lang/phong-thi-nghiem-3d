// Lắp mạch điện tự do. Mỗi đầu nối là một nút; dây là điện trở rất nhỏ; giải hệ phương trình điện thế nút mỗi bước.
import * as K from '../lab/kit.js';
import { xuong } from './xuong.js';
import { Puff } from '../lab/fx.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';
import { html } from 'htm/preact';
const { THREE } = K;

// ---- Bộ giải ----  ct: [{a, b, loai, ...}] a, b là số nút; trả về { V[], I[] } (I chạy từ a qua linh kiện tới b)
export function giai(n, ct, dt = 1 / 240) {
  const led = ct.map(c => c.dan || false); let V, I;
  for (let lap = 0; lap < 12; lap++) {
    const A = Array.from({ length: n }, () => new Float64Array(n + 1)); for (let i = 0; i < n; i++) A[i][i] = 1e-9;
    ct.forEach((c, k) => { // mô hình Norton: i = g·(Va − Vb) − j
      let g, j = 0; if (c.loai === 'nguon') { g = 1 / c.r; j = c.E / c.r; } else if (c.loai === 'tu') { g = c.C / dt; j = g * (c.u || 0); } else if (c.loai === 'cam') { g = dt / c.L; j = -(c.i || 0); } else if (c.loai === 'led') { g = led[k] ? 1 / c.rd : 1e-7; j = led[k] ? c.uf / c.rd : 0; } else g = 1 / Math.max(1e-4, c.R);
      c.g = g; c.j = j; const { a, b } = c; A[a][a] += g; A[b][b] += g; A[a][b] -= g; A[b][a] -= g; A[a][n] += j; A[b][n] -= j; });
    for (let p = 0; p < n; p++) { let q = p; for (let r = p + 1; r < n; r++) if (Math.abs(A[r][p]) > Math.abs(A[q][p])) q = r; [A[p], A[q]] = [A[q], A[p]]; const d = A[p][p]; for (let r = p + 1; r < n; r++) { const f = A[r][p] / d; if (f) for (let c = p; c <= n; c++) A[r][c] -= f * A[p][c]; } }
    V = new Float64Array(n); for (let p = n - 1; p >= 0; p--) { let s = A[p][n]; for (let c = p + 1; c < n; c++) s -= A[p][c] * V[c]; V[p] = s / A[p][p]; }
    I = ct.map(c => c.g * (V[c.a] - V[c.b]) - c.j); let doi = false;
    ct.forEach((c, k) => { if (c.loai !== 'led') return; const on = led[k] ? I[k] > 0 : V[c.a] - V[c.b] > c.uf; if (on !== led[k]) { led[k] = on; doi = true; } }); if (!doi) break;
  }
  ct.forEach((c, k) => { c.dan = led[k]; }); return { V, I };
}

// ---- Linh kiện ----
const de = (w = 2, m = '#f3f6f7') => K.box(w + .5, .2, .95, K.plastic(m, .4), 0, .1, 0, .09);
const dau = (g, x, m = '#c9a14a') => { const t = K.group(K.cyl(.13, .28, K.metal(m, .3), 0, .32, 0), K.ball(.13, K.metal(m, .25), 0, .47, 0)); t.position.x = x; g.add(t); return t; };
const khung = (...o) => { const g = K.group(de(), ...o); g.dau = [dau(g, -1), dau(g, 1)]; return g; };
const LED = { do: ['Đỏ', '#ff3524', 1.8], vang: ['Vàng', '#ffb400', 2.1], luc: ['Lục', '#29d45a', 2.2], lam: ['Lam', '#2f7bff', 3], trang: ['Trắng', '#ffffff', 3.1] };
const vong = R => { const s = R.toExponential(1).split('e'), d = ['#1b1b1b', '#7a4a22', '#c2261a', '#e06a1a', '#e9c81e', '#1f8a43', '#1f5fae', '#7b3fb0', '#8a8f92', '#f4f4f0'], m = s[0].replace('.', ''); return [d[+m[0]], d[+m[1] || 0], +s[1] - 1 >= 0 ? d[+s[1] - 1] : '#c9a14a', '#c9a14a']; };
const L2 = (ten, nhom, mac, tt, dung, o = {}) => ({ ten, nhom, mac, tt, dung, ...o });
const TT = { R: (min, max, buoc, k = 'R', ten = 'Điện trở R') => ({ k, ten, min, max, buoc, dv: 'Ω' }) };
const LOAI = {
  pin: L2('Pin', 'Nguồn', { E: 1.5, r: .5 }, [{ k: 'E', ten: 'Suất điện động E', min: 1.5, max: 12, buoc: 1.5, dv: 'V' }, { k: 'r', ten: 'Điện trở trong r', min: .1, max: 5, buoc: .1, dv: 'Ω' }], () => { const b = K.battery('−    +'); b.scale.setScalar(.92); b.position.y = .5; return khung(b); }),
  ac: L2('Nguồn xoay chiều', 'Nguồn', { E: 6, f: 1 }, [{ k: 'E', ten: 'Điện áp cực đại', min: 1, max: 12, buoc: 1, dv: 'V' }, { k: 'f', ten: 'Tần số', min: .2, max: 5, buoc: .2, dv: 'Hz' }], () => { const p = K.plate((g, W, H) => { g.fillStyle = '#0f1f29'; g.fillRect(0, 0, W, H); g.strokeStyle = '#35d46a'; g.lineWidth = 9; g.beginPath(); for (let x = 12; x < W - 12; x += 3) g.lineTo(x, H / 2 - Math.sin((x - 12) / (W - 24) * 6.28) * H * .3); g.stroke(); }, .95, .5); p.position.set(0, .62, .39); return khung(K.box(1.2, .8, .72, K.plastic('#dfe7ea'), 0, .6, 0, .1), p); }),
  bong: L2('Bóng đèn', 'Tải', { R: 6, P: 3 }, [TT.R(1, 50, 1), { k: 'P', ten: 'Công suất định mức', min: .5, max: 20, buoc: .5, dv: 'W' }], it => { const g = khung(K.cyl(.26, .36, K.M.brass(), 0, .38, 0)), m = new THREE.MeshStandardMaterial({ color: '#8d8378', emissive: '#ffb13d', emissiveIntensity: 0, roughness: .4 }), dt = K.tube([[-.13, .6, 0], [-.12, .95, 0], [-.05, 1.02, 0], [0, .94, 0], [.05, 1.02, 0], [.12, .95, 0], [.13, .6, 0]], .016, m), b = K.ball(.42, K.glass('#dfe8e6', .05, .5), 0, .98, 0), q = K.ball(.95, new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, .98, 0); q.castShadow = false; g.add(dt, b); if (!it.icon) g.add(q); g.sang = { m, q, dt }; return g; }, { bk: 1.45 }),
  led: L2('LED', 'Tải', { mau: 'do' }, [{ k: 'mau', ten: 'Màu', ds: Object.entries(LED).map(([k, v]) => [k, v[0], v[1]]), dung: 1 }], it => { const c = LED[it.p.mau][1], m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0, transparent: true, opacity: .82, roughness: .15 }), d = K.lathe([[0, .85], [.12, .82], [.2, .72], [.22, .6], [.22, .3], [.27, .3], [.27, .22], [0, .22]], m), q = K.ball(.6, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, .65, 0); q.castShadow = false; const a = K.plate('▶|', .5, .3, { bg: '#f3f6f7' }); a.rotation.x = -Math.PI / 2; a.position.set(-.55, .206, .28); const g = khung(d, a); if (!it.icon) g.add(q); g.sang = { m, q }; return g; }),
  dientro: L2('Điện trở', 'Tải', { R: 10 }, [{ ...TT.R(1, 200, 1), dung: 1 }], it => khung(K.lie(K.cyl(.19, 1.05, K.plastic('#d8c79c', .6), 0, .48, 0)), ...vong(it.p.R).map((c, i) => K.lie(K.cyl(.197, .09, K.plastic(c), -.34 + i * .2 + (i > 2 ? .08 : 0), .48, 0))), K.lie(K.cyl(.03, 2, K.M.steel(), 0, .48, 0)))),
  bientro: L2('Biến trở', 'Tải', { R: 20 }, [TT.R(0, 100, 1)], it => { const c = K.coil(.22, 1.2, 22, .026); c.position.y = .52; const ch = K.box(.2, .3, .3, K.plastic('#cf3c10'), 0, .86, 0, .05), g = khung(c, K.lie(K.cyl(.19, 1.25, K.plastic('#e8e2d2'), 0, .52, 0)), K.lie(K.cyl(.035, 1.4, K.M.steel(), 0, .86, 0)), ch); g.ch = ch; return g; }),
  congtac: L2('Công tắc', 'Điều khiển', { dong: false }, [{ k: 'dong', ten: 'Đóng mạch', bat: 1 }], () => { const p = new THREE.Group(); p.add(K.box(1.25, .09, .2, K.M.copper(), .62, 0, 0, .03), K.cyl(.11, .26, K.plastic('#cf3c10'), 1.12, .14, 0)); p.position.set(-.62, .5, 0); const g = khung(K.box(.2, .3, .28, K.M.brass(), -.62, .35, 0), K.box(.2, .26, .28, K.M.brass(), .62, .33, 0), p); g.can = p; return g; }),
  cauchi: L2('Cầu chì', 'Điều khiển', { Im: 2 }, [{ k: 'Im', ten: 'Dòng định mức', min: .5, max: 10, buoc: .5, dv: 'A' }], () => { const d = K.lie(K.cyl(.02, .9, K.M.steel(), 0, .5, 0)), g = khung(d, K.lie(K.cyl(.17, .8, K.glass(), 0, .5, 0)), K.lie(K.cyl(.19, .22, K.M.steel(), -.42, .5, 0)), K.lie(K.cyl(.19, .22, K.M.steel(), .42, .5, 0))); g.soi = d; return g; }),
  ntc: L2('Nhiệt điện trở', 'Điều khiển', { T: 25 }, [{ k: 'T', ten: 'Nhiệt độ', min: 0, max: 100, buoc: 5, dv: '°C' }], () => khung(K.cyl(.26, .14, K.plastic('#2f6fb0'), 0, .72, 0), K.cyl(.03, .5, K.M.steel(), -.12, .42, 0), K.cyl(.03, .5, K.M.steel(), .12, .42, 0))),
  ldr: L2('Quang điện trở', 'Điều khiển', { A: 50 }, [{ k: 'A', ten: 'Độ sáng', min: 0, max: 100, buoc: 5, dv: '%' }], () => { const p = K.plate((g, W, H) => { g.fillStyle = '#e8c9a0'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a3341a'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 6; i++) { g.lineTo(i % 2 ? 14 : W - 14, 14 + i * (H - 28) / 5); g.lineTo(i % 2 ? W - 14 : 14, 14 + i * (H - 28) / 5); } g.stroke(); }, .42, .42); p.rotation.x = -Math.PI / 2; p.position.y = .665; return khung(K.cyl(.36, .12, K.plastic('#f0e2cc'), 0, .6, 0), p, K.cyl(.05, .4, K.M.steel(), 0, .36, 0)); }),
  ampe: L2('Ampe kế', 'Đo', {}, [], it => { const d = K.digi('AMPE KẾ', ' A', { w: 1.3, h: .95, d: .62, led: '#7df0a0', v: '0,00' }); d.g.children.at(-1).visible = false; d.g.position.y = .18; const g = khung(d.g); g.digi = d; g.userData.thang = d.g; return g; }),
  von: L2('Vôn kế', 'Đo', {}, [], it => { const d = K.digi('VÔN KẾ', ' V', { w: 1.3, h: .95, d: .62, led: '#7dc8ff', v: '0,00' }); d.g.children.at(-1).visible = false; d.g.position.y = .18; const g = khung(d.g); g.digi = d; g.userData.thang = d.g; return g; }),
  tu: L2('Tụ điện', 'Nâng cao', { C: .1 }, [{ k: 'C', ten: 'Điện dung', min: .01, max: 1, buoc: .01, dv: 'F' }], () => khung(K.cyl(.34, .8, K.plastic('#22486e', .35), 0, .6, 0), K.cyl(.33, .03, K.M.alu(), 0, 1.01, 0))),
  cam: L2('Cuộn cảm', 'Nâng cao', { L: 1 }, [{ k: 'L', ten: 'Độ tự cảm', min: .1, max: 10, buoc: .1, dv: 'H' }], () => { const c = K.coil(.3, 1.1, 10, .045); c.position.y = .58; return khung(c, K.lie(K.cyl(.2, 1.3, K.M.iron(), 0, .58, 0))); }),
  mota: L2('Mô-tơ quạt', 'Nâng cao', { R: 8 }, [TT.R(2, 30, 1)], () => { const q = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = K.box(.2, .78, .035, K.plastic('#35b8e0', .3), 0, .46, 0, .015), p = new THREE.Group(); b.rotation.y = .5; p.add(b); p.rotation.z = i * 2.094; q.add(p); } q.add(K.cyl(.1, .16, K.M.steel()).rotateX(Math.PI / 2)); q.position.set(0, 1.05, .42); const g = khung(K.cyl(.28, .6, K.M.steel(), 0, 1.05, 0).rotateX(Math.PI / 2), K.box(.2, .7, .3, K.M.iron(), 0, .55, 0), q); g.quat = q; return g; }, { bk: 1.45 }),
  chuong: L2('Còi', 'Nâng cao', { R: 30 }, [TT.R(10, 100, 5)], () => khung(K.cyl(.4, .4, K.plastic('#1b262c', .4), 0, .42, 0), K.cyl(.09, .03, K.plastic('#000'), 0, .63, 0))),
};
const D = (...v) => v, p = (l, x, z, r = 0, q = {}) => [l, x, z, r, q];
const MAU = [
  { ten: 'Một bóng đèn, một công tắc', mo: 'Đóng công tắc, đọc dòng điện', d: { v: [p('pin', -2.2, 2.4, 0, { E: 6 }), p('congtac', 2.2, 2.4), p('bong', 0, -2), p('ampe', -4, .2, 90)], e: D([0, 1, 1, 0], [1, 1, 2, 1], [2, 0, 3, 0], [3, 1, 0, 0]) } },
  { ten: 'Nối tiếp và song song', mo: 'Tháo một bóng, bóng còn lại có tắt không?', d: { v: [p('pin', -4.6, 1.8, 90, { E: 9 }), p('bong', -1.6, -2.6), p('bong', 1.8, -2.6), p('pin', 6, 1.8, 90, { E: 4.5 }), p('bong', 2.6, .6), p('bong', 2.6, 3)], e: D([0, 0, 1, 0], [1, 1, 2, 0], [2, 1, 0, 1], [3, 0, 4, 1], [3, 0, 5, 1], [3, 1, 4, 0], [3, 1, 5, 0]) } },
  { ten: 'LED và điện trở hạn dòng', mo: 'Bỏ điện trở thì LED cháy', d: { v: [p('pin', 0, 2.6, 0, { E: 6 }), p('dientro', 2.8, -.6, 90, { R: 220 / 2 }), p('led', -.4, -2.4, 180, { mau: 'lam' }), p('congtac', -3.4, .2, 90, { dong: true })], e: D([0, 1, 1, 1], [1, 0, 2, 0], [2, 1, 3, 0], [3, 1, 0, 0]) } },
  { ten: 'Nạp và xả tụ điện', mo: 'Đèn sáng rồi tắt dần, vì sao?', d: { v: [p('pin', -4.4, 1.6, 90, { E: 9 }), p('congtac', -2.4, -2.6, 0, { dong: true }), p('bong', 1.2, -2.6, 0, { R: 10, P: 8 }), p('tu', 3.8, .4, 90, { C: .2 }), p('congtac', 1, 1.4), p('von', 6, .4, 90)], e: D([0, 1, 1, 0], [1, 1, 2, 0], [2, 1, 3, 0], [3, 1, 0, 0], [2, 1, 4, 1], [4, 0, 0, 0], [5, 0, 3, 0], [5, 1, 3, 1]) } },
  { ten: 'Báo nóng bằng nhiệt điện trở', mo: 'Tăng nhiệt độ cho còi kêu to dần', d: { v: [p('pin', 0, 2.6, 0, { E: 9 }), p('ntc', -3, -1, 90, { T: 25 }), p('chuong', 0, -2.8), p('led', 3, -.8, 90, { mau: 'do' })], e: D([0, 0, 1, 1], [1, 0, 2, 0], [2, 1, 3, 0], [3, 1, 0, 1]) } },
  { ten: 'Mạch dao động LC', mo: 'Tụ phóng qua cuộn cảm, dòng điện đổi chiều qua lại', d: { v: [p('pin', -4.6, 0, 90, { E: 9 }), p('congtac', -2.2, -2.6, 0, { dong: true }), p('tu', .6, 0, 90, { C: .05 }), p('congtac', 2.8, -2.6), p('cam', 5, 0, 90, { L: 1 }), p('von', .6, 3)], e: D([0, 1, 1, 0], [1, 1, 2, 0], [2, 1, 0, 0], [2, 0, 3, 0], [3, 1, 4, 0], [4, 1, 2, 1], [5, 0, 2, 0], [5, 1, 2, 1]) } },
  { ten: 'Quạt chạy điện xoay chiều', mo: 'Quạt đảo chiều theo tần số nguồn', d: { v: [p('ac', 0, 2.6, 0, { E: 9, f: .4 }), p('mota', 0, -2.2), p('ampe', -3.4, .2, 90)], e: D([0, 0, 2, 1], [2, 0, 1, 0], [1, 1, 0, 1]) } },
];

function khoi(W) {
  const { L } = W, ban = K.box(18.6, .3, 12, K.M.bo(), 0, -.12, 0, .14); L.add(ban); L.room.board([{ t: 'I = U / R', s: 120 }]);
  let day = [], noi = null, kq = null, dl = [], t = 0, ct = [], am = null, xem = null, tre = 0; const khoiP = new Puff('khoi', 60), tia = new Puff('tia', 60); L.add(khoiP.mesh, tia.mesh);
  const N = 260, hat = new THREE.InstancedMesh(new THREE.SphereGeometry(.062, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe14a', toneMapped: false }), N), m4 = new THREE.Matrix4(); hat.frustumCulled = false; hat.count = 0; L.add(hat);
  const vt = (it, k) => { const v = K.vec(k ? 1 : -1, .47, 0); v.applyAxisAngle(K.vec(0, 1, 0), it.o.rotation.y); return v.add(it.o.position); };
  const duong = (a, b) => { const d = a.distanceTo(b), m = a.clone().lerp(b, .5), n = K.vec(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(Math.min(.35, d * .08)); return new THREE.CatmullRomCurve3([a, a.clone().lerp(m, .22).setY(.72), m.add(n).setY(.3 + Math.min(.5, d * .05)), b.clone().lerp(m, .22).setY(.72), b]); };
  const MAUD = ['#ff5a26', '#00b8f0', '#f2c21a', '#35d46a', '#e8eef0', '#c86bff'];
  const veDay = w => { if (w.o) { L.hits = L.hits.filter(h => h !== w.h); w.o.removeFromParent(); w.o.geometry.dispose(); } w.c = duong(vt(w.a, w.i), vt(w.b, w.j)); w.o = K.mesh(new THREE.TubeGeometry(w.c, 26, .055, 7), w.m ||= K.plastic(MAUD[w.k % 6], .4)); L.add(w.o); w.h = new THREE.Mesh(new THREE.TubeGeometry(w.c, 10, .2, 5), w.o.material); w.h.visible = false; w.h.userData.h = { obj: w.o, uu: -1, tap: () => { W.chon(null); W.sel = null; chonDay(w); } }; w.o.add(w.h); L.hits.push(w.h); w.lut = w.c.getSpacedPoints(24); w.len = w.c.getLength(); };
  let dayChon = null; const chonDay = w => { if (dayChon) dayChon.o.material.emissive?.set(0); dayChon = w; if (w) w.o.material.emissive.set('#5a5a5a'); L.touch(); L.ui(); };
  let kD = 0; const themDay = (a, i, b, j) => { if (a === b || day.some(w => (w.a === a && w.i === i && w.b === b && w.j === j) || (w.a === b && w.i === j && w.b === a && w.j === i))) return; const w = { a, i, b, j, k: kD++, pha: 0 }; day.push(w); veDay(w); };
  const boDay = w => { day = day.filter(q => q !== w); L.hits = L.hits.filter(h => h !== w.h); w.o.removeFromParent(); if (dayChon === w) dayChon = null; };
  const tam = K.mesh(new THREE.CylinderGeometry(.05, .05, 1, 8), new THREE.MeshBasicMaterial({ color: '#35d46a', toneMapped: false })); tam.visible = false; tam.castShadow = false; L.add(tam);
  const gan = (p, tru) => { let r = null, d = .85; for (const it of W.vat) for (const k of [0, 1]) { if (tru && it === tru.it && k === tru.k) continue; const q = vt(it, k), e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; r = { it, k }; } } return r; };
  const gocDau = (it, k) => { const t = it.o.dau[k]; if (t.userData.co) return; t.userData.co = 1; L.on(t, { flat: 1, uu: 2, tap: () => { if (noi && !(noi.it === it && noi.k === k)) { themDay(noi.it, noi.k, it, k); bao(null); W.doi(); } else bao(noi ? null : { it, k }); }, start() { bao({ it, k }); }, drag(p) { const a = vt(it, k), g = gan(p, { it, k }), b = g ? vt(g.it, g.k) : p.clone().setY(.5), d = b.clone().sub(a), n = d.length(); tam.visible = n > .2; tam.position.copy(a).addScaledVector(d, .5); tam.scale.y = n; tam.quaternion.setFromUnitVectors(K.vec(0, 1, 0), d.normalize()); it.keoToi = g; }, end(e, tap) { tam.visible = false; const g = it.keoToi; it.keoToi = null; if (tap) return; if (g) { themDay(it, k, g.it, g.k); snd.click(); W.doi(); } bao(null); } }, .24); };
  const nhay = K.mesh(new THREE.TorusGeometry(.3, .045, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#35d46a', toneMapped: false })); nhay.visible = false; nhay.castShadow = false; L.add(nhay); const bao = n => { noi = n; nhay.visible = !!n; if (n) nhay.position.copy(vt(n.it, n.k)); L.touch(); };
  const nap = () => { // lập danh sách nhánh cho bộ giải
    const nut = new Map(); W.vat.forEach((it, i) => { nut.set(it, i * 2); }); ct = W.vat.map(it => { const a = nut.get(it), b = a + 1, q = it.p, h = it.hong, c0 = it.ct || {}; it.ct = Object.assign(c0, { a, b, ...{ pin: { loai: 'nguon', E: q.E, r: q.r, dao: 1 }, ac: { loai: 'nguon', r: .2, dao: 1 }, bong: { R: h ? 1e8 : q.R }, led: { loai: h ? 'tro' : 'led', R: 1e8, uf: LED[q.mau]?.[2], rd: 6 }, dientro: { R: q.R }, bientro: { R: Math.max(.01, q.R) }, congtac: { R: q.dong ? .002 : 1e9 }, cauchi: { R: h ? 1e9 : .02 }, ntc: { R: 100 * Math.exp(3500 * (1 / (273 + q.T) - 1 / 298)) }, ldr: { R: 2000 / (1 + q.A * q.A * .12) }, ampe: { R: .004 }, von: { R: 1e7 }, tu: { loai: 'tu', C: q.C }, cam: { loai: 'cam', L: q.L }, mota: { R: q.R }, chuong: { R: q.R } }[it.l] }); if (!it.ct.loai || (it.l === 'led' && h)) it.ct.loai = 'tro'; return it.ct; });
    day.forEach(w => { w.ct = { a: nut.get(w.a) + w.i, b: nut.get(w.b) + w.j, loai: 'tro', R: .001 }; ct.push(w.ct); });
  };
  const uI = it => { const k = W.vat.indexOf(it); if (!kq || k < 0 || k >= kq.I.length) return [0, 0]; return [kq.V[k * 2] - kq.V[k * 2 + 1], kq.I[k]]; };
  L.each.push(dt => {
    if (!W.vat.length || !ct.length) return khoiP.tick(dt) | tia.tick(dt);
    const n = W.vat.length * 2, h = dt / 4, dong = ct.some(c => c.loai === 'tu' || c.loai === 'cam') || W.vat.some(i => i.l === 'ac');
    for (let s = 0; s < (dong ? 4 : 1); s++) { t += dong ? h : dt; W.vat.forEach(it => { if (it.l === 'ac') it.ct.E = it.p.E * Math.sin(2 * Math.PI * it.p.f * t); }); // cực dương của pin là đầu bên phải: đảo dấu E
      const cs = ct.map(c => c.dao ? { ...c, E: -c.E } : c); kq = giai(n, cs, h); cs.forEach((c, i) => { ct[i].dan = c.dan; }); ct.forEach((c, i) => { if (c.loai === 'tu') c.u = kq.V[c.a] - kq.V[c.b]; if (c.loai === 'cam') { c.i = kq.I[i]; if (Math.abs(c.i) > .02 && Math.sign(c.i) !== c.dauI) { c.dauI = Math.sign(c.i); c.doi = (c.doi || 0) + 1; } } }); }
    tre += dt; const cap = tre > .1; if (cap) tre = 0;
    W.vat.forEach(it => {
      const [u, i] = uI(it), P = Math.abs(u * i), o = it.o;
      if (it.l === 'bong') { const k = it.hong ? 0 : Math.min(1.6, P / it.p.P); o.sang.m.emissiveIntensity = k * 3; o.sang.q.material.opacity = Math.min(.42, k * .3); it.nong = Math.max(0, (it.nong || 0) + (P > it.p.P * 2 ? dt : -dt)); if (it.nong > .7 && !it.hong) chay(it, 'Bóng đèn cháy: công suất vượt quá hai lần định mức'); }
      if (it.l === 'led') { const k = it.hong ? 0 : Math.min(1, Math.max(0, i) / .02); o.sang.m.emissiveIntensity = k * 1.6; o.sang.q.material.opacity = k * .3; it.nong = Math.max(0, (it.nong || 0) + (i > .12 ? dt : -dt)); if (it.nong > .35 && !it.hong) chay(it, 'LED cháy: dòng điện quá lớn, cần điện trở hạn dòng'); }
      if (it.l === 'cauchi') { it.nong = Math.max(0, (it.nong || 0) + (Math.abs(i) > it.p.Im ? dt * Math.abs(i) / it.p.Im : -dt)); if (it.nong > .4 && !it.hong) { o.soi.visible = false; chay(it, 'Cầu chì đứt, mạch được bảo vệ'); } }
      if (it.l === 'pin') { it.nong = Math.max(0, (it.nong || 0) + (Math.abs(i) > it.p.E / it.p.r * .7 ? dt : -dt * 2)); if (it.nong > .3) { W.loi = 'Đoản mạch: pin nóng lên, tháo dây ngay'; if (Math.random() < .3) khoiP.spawn({ p: [it.x, .8, it.z], v: [0, .9, 0], life: 1.6, size: .6, color: '#8a9296', a: .4, grow: 1.4 }); } }
      if (it.l === 'mota') { it.w = (it.w || 0) + (i * 26 - (it.w || 0)) * Math.min(1, dt * 1.6); o.quat.rotation.z -= it.w * dt; }
      if (it.l === 'chuong' && cap) { am ||= snd.tone('square'); am.set(1450, Math.min(.05, Math.abs(i) * .35)); }
      if (cap && o.digi) o.digi.show(so(it.l === 'ampe' ? i : u, Math.abs(it.l === 'ampe' ? i : u) < 10 ? 2 : 1));
    });
    let k = 0; day.forEach((w, q) => { const i = kq.I[W.vat.length + q], v = Math.sign(i) * Math.min(2.4, Math.abs(i) ** .55 * 1.6); w.I = i; if (Math.abs(i) < 4e-4) return; w.pha = ((w.pha + v * dt / .62) % 1 + 1) % 1; const m = Math.max(1, Math.round(w.len / .62)); for (let s = 0; s < m && k < N; s++) { const u = (s + w.pha) / m * 24, f = Math.floor(u), a = w.lut[Math.min(24, f)], b = w.lut[Math.min(24, f + 1)], e = u - f; hat.setMatrixAt(k++, m4.makeTranslation(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e + .02, a.z + (b.z - a.z) * e)); } }); hat.count = k; hat.instanceMatrix.needsUpdate = true;
    if (cap) { const s = xem && W.vat.includes(xem) ? xem : null; if (s) { const [u, i] = uI(s); dl.push([t, u, i]); if (dl.length > 130) dl.shift(); } L.ui(); }
    khoiP.tick(dt); tia.tick(dt); return k > 0 || dong || khoiP.alive || tia.alive || W.vat.some(i => i.l === 'mota' && Math.abs(i.w) > .01);
  });
  const chay = (it, s) => { it.hong = true; W.loi = s; for (let i = 0; i < 18; i++) tia.spawn({ p: [it.x, .95, it.z], v: [(Math.random() - .5) * 3, Math.random() * 3, (Math.random() - .5) * 3], life: .5, size: .16, color: '#ffc35a', a: 1, g: -6 }); snd.hit(3000, .4, .06); nap(); L.ui(); };
  const xoayLever = () => W.vat.forEach(it => { if (it.l === 'congtac') it.o.can.rotation.z = it.p.dong ? 0 : .6; if (it.l === 'bientro') it.o.ch.position.x = -.5 + it.p.R / 100; if (it.l === 'cauchi') it.o.soi.visible = !it.hong; });
  const gan2 = (a, b) => Math.abs(Math.abs(a) - Math.abs(b)) <= Math.abs(b) * .04, sang = i => { if (i.l !== 'bong' || i.hong) return false; const [u, a] = uI(i); return Math.abs(u * a) > i.p.P * .1; };
  return {
    thu: {
      sang: () => W.vat.some(sang), led: () => W.vat.some(i => i.l === 'led' && !i.hong && uI(i)[1] > .004 && uI(i)[1] < .1),
      ss: () => W.vat.some(p => p.l === 'pin' && W.vat.filter(b => sang(b) && gan2(uI(b)[0], uI(p)[0]) && Math.abs(uI(b)[1]) < Math.abs(uI(p)[1]) * .8).length > 1),
      doR: () => W.vat.some(b => sang(b) && W.vat.some(a => a.l === 'ampe' && gan2(uI(a)[1], uI(b)[1])) && W.vat.some(v => v.l === 'von' && gan2(uI(v)[0], uI(b)[0]))),
      chi: () => W.vat.some(i => i.l === 'cauchi' && i.hong) && W.vat.some(i => i.l === 'bong') && !W.vat.some(i => i.l === 'bong' && i.hong),
      lc: () => !W.vat.some(i => i.l === 'ac') && W.vat.some(i => i.l === 'cam' && (i.ct?.doi || 0) >= 4),
    },
    tenDo: 'Đo',
    doi() { W.vat.forEach(it => { gocDau(it, 0); gocDau(it, 1); }); xoayLever(); W.loi = ''; nap(); L.touch(); }, di(it) { day.forEach(w => { if (w.a === it || w.b === it) veDay(w); }); if (noi?.it === it) bao(noi); },
    thuoc(it) { it.hong = false; it.nong = 0; gocDau(it, 0); gocDau(it, 1); this.di(it); }, cham(it) { if (it.l === 'congtac') { it.p.dong = !it.p.dong; snd.click(); W.doi(); } },
    boVat(it) { day.filter(w => w.a === it || w.b === it).forEach(boDay); if (noi?.it === it) bao(null); }, chon(it) { if (it) { xem = it; dl = []; if (dayChon) chonDay(null); } },
    xuat: () => day.map(w => [W.vat.indexOf(w.a), w.i, W.vat.indexOf(w.b), w.j]), nhap(e, m) { if (Array.isArray(e)) e.slice(0, 160).forEach(q => { const [a, i, b, j] = Array.isArray(q) ? q : []; if (m[a] && m[b]) themDay(m[a], i ? 1 : 0, m[b], j ? 1 : 0); }); },
    off: () => am?.stop(), doc() { const it = W.sel; if (dayChon) return [['Dây dẫn, I', so(Math.abs(dayChon.I || 0), 3) + ' A']]; if (!it) return []; const [u, i] = uI(it); return [['U', so(Math.abs(u), 2) + ' V'], ['I', so(Math.abs(i), 3) + ' A'], ['P', so(Math.abs(u * i), 2) + ' W']]; },
    nut: () => dayChon ? [{ ten: 'Gỡ dây này', ic: 'xoa', lam: () => { boDay(dayChon); W.doi(); } }] : [], canh: it => it.hong || W.loi ? html`<p class="ghichu" style="color:var(--sai)">${W.loi || 'Linh kiện đã hỏng'}</p>${it.hong && html`<button class="nut" onClick=${() => { it.hong = false; it.nong = 0; W.doi(); }}>Thay cái mới</button>`}` : '',
    dk: () => [], get song() { const s = xem && W.vat.includes(xem) ? xem : null; if (!s || dl.length < 2) return null; const im = Math.max(.001, ...dl.map(d => Math.abs(d[2]))), um = Math.max(.01, ...dl.map(d => Math.abs(d[1]))); return { ten: `${LOAI[s.l].ten}: U (xanh, V) và I (cam, × ${so(im / um, im / um < .1 ? 3 : 2)} A)`, c: { xl: 'thời gian (s)', yl: 'U, I', x0: dl[0][0], x1: Math.max(dl[0][0] + 6, dl.at(-1)[0]), y0: Math.min(0, ...dl.map(d => d[1]), ...dl.map(d => d[2] / im * um)) * 1.1, y1: um * 1.15 }, lay: () => [{ pts: dl.map(d => [d[0], d[1]]), line: 1, color: '#0077ad' }, { pts: dl.map(d => [d[0], d[2] / im * um]), line: 1, color: '#cf3c10' }] }; },
    bang: () => W.vat.length ? html`<div class="cuon"><table><thead><tr><th>Linh kiện</th><th>U <small>(V)</small></th><th>I <small>(A)</small></th><th>P <small>(W)</small></th></tr></thead><tbody>${W.vat.map(it => { const [u, i] = uI(it); return html`<tr key=${it.id}><td>${LOAI[it.l].ten}</td>${[so(Math.abs(u), 2), so(Math.abs(i), 3), so(Math.abs(u * i), 2)].map(x => html`<td class="so">${x}</td>`)}</tr>`; })}</tbody></table></div>` : html`<p class="trong">Chưa có linh kiện</p>`,
  };
}
const THU = [['sang', 'Làm một bóng đèn sáng'], ['led', 'Cho LED sáng 3 giây mà không cháy', 3], ['ss', 'Mắc hai bóng song song, cả hai cùng sáng'], ['doR', 'Vừa đo I bằng ampe kế vừa đo U bằng vôn kế ở một bóng đang sáng, rồi tính R = U/I'], ['chi', 'Làm đứt cầu chì mà bóng đèn vẫn còn nguyên'], ['lc', 'Tạo dòng điện đổi chiều qua lại mà không dùng nguồn xoay chiều']];
export const MachDien = xuong({ thu: THU, loai: LOAI, mau: MAU, khoi, xoay: true, vung: [8.2, 5], toiDa: 40, nhin: { c: [0, .3, .2], w: 13.4, h: 9.4, az: 0, el: .98 } });
