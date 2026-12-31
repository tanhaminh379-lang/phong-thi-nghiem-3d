// Bể sóng: giải phương trình sóng hai chiều trên lưới 240 × 150, tường phản xạ, vùng nước nông làm chậm sóng.
import * as K from '../lab/kit.js';
import { xuong } from './xuong.js';
import { tren } from '../lab/stage.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';
const { THREE } = K, NX = 240, NZ = 150, DX = .055, V = 2.6, X0 = -NX * DX / 2, Z0 = -NZ * DX / 2, Y = .5, rad = Math.PI / 180;
export function buoc(u, up, un, c2, tuong, tat, nx = NX, nz = NZ) { // một bước thời gian; ô cạnh tường coi như phản xạ tự do
  for (let j = 1; j < nz - 1; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) { if (tuong[k]) { un[k] = 0; continue; } const a = u[k]; let l = 0; if (!tuong[k - 1]) l += u[k - 1] - a; if (!tuong[k + 1]) l += u[k + 1] - a; if (!tuong[k - nx]) l += u[k - nx] - a; if (!tuong[k + nx]) l += u[k + nx] - a; un[k] = a + (a - up[k]) * tat[k] + c2[k] * l; }
}
const tw = K.plastic('#eaf2f5', .35), hop = (l, w = .22) => K.box(w, 1.3, l, tw, 0, .6, 0, .05), tF = { k: 'f', ten: 'Tần số', min: .8, max: 4, buoc: .1, dv: 'Hz' }, tA = { k: 'A', ten: 'Biên độ', min: .2, max: 2, buoc: .1, dv: '' }, tP = { k: 'pha', ten: 'Pha ban đầu', min: 0, max: 360, buoc: 15, dv: '°' };
const LOAI = {
  nguon: { ten: 'Nguồn điểm', nhom: 'Nguồn sóng', mac: { f: 2.2, A: 1, pha: 0 }, tt: [tF, tA, tP], xoay: false, bk: .55, dung: () => K.group(K.ball(.2, K.plastic('#ff5a26', .25), 0, .55, 0), K.cyl(.04, .9, K.M.steel(), 0, 1.05, 0)) },
  thanh: { ten: 'Thanh gõ thẳng', nhom: 'Nguồn sóng', mac: { f: 2.2, A: 1, pha: 0, l: 6 }, tt: [tF, tA, tP, { k: 'l', ten: 'Chiều dài', min: 1, max: 8, buoc: .5, dv: 'ô', dung: 1 }], dung: it => K.group(K.box(.16, .3, it.p.l, K.plastic('#ff5a26', .3), 0, .6, 0, .05), ...[-.35, .35].map(k => K.cyl(.04, .8, K.M.steel(), 0, 1.1, k * it.p.l))) },
  tuong: { ten: 'Tường', nhom: 'Vật cản', mac: { l: 3 }, tt: [{ k: 'l', ten: 'Chiều dài', min: .5, max: 8, buoc: .25, so: 2, dv: 'ô', dung: 1 }], dung: it => hop(it.p.l) },
  khe: { ten: 'Tường có khe', nhom: 'Vật cản', mac: { n: 2, w: .5, d: 1.6 }, tt: [{ k: 'n', ten: 'Số khe', min: 1, max: 5, buoc: 1, dv: 'khe', dung: 1 }, { k: 'w', ten: 'Bề rộng khe', min: .2, max: 2.5, buoc: .1, dv: 'ô', dung: 1 }, { k: 'd', ten: 'Khoảng cách hai khe', min: .5, max: 3, buoc: .1, dv: 'ô', dung: 1, khi: p => p.n > 1 }], dung: it => K.group(...LOAI.khe.doan(it.p).map(([a, b]) => { const m = hop(b - a); m.position.z = (a + b) / 2; return m; })), doan: ({ n, w, d }) => { const c = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * d), r = []; let a = -4.1; for (const x of c) { if (x - w / 2 > a + .02) r.push([a, x - w / 2]); a = Math.max(a, x + w / 2); } if (a < 4.1) r.push([a, 4.1]); return r; }, bk: 2.2 },
  tru: { ten: 'Cột tròn', nhom: 'Vật cản', mac: { R: .7 }, tt: [{ k: 'R', ten: 'Bán kính', min: .2, max: 2, buoc: .1, dv: 'ô', dung: 1 }], xoay: false, dung: it => K.cyl(it.p.R, 1.3, tw, 0, .6, 0, it.p.R, 48) },
  nong: { ten: 'Vùng nước nông', nhom: 'Độ sâu', mac: { w: 4, h: 4, n: 1.6 }, tt: [{ k: 'w', ten: 'Bề rộng', min: 1, max: 9, buoc: .5, dv: 'ô', dung: 1 }, { k: 'h', ten: 'Chiều dài', min: 1, max: 9, buoc: .5, dv: 'ô', dung: 1 }, { k: 'n', ten: 'Sóng chậm đi', min: 1.1, max: 2.5, buoc: .1, dv: 'lần' }], dung: it => K.box(it.p.w, .1, it.p.h, new THREE.MeshStandardMaterial({ color: '#35d46a', transparent: true, opacity: .2, roughness: .4, depthWrite: false }), 0, .82, 0, 0), bk: 1.4 },
  thk: { ten: 'Thấu kính nước', nhom: 'Độ sâu', mac: { R: 1.6, n: 1.6 }, tt: [{ k: 'R', ten: 'Bán kính', min: .8, max: 3, buoc: .1, dv: 'ô', dung: 1 }, { k: 'n', ten: 'Sóng chậm đi', min: 1.1, max: 2.5, buoc: .1, dv: 'lần' }], xoay: false, dung: it => K.cyl(it.p.R, .1, new THREE.MeshStandardMaterial({ color: '#35d46a', transparent: true, opacity: .2, roughness: .4, depthWrite: false }), 0, .82, 0, it.p.R, 56) },
  phao: { ten: 'Phao đo', nhom: 'Đo', mac: {}, tt: [], xoay: false, bk: .5, dung: () => { const p = K.group(K.ball(.17, K.plastic('#f2c21a', .3), 0, 0, 0), K.cyl(.018, .6, K.M.steel(), 0, .35, 0), K.box(.3, .18, .02, K.plastic('#f2c21a', .4), .16, .58, 0, .01)), g = K.group(p); p.position.y = .55; g.phao = p; return g; } },
};
const v = (l, x, z, r = 0, p = {}) => [l, x, z, r, p];
const MAU = [
  { ten: 'Hai khe Young', mo: 'Đổi bề rộng và khoảng cách khe, xem vân dời ra sao', d: { v: [v('thanh', -5, 0, 0, { l: 7, f: 2.6 }), v('khe', -2.4, 0, 0, { n: 2, w: .45, d: 1.8 }), v('phao', 3.4, 0), v('phao', 3.4, 1.2)] } },
  { ten: 'Hai nguồn giao thoa', mo: 'Cho một nguồn lệch pha 180°, cực đại thành cực tiểu', d: { v: [v('nguon', -1.3, -2.6), v('nguon', 1.3, -2.6), v('phao', 0, 1.4)] } },
  { ten: 'Nhiễu xạ qua một khe', mo: 'Khe càng hẹp, sóng càng xòe rộng', d: { v: [v('thanh', -5, 0, 0, { l: 7, f: 2.4 }), v('khe', -2, 0, 0, { n: 1, w: .6 })] } },
  { ten: 'Khúc xạ vào vùng nước nông', mo: 'Sóng chậm lại, bước sóng ngắn đi và đổi hướng', d: { v: [v('thanh', -4.6, -.8, 0, { l: 7, f: 2.2 }), v('nong', 2.2, 0, 28, { w: 6, h: 6, n: 1.8 })] } },
  { ten: 'Thấu kính nước hội tụ sóng', mo: 'Sóng thẳng dồn về một điểm sáng', d: { v: [v('thanh', -5.2, 0, 0, { l: 6, f: 2.8 }), v('thk', -1.4, 0, 0, { R: 2, n: 1.7 }), v('phao', 2.6, 0)] } },
  { ten: 'Lái chùm sóng', mo: 'Năm nguồn lệch pha đều nhau, chùm sóng quay hướng như ăng-ten 5G', d: { v: [0, 1, 2, 3, 4].map(i => v('nguon', -4.6, (i - 2) * .55, 0, { f: 2.4, pha: i * 60 })) } },
  { ten: 'Sóng dội trong góc tường', mo: 'Sóng tới gặp sóng phản xạ', d: { v: [v('nguon', -1, 1.2, 0, { f: 2 }), v('tuong', 3, -.4, 0, { l: 7 }), v('tuong', -.4, -3, 90, { l: 7 })] } },
];
function khoi(W) {
  const { L } = W, n = NX * NZ; let u = new Float32Array(n), up = new Float32Array(n), un = new Float32Array(n); const c2 = new Float32Array(n), tuong = new Uint8Array(n), tat = new Float32Array(n), dt = 1 / 180, k0 = (V * dt / DX) ** 2, st = { cham: false, ngung: false }; let t = 0, ng = [], dl = [], tre = 0;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const e = Math.min(i, j, NX - 1 - i, NZ - 1 - j); tat[j * NX + i] = e < 18 ? .9 + .1 * (e / 18) ** .5 : .9993; }
  const tx = new THREE.DataTexture(u, NX, NZ, THREE.RedFormat, THREE.FloatType); tx.needsUpdate = true; const U = { uH: { value: tx }, uB: { value: 0 } };
  const g = new THREE.PlaneGeometry(NX * DX, NZ * DX, NX - 1, NZ - 1).rotateX(-Math.PI / 2), nuoc = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `uniform highp sampler2D uH;varying vec3 vN,vW;varying float vH;float h(ivec2 p){return clamp(texelFetch(uH,clamp(p,ivec2(0),ivec2(${NX - 1},${NZ - 1})),0).r,-2.5,2.5);}
      void main(){ivec2 p=ivec2(gl_VertexID%${NX},gl_VertexID/${NX});vH=h(p);float a=h(p+ivec2(1,0))-h(p-ivec2(1,0)),b=h(p+ivec2(0,1))-h(p-ivec2(0,1));vN=normalize(vec3(-a*1.5,1.,-b*1.5));vec4 m=modelMatrix*vec4(position+vec3(0.,vH*.2,0.),1.);vW=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
    fragmentShader: `varying vec3 vN,vW;varying float vH;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(vec3(-.5,.7,-.35));vec3 c=mix(vec3(.004,.03,.075),vec3(.02,.30,.52),clamp(.42+vH*.62,0.,1.));c=mix(c,vec3(.25,.85,1.),smoothstep(.45,1.5,vH)*.75);c*=.5+.75*max(dot(n,l),0.);c+=vec3(.7,.93,1.)*pow(max(dot(reflect(-l,n),v),0.),32.)*.85;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); nuoc.position.set(DX / 2, Y, DX / 2); nuoc.frustumCulled = false; L.add(nuoc);
  for (const [w, d, x, z] of [[NX * DX + .4, .16, 0, NZ * DX / 2 + .1], [NX * DX + .4, .16, 0, -NZ * DX / 2 - .1], [.16, NZ * DX + .4, NX * DX / 2 + .1, 0], [.16, NZ * DX + .4, -NX * DX / 2 - .1, 0]]) L.add(K.box(w, .9, d, K.plastic('#1c303b', .3), x, .38, z, .05)); const vs = new THREE.MeshBasicMaterial({ color: '#35d46a', toneMapped: false }); L.add(K.box(NX * DX + .5, .03, .03, vs, 0, .84, NZ * DX / 2 + .19, 0), K.box(20, .2, 13, K.M.bo(), 0, -.16, 0, .1));
  L.hits.push(Object.assign(nuoc, {})); nuoc.userData.h = { uu: -1, tap(e) { const p = tren(e, Y); if (!p) return; giot(p.x, p.z); W.chon(null); } };
  const giot = (x, z, A = 2.4) => { const i0 = Math.round((x - X0) / DX), j0 = Math.round((z - Z0) / DX); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const a = i0 + i, b = j0 + j; if (a < 1 || b < 1 || a > NX - 2 || b > NZ - 2) continue; const q = A * Math.exp(-(i * i + j * j) / 9); u[b * NX + a] -= q; up[b * NX + a] -= q; } snd.note(520, .14, .05); L.touch(); };
  const o = (x, z) => { const i = Math.round((x - X0) / DX), j = Math.round((z - Z0) / DX); return i > 0 && j > 0 && i < NX - 1 && j < NZ - 1 ? j * NX + i : -1; };
  const ve = () => { // đưa vật lên lưới
    tuong.fill(0); c2.fill(k0); ng = []; const q = (it, x, z) => { const a = it.r * rad, c = Math.cos(a), s = Math.sin(a); return [it.x + x * c - z * s, it.z + x * s + z * c]; }, to = (it, w, h, z0, f) => { for (let x = -w / 2; x <= w / 2; x += DX * .6) for (let z = -h / 2; z <= h / 2; z += DX * .6) { const k = o(...q(it, x, z + z0)); if (k >= 0) f(k); } };
    for (const it of W.vat) { const p = it.p, T = k => { tuong[k] = 1; }, C = k => { c2[k] = k0 / p.n ** 2; };
      if (it.l === 'tuong') to(it, .18, p.l, 0, T); if (it.l === 'khe') for (const [a, b] of LOAI.khe.doan(p)) to(it, .18, b - a, (a + b) / 2, T); if (it.l === 'nong') to(it, p.w, p.h, 0, C);
      if (it.l === 'tru' || it.l === 'thk') for (let x = -p.R; x <= p.R; x += DX * .6) for (let z = -p.R; z <= p.R; z += DX * .6) if (x * x + z * z <= p.R * p.R) { const k = o(it.x + x, it.z + z); if (k >= 0) (it.l === 'tru' ? T : C)(k); }
      if (it.l === 'nguon' || it.l === 'thanh') { const s = new Set(); if (it.l === 'nguon') to(it, .16, .16, 0, k => s.add(k)); else to(it, .06, p.l, 0, k => s.add(k)); ng.push({ it, k: [...s], a: it.l === 'nguon' ? .075 : .03 }); } }
    for (let k = 0; k < n; k++) if (tuong[k]) u[k] = up[k] = 0;
  };
  L.each.push(h => {
    if (st.ngung) return false; const m = st.cham ? 1 : 3; for (let s = 0; s < m; s++) { t += dt; for (const q of ng) { const x = q.it.p.A * q.a * Math.min(1, t * 2) * Math.sin(2 * Math.PI * q.it.p.f * t - q.it.p.pha * rad); for (const k of q.k) if (!tuong[k]) u[k] += x; } buoc(u, up, un, c2, tuong, tat); [up, u, un] = [u, un, up]; }
    tx.image.data = u; tx.needsUpdate = true; tre += h; const c = tre > .045; if (c) tre = 0; const ph = [];
    for (const it of W.vat) { if (it.l === 'phao') { const k = o(it.x, it.z), y = k >= 0 ? u[k] : 0; it.bd = Math.max((it.bd || 0) * (1 - Math.min(.5, h * .8)), Math.abs(y)); it.o.phao.position.y = .55 + y * .2; it.o.phao.rotation.z = y * .12; ph.push(y); } if (it.l === 'nguon' || it.l === 'thanh') it.o.position.y = Math.sin(2 * Math.PI * it.p.f * t - it.p.pha * rad) * .06 * it.p.A; }
    if (c && ph.length) { dl.push([t, ...ph]); if (dl.length > 160) dl.shift(); L.ui(); } return true;
  });
  const MAUP = ['#d99a00', '#0077ad', '#cf3c10', '#137a3e'];
  const co = l => W.vat.filter(i => i.l === l), ph = () => co('phao');
  return {
    thu: {
      ct: () => co('nguon').length === 2 && t > 4 && ph().length > 1 && Math.max(...ph().map(p => p.bd || 0)) > .16 && Math.max(...ph().map(p => p.bd || 0)) > 3 * Math.min(...ph().map(p => p.bd || 0)),
      nx: () => t > 3 && co('khe').some(k => k.p.n === 1 && k.p.w <= .8 && k.r % 180 === 0 && ph().some(p => (p.bd || 0) > .05 && Math.abs(p.x - k.x) > 1 && Math.abs(p.z - k.z) > Math.abs(p.x - k.x) * .8)),
      gom: () => t > 5 && co('thk').some(k => ph().some(a => ph().some(b => Math.abs(a.z - k.z) < .8 && Math.abs(b.z - k.z) < .8 && (a.x - k.x) * (b.x - k.x) < 0 && Math.min(Math.abs(a.x - k.x), Math.abs(b.x - k.x)) > k.p.R && (b.bd || 0) > .12 && (b.bd || 0) > 1.4 * (a.bd || 0)))),
      lai: () => { const n = co('nguon').sort((a, b) => a.z - b.z || a.x - b.x); if (n.length < 4 || n.some(i => i.p.f !== n[0].p.f)) return false; const d = n.slice(1).map((q, i) => [q.x - n[i].x, q.z - n[i].z, (((q.p.pha - n[i].p.pha) % 360) + 360) % 360]); return [90, 270].includes(d[0][2]) && d.every(q => Math.abs(q[0] - d[0][0]) < .25 && Math.abs(q[1] - d[0][1]) < .25 && q[2] === d[0][2]); },
    },
    doi() { ve(); dl = []; }, di() { ve(); }, tenDo: 'Đo', truoc() { u.fill(0); up.fill(0); un.fill(0); t = 0; }, doc() { const s = W.sel; return s?.p.f ? [['f', so(s.p.f, 1) + ' Hz'], ['λ = v/f', so(V / s.p.f, 2) + ' ô']] : []; },
    dk: () => [{ loai: 'hang', ds: [{ loai: 'nut', phu: 1, ten: st.ngung ? 'Chạy tiếp' : 'Dừng hình', lam: () => { st.ngung = !st.ngung; L.ui(); } }, { loai: 'nut', phu: 1, ten: 'Làm phẳng mặt nước', lam: () => { u.fill(0); up.fill(0); tx.needsUpdate = true; L.touch(); } }] }, { loai: 'nut', ten: 'Rơi một giọt nước', lam: () => giot((Math.random() - .5) * 7, (Math.random() - .5) * 5) }, { loai: 'bat', ten: 'Quay chậm 3 lần', v: st.cham, dat: x => { st.cham = x; L.ui(); } }],
    get song() { const m = (dl.at(-1)?.length || 1) - 1; if (m < 1) return null; return { ten: m > 1 ? 'Li độ của các phao' : 'Li độ của phao', c: { xl: 't (s)', yl: 'u', x0: dl[0][0], x1: dl[0][0] + 7.2, y0: -1.6, y1: 1.6 }, lay: () => Array.from({ length: Math.min(4, m) }, (_, i) => ({ line: 1, color: MAUP[i], pts: dl.map(d => [d[0], d[i + 1]]) })) }; } };
}
const THU = [['ct', 'Cho hai nguồn cùng rung, đặt một phao ở chỗ sóng mạnh, một phao ở chỗ nước gần như đứng yên', 2], ['nx', 'Cho sóng chui qua một khe hẹp, đặt phao lệch hẳn sang bên mà vẫn bắt được sóng', 1], ['gom', 'Dùng thấu kính nước làm phao phía sau dao động mạnh hơn phao phía trước 1,4 lần', 2], ['lai', 'Lái chùm sóng bằng 4 nguồn cách đều trên một hàng, nguồn sau lệch pha 90° so với nguồn trước']];
export const BeSong = xuong({ thu: THU, loai: LOAI, mau: MAU, khoi, xoay: true, nen: 'toi', sang: .55, vung: [6.2, 3.8], toiDa: 30, nhinCo: true, caoVong: .92, nhin: { c: [0, .3, .2], w: 14.4, h: 9.4, az: 0, el: .86 } });
