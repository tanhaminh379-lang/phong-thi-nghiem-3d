// Thao tác hóa học dùng chung: giá ống nghiệm, nhỏ giọt, tạo kết tủa, sủi bọt, đun nóng.
import * as K from './kit.js';
import { Puff } from './fx.js';
import { snd } from '../sound.js';

const rnd = (a, b) => a + Math.random() * (b - a);
// Giá gỗ cho n ống; trả về { g, x: [tọa độ từng ống], y: cao độ đáy ống }
export function gia(n, step = .85, o = {}) {
  const w = n * step + .5, g = K.group(K.box(w, .12, 1, K.M.wood(), 0, .3, 0, .03), K.box(.12, 1.5, 1, K.M.wood(), -w / 2 + .06, .75, 0, .03), K.box(.12, 1.5, 1, K.M.wood(), w / 2 - .06, .75, 0, .03), K.blob(w * .58, 0, 0, .9)), x = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step), r = o.r || .2;
  const s = new K.THREE.Shape([[-w / 2, -.45], [w / 2, -.45], [w / 2, .45], [-w / 2, .45]].map(p => new K.THREE.Vector2(...p))); for (const a of x) { const h = new K.THREE.Path(); h.absarc(a, 0, r, 0, 6.3, true); s.holes.push(h); }
  const top = K.mesh(new K.THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }).rotateX(-Math.PI / 2), K.M.wood(), 0, 1.25, 0); g.add(top); return { g, x, y: .37 };
}
// Đưa ống nhỏ giọt tới trên miệng đích rồi nhỏ n giọt. at = {x,y,z} điểm nhỏ, y1() mực dừng
export async function nho(L, d, at, n, y1, mau, moi, o = {}) {
  const g = d.g, home = g.position.clone(), r0 = g.rotation.z, to = K.vec(at.x, at.y + .12, at.z);
  await L.tw(.6, k => { g.position.lerpVectors(home, to, k); g.position.y += Math.sin(k * Math.PI) * (o.cao ?? .7); g.rotation.z = r0 * (1 - k); });
  for (let i = 0; i < n; i++) { await K.drip(L, at.x, at.y + .1, at.z, y1(), mau); snd.note(1500 + Math.random() * 300, .05, .015); moi?.(i + 1, n); await L.wait(o.nghi ?? .16); }
  await L.tw(.6, k => { g.position.lerpVectors(to, home, k); g.position.y += Math.sin(k * Math.PI) * (o.cao ?? .7); g.rotation.z = r0 * k; }); g.position.copy(home);
}
// Bọt khí sủi trong bình v (đang đứng thẳng). rate = số bọt mỗi giây; trả về đối tượng chỉnh được
export function sui(L, v, o = {}) {
  const p = new Puff('bot', o.n || 90); L.add(p.mesh); let acc = 0; const s = { rate: 0, y0: .06, r: null, mau: '#ffffff', co: .07, x: 0, z: 0, ...o };
  L.each.push(dt => { acc += dt * s.rate; const c = v.g.position, H = v.liq.level; while (acc > 1) { acc--; if (H < .05) continue; const a = rnd(0, 6.28), r = Math.sqrt(Math.random()) * (s.r ?? v.R(s.y0 + .1) * .8); p.spawn({ p: [c.x + s.x + Math.cos(a) * r, c.y + s.y0, c.z + s.z + Math.sin(a) * r], v: [0, rnd(.7, 1.3) * (s.v || 1), 0], life: 4, size: s.co * rnd(.6, 1.4), color: s.mau, a: .85, top: c.y + H - .01, wob: .12 }); } return p.tick(dt) || s.rate > 0; });
  return s;
}
// Kết tủa: đục dần, hạt rơi, lắng thành lớp ở đáy. cao = bề dày lớp lắng cuối
export async function ketTua(L, v, o) {
  const p = v._tua ||= (() => { const q = new Puff('hat', 110); L.add(q.mesh); L.each.push(dt => q.tick(dt)); return q; })(), c = v.g.position, { mau, cao = .3, dam = .8, sec = 2.4 } = o, s0 = Math.max(0, v.liq.U.uSed.value), t0 = v.liq.U.uTurb.value; let acc = 0;
  v.liq.turb(t0, mau);
  await L.tw(sec, (k, u) => { v.liq.turb(t0 + (dam - t0) * Math.min(1, u * 3) * (u < .45 ? 1 : 1) - (u > .45 ? (dam - (o.con ?? .12)) * (u - .45) / .55 : 0)); v.liq.sed(s0 + (cao - s0) * Math.max(0, (u - .15) / .85), mau); acc += (1 - u) * 3; while (acc > 1) { acc--; const a = rnd(0, 6.28), H = v.liq.level, r = Math.random() * v.R(H * .6) * .75; p.spawn({ p: [c.x + Math.cos(a) * r, c.y + H * rnd(.55, .95), c.z + Math.sin(a) * r], v: [0, -rnd(.35, .9), 0], life: 3, size: rnd(.05, .11), color: mau, a: .95, wob: .15, bot: c.y + Math.max(.05, v.liq.U.uSed.value) }); } }, k => k);
}
// Hơi nước, khói bốc lên từ miệng bình
export function khoi(L, o = {}) {
  const p = new Puff('khoi', o.n || 70); L.add(p.mesh); let acc = 0; const s = { rate: 0, p: [0, 0, 0], r: .2, mau: '#ffffff', a: .3, co: .5, v: .9, ...o };
  L.each.push(dt => { acc += dt * s.rate; while (acc > 1) { acc--; const a = rnd(0, 6.28), r = Math.random() * s.r; p.spawn({ p: [s.p[0] + Math.cos(a) * r, s.p[1], s.p[2] + Math.sin(a) * r], v: [rnd(-.12, .12), rnd(.7, 1.3) * s.v, rnd(-.1, .1)], life: s.life || 2, size: s.co * rnd(.7, 1.3), color: s.mau, a: s.a, grow: s.grow || 1.6, g: s.g || 0 }); } return p.tick(dt) || s.rate > 0; });
  return s;
}
export const tron = (a, b, k) => new K.THREE.Color(a).lerp(new K.THREE.Color(b), k);
export { rnd };
