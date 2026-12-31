// Máng đệm khí, xe trượt, cổng quang: dùng chung cho bài định luật 2 Newton và va chạm.
import * as K from '../lab/kit.js';
const dun = (pts, len, mat) => { const s = new K.THREE.Shape(pts.map(p => new K.THREE.Vector2(...p))), g = new K.THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-len / 2, 0, 0); return K.mesh(g, mat); };
export function mang(y, len = 13.4) {
  const g = K.group(K.at(dun([[-.42, 0], [.42, 0], [.05, .6], [-.05, .6]], len, K.M.alu()), 0, y, 0), K.box(len + .2, .16, .95, K.M.dark(), 0, y - .08, 0));
  for (const x of [-len * .38, len * .38]) g.add(K.box(.3, y, .3, K.M.iron(), x, y / 2, 0), K.box(.9, .12, 1.7, K.M.iron(), x, .06, 0), K.blob(1, x, 0));
  for (const x of [-len / 2 - .05, len / 2 + .05]) g.add(K.box(.1, .8, .9, K.M.iron(), x, y + .3, 0));
  g.add(K.at(K.ruler(len - .6, 0, Math.round((len - .6) * 10), { w: .3, mm: false }), 0, y - .02, .5));
  return g;
}
export function xe(mau, co = .5) {
  const g = K.group(dun([[-.56, 0], [-.46, 0], [0, .72], [.46, 0], [.56, 0], [.06, .8], [-.06, .8]], 1.25, K.plastic(mau))), f = K.box(co, .55, .03, K.M.dark(), 0, 1.06, 0, 0); g.add(f);
  g.qua = []; for (let i = 0; i < 8; i++) { const w = K.cyl(.13, .09, K.M.brass(), -.36 + (i >> 1) * .24, .34, i % 2 ? .52 : -.52); w.rotation.x = Math.PI / 2; w.visible = false; g.add(w); g.qua.push(w); }
  g.dat = n => g.qua.forEach((w, i) => { w.visible = i < n; }); return g;
}
export function cong(x, y) { const c = K.plastic('#22303a'), g = K.group(K.box(.18, 1.75, .14, c, 0, .75, .78), K.box(.18, 1.75, .14, c, 0, .75, -.78), K.box(.18, .16, 1.7, c, 0, 1.6, 0)); const m = new K.THREE.MeshBasicMaterial({ color: '#ff3b30' }), l = K.ball(.05, m, 0, 1.1, .7); l.castShadow = false; g.add(l); K.at(g, x, y, 0); g.den = v => m.color.set(v ? '#38d06a' : '#ff3b30'); return g; }
