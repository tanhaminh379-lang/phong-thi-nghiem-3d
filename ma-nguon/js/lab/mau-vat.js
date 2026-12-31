// Mỗi loại vật liệu mà các bài dùng lấy một mẫu, để biên dịch trước lúc rảnh.
import * as K from './kit.js';
import { liquid, Puff } from './fx.js';
import { tex } from './room.js';
const { THREE } = K;
export function mauVat() {
  const g = new THREE.Group(), b = new THREE.BoxGeometry(.1, .1, .1), S = o => new THREE.MeshStandardMaterial(o), B = o => new THREE.MeshBasicMaterial(o), t = tex(8, 8, () => {}), them = (m, geo = b) => g.add(K.mesh(geo, m));
  for (const m of [S({}), S({ map: t }), S({ transparent: true }), S({ side: THREE.DoubleSide }), K.glass(), K.glass('#cfe3ea', .1, .5), B({}), B({ map: t }), B({ map: t, transparent: true }), B({ toneMapped: false }), B({ map: t, toneMapped: false }), B({ transparent: true, toneMapped: false })]) them(m);
  const i = new THREE.InstancedMesh(b, S({}), 1); i.setColorAt(0, new THREE.Color()); g.add(i, new THREE.InstancedMesh(b, B({ toneMapped: false }), 1)); const l = liquid([[0, 0], [.1, 0], [.1, .1]]); l.level = .05; g.add(l.g); for (const k of ['khoi', 'bot', 'hat', 'tia']) g.add(new Puff(k, 1).mesh); g.add(K.flame().mesh);
  g.position.y = -3; return g;
}
