// Bộ dụng cụ. Đơn vị: 1 = 10 cm. Mọi hàm trả về Group (hoặc đối tượng có .g là Group).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tex, sign, paint, Vai } from './room.js';
import { drawRich } from '../rich.js';
import { liquid, flame } from './fx.js';
export { flame };

export { THREE };
const std = o => new THREE.MeshStandardMaterial(o);
const lazy = f => { let v; return () => v ||= f(); };
export const M = {
  steel: lazy(() => std({ color: '#c3c9cc', metalness: .95, roughness: .28 })),
  alu: lazy(() => std({ color: '#dde1e2', metalness: .85, roughness: .42 })),
  dark: lazy(() => std({ color: '#2b3336', roughness: .55 })),
  iron: lazy(() => std({ color: '#4a5257', metalness: .5, roughness: .5 })),
  copper: lazy(() => std({ color: '#c56b34', metalness: .9, roughness: .34 })),
  brass: lazy(() => std({ color: '#c9a14a', metalness: .9, roughness: .32 })),
  rubber: lazy(() => std({ color: '#3a3431', roughness: .9 })),
  cork: lazy(() => std({ color: '#b98d5e', roughness: .95 })),
  white: lazy(() => std({ color: '#f7f7f3', roughness: .45 })),
  wood: lazy(() => std({ color: '#e3e9eb', roughness: .38 })), // vật liệu composite sáng cho giá, đế
  bo: lazy(() => std({ map: tex(512, 512, (g, W) => { g.fillStyle = '#16262f'; g.fillRect(0, 0, W, W); g.fillStyle = '#3b5561'; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.beginPath(); g.arc(i * 32 + 16, j * 32 + 16, 2.6, 0, 7); g.fill(); } }, [2, 1.2]), roughness: .5 })), // bo mạch tối
};
export const plastic = (c, r = .42) => std({ color: c, roughness: r });
export const metal = (c, r = .35) => std({ color: c, metalness: .9, roughness: r });
export function glass(tint = '#c7dbd7', base = .05, rim = .62) {
  const m = std({ color: tint, roughness: .05, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
    float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*.62,fr*.7);
    gl_FragColor.a=clamp(${base.toFixed(3)}+fr*${rim.toFixed(3)}+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3)),0.,1.);`); };
  m.customProgramCacheKey = () => `glass${base}${rim}`;
  return m;
}
const GL = lazy(() => glass());

export const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !mat.transparent; m.receiveShadow = !mat.transparent; if (mat.transparent) m.renderOrder = 5; return m; };
export const group = (...o) => { const g = new THREE.Group(); g.add(...o.map(x => x.g || x)); return g; };
export const at = (o, x = 0, y = 0, z = 0) => { (o.g || o).position.set(x, y, z); return o; };
export const box = (w, h, d, mat, x, y, z, r = .04) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), mat, x, y, z);
export const cyl = (r, h, mat, x, y, z, r2 = r, seg = 32) => mesh(new THREE.CylinderGeometry(r2, r, h, seg), mat, x, y, z);
export const ball = (r, mat, x, y, z) => mesh(new THREE.SphereGeometry(r, 32, 22), mat, x, y, z);
export const lathe = (pts, mat, seg = 48) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg), mat);
export function tube(pts, r, mat, seg = 40, closed = false) { return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed, 'catmullrom', .5), seg, r, 8, closed), mat); }
export const lie = m => { m.rotation.z = Math.PI / 2; return m; };

// Bóng mờ dưới chân dụng cụ
const blobT = lazy(() => tex(128, 128, g => { const s = g.createRadialGradient(64, 64, 6, 64, 64, 62); s.addColorStop(0, 'rgba(30,40,38,.55)'); s.addColorStop(.55, 'rgba(30,40,38,.2)'); s.addColorStop(1, 'rgba(30,40,38,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); }));
export function blob(r, x = 0, z = 0, r2 = r) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r2 * 2), new THREE.MeshBasicMaterial({ map: blobT(), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); m.renderOrder = 1; return m; }

// Tấm chữ. draw(ctx,w,h) hoặc chuỗi
export function plate(text, w, h, o = {}) {
  const k = o.k || 160, m = std({ map: tex(Math.round(w * k), Math.round(h * k), (g, W, H) => { g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, W, H); if (typeof text === 'function') return text(g, W, H); g.fillStyle = o.c || '#0d1a22'; const s = o.s ? o.s * k : H * .56; let sz = s; const tw = drawRich(g, text, 0, 0, s, sign, 'left', false); if (tw > W * .9) sz = s * W * .9 / tw; drawRich(g, text, W / 2, H / 2 + sz * .35, sz, sign, 'center'); }), roughness: .55 });
  return mesh(new THREE.PlaneGeometry(w, h), m);
}
// Nhãn cong quanh lọ
function wrapLabel(text, r, y, h, o = {}) {
  const arc = o.arc || 2.3, m = std({ map: tex(420, Math.round(420 * h / (r * arc)), (g, W, H) => { g.fillStyle = '#fffef8'; g.fillRect(0, 0, W, H); g.fillStyle = o.c || '#0077ad'; g.fillRect(0, 0, W, H * .16); g.fillRect(0, H * .92, W, H * .08); g.fillStyle = '#0d1a22'; let s = H * .42; const tw = drawRich(g, text, 0, 0, s, sign, 'left', false); if (tw > W * .88) s *= W * .88 / tw; drawRich(g, text, W / 2, H * .54 + s * .35, s, sign, 'center'); }), roughness: .7 });
  const me = mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, -arc / 2, arc), m, 0, y, 0); me.castShadow = false; me.renderOrder = 6; return me;
}

// ---- Bình, cốc, ống nghiệm ----
export class Vessel {
  constructor(prof, o = {}) {
    prof = prof.map(([r, y]) => [r, y || .016]); // nhấc đáy khỏi mặt bàn để không bị nhấp nháy
    this.g = new THREE.Group(); this.prof = prof; this.H = Math.max(...prof.map(p => p[1]));
    this.glass = lathe(o.lip ? [...prof, ...o.lip] : prof, o.mat || GL(), 56); this.g.add(this.glass);
    const k = o.wall ?? .035;
    this.liq = liquid(prof.map(([r, y]) => [Math.max(0, r - (r ? k : 0)), y + (y < .02 ? k * .6 : 0)])); this.g.add(this.liq.g); this.liq.level = 0;
    // bảng thể tích: 1 đơn vị khối = 1000 mL
    this.tab = [[0, 0]]; let v = 0;
    for (let i = 1; i <= 200; i++) { const y = this.H * i / 200; v += Math.PI * this.R(y - this.H / 400) ** 2 * this.H / 200 * 1000; this.tab.push([y, v]); }
    this.max = v;
  }
  R(y) { const p = this.prof; for (let i = 1; i < p.length; i++) if (y <= p[i][1] && p[i][1] > p[i - 1][1]) { const k = (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]); return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k; } return p.at(-1)[0]; }
  // thể tích (mL theo kích thước thật của hình) -> mực nước
  lev(ml) { const t = this.tab; let i = 1; while (i < t.length - 1 && t[i][1] < ml) i++; const [a, va] = t[i - 1], [b, vb] = t[i]; return a + (b - a) * Math.min(1, Math.max(0, (ml - va) / (vb - va || 1))); }
  set ml(v) { this._ml = v; this.liq.level = v > 0 ? this.lev(v) : 0; } get ml() { return this._ml || 0; }
  set fill(k) { this.ml = k * this.max; } get fill() { return this.ml / this.max; }
}
const arcPts = (r, y0, a0, a1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.max(0, Math.cos(a) * r), y0 + Math.sin(a) * r]; });
export function beaker(r = .42, h = 1.05, o = {}) {
  const v = new Vessel([[0, 0], [r - .07, 0], [r - .02, .02], [r, .07], [r, h]], { lip: [[r + .035, h + .03]], ...o });
  if (o.ticks !== 0) { const n = o.ticks || 4, m = new THREE.MeshBasicMaterial({ map: tex(128, 256, (g, W, H) => { g.fillStyle = '#5b7a80'; for (let i = 1; i <= n * 2; i++) { const y = H - H * i / (n * 2 + 1); g.fillRect(18, y, i % 2 ? 26 : 46, 4); } }), transparent: true, depthWrite: false }); const t = mesh(new THREE.CylinderGeometry(r + .003, r + .003, h * .8, 16, 1, true, .15, .75), m, 0, h * .46, 0); t.renderOrder = 6; v.g.add(t); }
  v.g.add(blob(r * 1.7)); return v;
}
export function testTube(r = .15, h = 1.6, o = {}) { return new Vessel([...arcPts(r, r, -Math.PI / 2, 0, 10), [r, h]], { lip: [[r + .025, h + .025]], wall: .018, ...o }); }
export function conical(r = .5, h = 1.35, o = {}) { const n = o.neck || .17, v = new Vessel([[0, 0], [r - .08, 0], [r - .01, .03], [r, .1], [r - .03, .2], [n + .02, h * .74], [n, h * .8], [n, h]], { lip: [[n + .05, h + .03]], ...o }); v.g.add(blob(r * 1.6)); return v; }
export function roundFlask(r = .55, neck = .7, o = {}) { const n = o.n || .16, a = Math.acos(n / r); return new Vessel([...arcPts(r, r, -Math.PI / 2, a, 22), [n, r + Math.sin(a) * r + neck]], { lip: [[n + .05, r + Math.sin(a) * r + neck + .03]], ...o }); }
export function column(r = .2, h = 2.4, o = {}) { const v = new Vessel([[0, .06], [r - .02, .06], [r, .1], [r, h]], { lip: [[r + .04, h + .03]], ...o }); if (o.foot !== 0) v.g.add(cyl(r * 1.9, .07, GL(), 0, .035, 0), blob(r * 2.6)); return v; }

export function bottle(name, o = {}) {
  const r = o.r || .32, h = o.h || .95, brown = o.brown, mat = brown ? glass('#8a5526', .62, .4) : GL();
  const v = new Vessel([[0, 0], [r - .05, 0], [r, .05], [r, h * .68], [r * .52, h * .86], [r * .5, h]], { lip: [[r * .58, h + .02]], mat });
  v.fill = o.fill ?? .62; v.liq.set(o.color || '#dff0f4', o.a ?? .32);
  const cap = o.powder ? cyl(r * .62, .2, M.dark(), 0, h + .1, 0) : group(cyl(r * .56, .16, M.rubber(), 0, h + .08, 0, r * .46), lathe([[0, .52], [.07, .5], [.1, .4], [.09, .26], [.055, .12], [.055, 0]], M.rubber()));
  if (!o.powder) cap.children[1].position.y = h + .14;
  if (o.powder) { v.liq.set(o.color || '#fff', 1); }
  v.cap = cap; v.g.add(cap, wrapLabel(name, r + .006, h * .36, h * .46, { c: o.band }), blob(r * 1.7)); return v;
}
// Ống nhỏ giọt cầm tay, đầu nhọn ở gốc tọa độ
export function dropper(color = '#dff0f4', a = .4) {
  const g = new THREE.Group(), l = liquid([[0, 0], [.022, .02], [.045, .2], [.045, 1]]); l.level = .55; l.set(color, a);
  g.add(lathe([[.012, 0], [.03, .03], [.055, .2], [.055, 1]], GL(), 20), l.g, lathe([[.06, .96], [.075, 1], [.12, 1.12], [.12, 1.36], [.07, 1.48], [0, 1.5]], plastic('#b5442e', .7), 24)); return { g, liq: l };
}

// ---- Giá đỡ, đèn, nhiệt kế ----
export function stand(h = 5, o = {}) { const g = group(box(o.w || 1.5, .14, o.d || 1.05, M.iron(), 0, .07, 0, .05), cyl(.055, h, M.steel(), o.rx ?? 0, h / 2 + .1, o.rz ?? -.3), blob(1.1)); return g; }
export function clamp(len = 1, ring = .18, mat = M.iron()) { const g = group(box(.2, .22, .2, mat), lie(cyl(.035, len, M.steel(), len / 2, 0, 0))); if (ring) { const t = mesh(new THREE.TorusGeometry(ring, .035, 8, 32), mat, len + ring, 0, 0); t.rotation.x = Math.PI / 2; g.add(t); } return g; }
export function spiritLamp() {
  const v = new Vessel([[0, 0], [.3, 0], [.42, .08], [.44, .22], [.3, .42], [.13, .5], [.13, .56]], {}); v.fill = .6; v.liq.set('#e9e3f7', .3);
  const f = flame(.52, 1.15); f.mesh.position.y = .7; f.on = false; v.g.add(cyl(.15, .1, M.brass(), 0, .58, 0), cyl(.045, .14, M.white(), 0, .69, 0), f.mesh, blob(.75)); v.flame = f; return v;
}
export function tripod(h = 1.5, r = .55) { const g = new THREE.Group(), t = mesh(new THREE.TorusGeometry(r, .035, 8, 36), M.iron(), 0, h, 0); t.rotation.x = Math.PI / 2; g.add(t); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = cyl(.03, h * 1.02, M.iron(), Math.cos(a) * r * 1.12, h / 2, Math.sin(a) * r * 1.12); l.rotation.set(Math.sin(a) * -.13, 0, Math.cos(a) * .13); g.add(l); } const net = plate((c, W, H) => { c.fillStyle = '#9aa4a6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6c7678'; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(i * W / 40, 0); c.lineTo(i * W / 40, H); c.moveTo(0, i * H / 40); c.lineTo(W, i * H / 40); c.stroke(); } c.fillStyle = '#eceae2'; c.beginPath(); c.arc(W / 2, H / 2, W * .33, 0, 7); c.fill(); }, r * 2.1, r * 2.1); net.rotation.x = -Math.PI / 2; net.position.y = h + .045; net.material.side = THREE.DoubleSide; g.add(net); return g; }
// Nhiệt kế: set(độ C) trong [lo, hi]
export function thermo(len = 2.4, lo = 0, hi = 100) {
  const g = new THREE.Group(), red = plastic('#d0261c', .3), col = cyl(.022, 1, red); col.geometry.translate(0, .5, 0); const y0 = .16;
  g.add(ball(.065, red, 0, .08, 0), col, cyl(.06, len, GL(), 0, len / 2 + .06, 0, .06, 20)); col.position.y = y0;
  const t = plate((c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(0, 0, W, H); c.fillStyle = '#1b2c30'; c.font = sign(W * .3); for (let i = 0; i <= 20; i++) { const y = H - 6 - (H - 12) * i / 20; c.fillRect(0, y - 1, i % 2 ? W * .26 : W * .42, 2); if (i % 4 === 0) c.fillText(Math.round(lo + (hi - lo) * i / 20), W * .48, y + W * .1); } }, .16, len * .82, { k: 260 }); t.position.set(.03, y0 + len * .46, -.015); t.castShadow = false; g.add(t);
  const o = { g, set(c) { const k = Math.min(1, Math.max(0, (c - lo) / (hi - lo))); col.scale.y = .1 + len * .05 + len * .8 * k; o.t = c; } }; o.set(25); return o;
}

// ---- Máy đo có màn hình ----
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', '−': 'g', E: 'afged', r: 'eg', o: 'gcde', C: 'afed', L: 'fed', ' ': '' };
export function seg7(c, str, right, y, h, on, off) {
  const w = h * .52, t = h * .11; let x = right;
  const bar = (x0, y0, hz, fill) => { c.fillStyle = fill; c.beginPath(); if (hz) { c.moveTo(x0 + t * .6, y0); c.lineTo(x0 + w - t * .6, y0); c.lineTo(x0 + w - t * 1.4, y0 + t); c.lineTo(x0 + t * 1.4, y0 + t); } else { c.moveTo(x0, y0 + t * .5); c.lineTo(x0 + t, y0 + t * 1.2); c.lineTo(x0 + t, y0 + h / 2 - t * 1.1); c.lineTo(x0, y0 + h / 2 - t * .4); } c.closePath(); c.fill(); };
  for (const ch of [...String(str)].reverse()) {
    if (ch === ',' || ch === '.') { c.fillStyle = on; c.fillRect(x - t * .9, y + h - t, t * 1.1, t * 1.1); x -= t * 1.3; continue; }
    if (ch === ':') { c.fillStyle = on; c.fillRect(x - t * 1.4, y + h * .28, t, t); c.fillRect(x - t * 1.4, y + h * .66, t, t); x -= t * 2.2; continue; }
    x -= w; const s = SEG[ch] || ''; const pos = { a: [x, y, 1], g: [x, y + h / 2 - t / 2, 1], d: [x, y + h - t, 1], f: [x, y, 0], b: [x + w - t, y, 0], e: [x, y + h / 2, 0], c: [x + w - t, y + h / 2, 0] };
    for (const k in pos) if (s.includes(k)) bar(...pos[k], on); else if (off) bar(...pos[k], off);
    x -= t * 1.6;
  }
}
export function digi(title, unit, o = {}) {
  const w = o.w || 1.7, h = o.h || 1, d = o.d || .7, g = new THREE.Group(), cv = paint(420, 176, () => {}), c = cv.getContext('2d'), t = new Vai(cv, 4);
  const scr = mesh(new THREE.PlaneGeometry(w * .84, w * .84 * 176 / 420), new THREE.MeshBasicMaterial({ map: t }), 0, h * .57, d / 2 + .012); scr.castShadow = false; let was;
  const cap = plate(title, w * .84, h * .19, { bg: o.body || '#e9ebe6', c: o.ink }); cap.position.set(0, h * .16, d / 2 + .011); cap.castShadow = false;
  g.add(box(w, h, d, plastic(o.body || '#e9ebe6'), 0, h / 2, 0, .06), scr, cap, blob(w * .75, 0, 0, d * 1.1));
  const r = { g, show(v, u = unit) { const s = v + u; if (s === was) return; was = s; c.fillStyle = '#15211f'; c.fillRect(0, 0, 420, 176); seg7(c, v, 318, 34, 108, o.led || '#ff5a3c', 'rgba(255,255,255,.035)'); c.fillStyle = o.led || '#ff5a3c'; drawRich(c, u, 334, 138, 52, sign); t.needsUpdate = true; } };
  r.show(o.v || '0'); return r;
}
export function dial(title, lo, hi, unit, o = {}) {
  const w = o.w || 1.5, h = o.h || 1.5, d = .6, A = 1.0, g = new THREE.Group(), n = o.n || 10;
  const f = plate((c, W, H) => { const cx = W / 2, cy = H * .82, R0 = W * .4; c.strokeStyle = c.fillStyle = '#15272b'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R0, -Math.PI / 2 - A, -Math.PI / 2 + A); c.stroke(); c.font = sign(W * .07); c.textAlign = 'center'; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - A + 2 * A * i / n, L = i % (o.big || 5) ? .05 : .09; c.beginPath(); c.moveTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0); c.lineTo(cx + Math.cos(a) * (R0 + W * L), cy + Math.sin(a) * (R0 + W * L)); c.stroke(); if (i % (o.big || 5) === 0) c.fillText(String(+(lo + (hi - lo) * i / n).toFixed(2)).replace('.', ',').replace('-', '−'), cx + Math.cos(a) * (R0 + W * .145), cy + Math.sin(a) * (R0 + W * .145) + W * .02); } c.textAlign = 'left'; drawRich(c, unit, cx, cy - R0 * .42, W * .17, sign, 'center'); }, w * .9, h * .72, { k: 220 });
  f.position.set(0, h * .58, d / 2 + .011); f.castShadow = false;
  const nd = box(.022, w * .4, .015, plastic('#c2261a'), 0, w * .2, 0, 0), pv = new THREE.Group(); pv.add(nd); pv.position.set(0, h * .58 + h * .72 * (.5 - .82), d / 2 + .04);
  const cap = plate(title, w * .84, h * .13, { bg: o.body || '#2b3336', c: '#fff' }); cap.position.set(0, h * .11, d / 2 + .011); cap.castShadow = false;
  g.add(box(w, h, d, plastic(o.body || '#2b3336'), 0, h / 2, 0, .07), f, pv, cyl(.05, .05, M.dark(), 0, 0, 0), cap, blob(w * .75, 0, 0, .65)); const hub = g.children[3]; hub.rotation.x = Math.PI / 2; hub.position.copy(pv.position);
  const r = { g, v: lo, set(v) { r.v = v; pv.rotation.z = A - 2 * A * Math.min(1.04, Math.max(-.04, (v - lo) / (hi - lo))); } }; r.set(o.v ?? lo); return r;
}
export const jack = (c, x, y, z) => { const j = cyl(.055, .12, plastic(c), x, y, z); j.rotation.x = Math.PI / 2; return j; };
export const wire = (pts, c = '#c2261a', r = .032) => tube(pts, r, plastic(c, .5), Math.max(24, pts.length * 12));
// Dây võng giữa hai điểm, nằm trên mặt bàn
export const lead = (a, b, c, sag = .5) => wire([a, [a[0] + (b[0] - a[0]) * .12, Math.max(.05, Math.min(a[1], b[1]) - sag * .7), a[2] + .35], [(a[0] + b[0]) / 2, .05, (a[2] + b[2]) / 2 + .55], [b[0] - (b[0] - a[0]) * .12, Math.max(.05, Math.min(a[1], b[1]) - sag * .7), b[2] + .35], b], c);

export function gate() { const c = plastic('#22303a'), g = group(box(.2, .7, .16, c, 0, 0, -.42), box(.2, .16, 1, c, 0, -.3, 0), box(.2, .7, .16, c, 0, 0, .42)); const led = ball(.045, new THREE.MeshBasicMaterial({ color: '#ff3b30' }), 0, .28, -.33); led.castShadow = false; g.add(led); g.led = led; return g; }
// Thước: dài len (đơn vị), từ a đến b (cm); vertical: dựng đứng
export function ruler(len, a, b, o = {}) {
  const cm = Math.abs(b - a), w = o.w || .34, m = plate((c, W, H) => { c.fillStyle = o.bg || '#f3d87c'; c.fillRect(0, 0, W, H); c.fillStyle = '#1b2a2d'; const st = W / cm, mm = o.mm ?? (st > 34); for (let i = 0; i <= cm * (mm ? 10 : 1); i++) { const u = mm ? i / 10 : i, x = Math.min(W - 2, u * st); const L = u % 10 === 0 ? .5 : u % 5 === 0 ? .4 : u % 1 === 0 ? .28 : .15; c.fillRect(x, 0, mm ? 1.5 : 2, H * L); if (u % (o.big || 10) === 0) { c.font = sign(H * .4); c.textAlign = u === 0 ? 'left' : u === cm ? 'right' : 'center'; c.fillText(Math.round(a + Math.sign(b - a) * u), x, H * .92); } } }, len, w, { k: Math.min(300, 4000 / len) });
  const g = group(box(len + .06, w, .04, plastic(o.bg || '#f3d87c'), 0, 0, 0, 0)); m.position.z = .022; m.castShadow = false; g.add(m); if (o.vertical) g.rotation.z = Math.PI / 2; return g;
}
export function battery(name = '1,5 V', c = '#c56b34') { const g = group(lie(cyl(.3, 1.15, plastic('#20302f'), -.12, 0, 0)), lie(cyl(.302, .5, plastic(c), .3, 0, 0)), lie(cyl(.1, .1, M.brass(), .6, 0, 0))); const p = plate(name, .5, .22, { bg: '#20302f', c: '#fff' }); p.position.set(-.3, .02, .304); p.castShadow = false; g.add(p); return g; }
export function magnet(len = 1.6, h = .34) { const g = group(box(len / 2, h, h, plastic('#c62f22'), -len / 4, 0, 0, .02), box(len / 2, h, h, plastic('#1f5fae'), len / 4, 0, 0, .02)); for (const [t, x, c] of [['N', -len * .36, '#c62f22'], ['S', len * .36, '#1f5fae']]) { const p = plate(t, h * .8, h * .8, { bg: c, c: '#fff', s: h * .7 }); p.position.set(x, 0, h / 2 + .006); p.castShadow = false; g.add(p); } return g; }
// Cuộn dây nằm ngang theo trục x
export function coil(r = .6, len = 1.2, turns = 14, wr = .03, mat = M.copper()) { const pts = []; for (let i = 0; i <= turns * 20; i++) { const a = i / 20 * Math.PI * 2; pts.push(new THREE.Vector3(-len / 2 + len * i / (turns * 20), Math.cos(a) * r, Math.sin(a) * r)); } return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 20, wr, 6), mat); }
// Lò xo dọc: gốc ở đầu trên, dài ra phía dưới. set(L)
export function spring(turns = 16, r = .16, wr = .02) { const pts = []; for (let i = 0; i <= turns * 16; i++) { const a = i / 16 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, -i / (turns * 16), Math.sin(a) * r)); } const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 16, wr, 6), M.steel()); m.set = L => { m.scale.y = L; }; return m; }
export function arrow(c = '#c2261a', r = .035) { const m = plastic(c, .5), g = new THREE.Group(), s = cyl(r, 1, m), h = mesh(new THREE.ConeGeometry(r * 3, r * 7, 18), m); s.geometry.translate(0, .5, 0); g.add(s, h); for (const x of [s, h]) x.castShadow = false; g.set = (from, to) => { const d = new THREE.Vector3().subVectors(to, from), L = d.length(); g.visible = L > .03; if (!g.visible) return; g.position.copy(from); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); s.scale.y = Math.max(.001, L - r * 5); h.position.y = L - r * 3.5; }; return g; }
export const vec = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- Thao tác thường gặp ----
// Nhỏ một giọt từ (x,y,z) xuống độ cao y1
export async function drip(L, x, y, z, y1, color, r = .045) { const d = ball(r, std({ color, roughness: .1, transparent: true, opacity: .9 }), x, y, z); L.add(d); const t = Math.sqrt(Math.max(.02, y - y1) / 49) * 1.5; await L.tw(t, k => { d.position.y = y + (y1 - y) * k; }, k => k * k); d.removeFromParent(); }
// Dòng chảy thẳng đứng, trả về hàm tắt
export function stream(L, r = .03) { const m = cyl(r, 1, std({ color: '#dff0f4', transparent: true, opacity: .7, roughness: .05 })); m.geometry.translate(0, -.5, 0); m.visible = false; L.add(m); return { m, on(x, y0, z, y1, c, a = .75) { m.visible = true; m.position.set(x, y0, z); m.scale.y = Math.max(.01, y0 - y1); m.material.color.set(c); m.material.opacity = a; }, off() { m.visible = false; } }; }
// Rót: vật chứa (Vessel hoặc bottle) bay tới bên trên miệng đích, nghiêng, rồi trở về. fn(k) chạy trong lúc rót
export async function pour(L, src, dst, fn, o = {}) {
  const g = src.g, tu = g.position.clone(), home = o.nha || tu, nh = o.nhip ?? 1, h = src.H, sideX = Math.sign(home.x - dst.x) || 1, tilt = o.tilt || 1.25, up = o.up || .35, st = L._st ||= stream(L);
  const cap = src.cap; if (cap) cap.visible = false;
  const R0 = src.R(h), tip = vec(dst.x + sideX * .03, dst.y + up, dst.z);
  // vị trí gốc để mép bình rơi đúng vào tip khi nghiêng góc a
  const posAt = a => vec(tip.x + sideX * (Math.sin(a) * h - 0) + sideX * R0 * Math.cos(a), tip.y - Math.cos(a) * h + R0 * Math.sin(a), tip.z);
  const p0 = posAt(.35); await L.tw(.55 * nh, k => { g.position.lerpVectors(tu, p0, k); g.position.y += Math.sin(k * Math.PI) * .5 * nh; g.rotation.z = sideX * .35 * k; });
  await L.tw(.4 * nh, k => { const a = .35 + (tilt - .35) * k; g.position.copy(posAt(a)); g.rotation.z = sideX * a; });
  const m0 = src.ml, use = o.use ?? .12 * src.max;
  await L.tw(o.sec || 1, k => { st.on(tip.x, tip.y, tip.z, o.y1?.() ?? dst.y - .5, o.color || src.liq.color, o.a ?? .8); src.ml = Math.max(0, m0 - use * k); fn?.(k); }, k => k);
  st.off();
  await L.tw(.55 * nh, k => { const a = tilt * (1 - k); g.rotation.z = sideX * a; g.position.lerpVectors(posAt(tilt), home, k); g.position.y += Math.sin(k * Math.PI) * .4; });
  g.position.copy(home); g.rotation.z = 0; if (cap) cap.visible = true; if (o.refill !== false) src.ml = m0;
}
