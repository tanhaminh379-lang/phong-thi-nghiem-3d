// Phòng thí nghiệm sáng kiểu tương lai: bàn trắng khắc lưới, tường có khe đèn, màn hình kính, cửa sổ toàn cảnh.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawRich } from '../rich.js';

export const sign = n => `600 ${n}px Saira, "Arial Narrow", sans-serif`;
export const chalk = n => `500 ${n}px Saira, "Segoe UI", sans-serif`; // chữ trên màn hình kính
export const SANG = { li: '#ff5a26', hoa: '#00b8f0', tudo: '#35d46a' }; // ba vạch phổ làm màu nhận diện
export function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
// Mặt có chữ, số vẽ bằng canvas. Sân khấu chỉ vẽ lại khi có thay đổi, nên mỗi lần viết lại lên đây phải báo cho nó.
export class Vai extends THREE.CanvasTexture {
  static bao = () => {};
  constructor(c, a = 8) { super(c); this.colorSpace = THREE.SRGBColorSpace; this.anisotropy = a; }
  set needsUpdate(v) { super.needsUpdate = v; Vai.bao(); }
}
export function tex(w, h, draw, repeat) {
  const t = new Vai(paint(w, h, draw));
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
export function envMap(R) {
  const s = new THREE.Scene();
  const box = (w, h, d, x, y, z, c, k = 1, side = THREE.FrontSide) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side })); m.position.set(x, y, z); s.add(m); };
  box(20, 14, 20, 0, 3, 0, '#e8eef1', .85, THREE.BackSide);
  box(20, .2, 20, 0, -3.9, 0, '#ffffff', .85);
  box(.2, 5.4, 11, -9.7, 3.4, -.5, '#eef8ff', 6);
  for (const x of [-4.2, 0, 4.2]) box(.7, .2, 13, x, 9.7, 0, '#ffffff', 6);
  box(9, 4.4, .2, 0, 3, -9.7, '#0c1c26', .8);
  box(.2, 9, 3.4, 9.7, 1, 4, '#1c2a32', .3); box(.2, 9, .5, 9.7, 1, 0, '#ffffff', 5);
  box(5, 7, .2, 4, 0, 9.7, '#2c3940', .35);
  const p = new THREE.PMREMGenerator(R), t = p.fromScene(s, .012).texture; p.dispose();
  return t;
}

export function buildRoom(env) {
  const group = new THREE.Group(), std = o => new THREE.MeshStandardMaterial(o), sang = [], phat = (c, dem = 1) => { const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); m.userData = { goc: new THREE.Color(c), dem }; sang.push(m); return m; }; // dem: còn sáng bao nhiêu khi tắt đèn phòng
  const add = (geo, mat, x, y, z, sh) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = !sh || sh > 1; m.castShadow = !!sh; group.add(m); return m; };
  // Mặt bàn liền khối, lưới khắc 10 cm, dấu cộng mỗi 50 cm
  const mat = std({ map: tex(1000, 1000, (g, W) => { const u = W / 10; g.fillStyle = '#fbfcfc'; g.fillRect(0, 0, W, W); g.strokeStyle = '#e4eaec'; g.lineWidth = 2; for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(i * u, 0); g.lineTo(i * u, W); g.moveTo(0, i * u); g.lineTo(W, i * u); g.stroke(); } g.strokeStyle = '#a9b8be'; g.lineWidth = 3; for (const x of [0, W / 2, W]) for (const y of [0, W / 2, W]) { g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x + 11, y); g.moveTo(x, y - 11); g.lineTo(x, y + 11); g.stroke(); } }, [4.4, 2]), roughness: .24, envMapIntensity: .6 });
  const than = std({ color: '#f3f6f7', roughness: .4 });
  add(new THREE.PlaneGeometry(44, 20).rotateX(-Math.PI / 2), mat, 0, 0, 3.2);
  add(new RoundedBoxGeometry(44.1, .6, 20.1, 4, .2), than, 0, -.305, 3.2);
  const tu = std({ color: '#dde5e8', roughness: .6 }); add(new THREE.BoxGeometry(42, 8, 18.6), tu, 0, -4.6, 3);
  const vien = phat(SANG.li, 1.35); add(new THREE.BoxGeometry(43.6, .05, .06), vien, 0, -.3, 13.24); add(new THREE.BoxGeometry(44, .045, .07), vien, 0, .03, -6.35);
  // Tường: các tấm trắng, khe đèn ở giữa
  const tam = std({ color: '#eef2f3', roughness: .7, envMapIntensity: .6 }), khe = phat('#f2fbff', .1);
  add(new THREE.PlaneGeometry(64, 26), khe, 0, 12, -7.35);
  for (let x = -29; x <= 29; x += 5.8) if (Math.abs(x + 11.6) > 1) add(new RoundedBoxGeometry(5.62, 24, .4, 3, .12), tam, x, 12, -7.05);
  // Cửa sổ toàn cảnh bên trái
  const troi = phat('#ffffff', .16); troi.map = tex(420, 700, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#a9d8f5'); s.addColorStop(.62, '#e8f6fd'); s.addColorStop(1, '#fdfdf8'); g.fillStyle = s; g.fillRect(0, 0, w, h); const n = (y, c, a) => { g.fillStyle = c; for (let i = 0; i < 15; i++) { const b = 14 + (i * 37 + a) % 26, t = 40 + (i * 71 + a * 3) % 150, x = (i * 53 + a * 5) % w; g.beginPath(); g.roundRect(x, y - t, b, t + 300, [b / 2.4, b / 2.4, 0, 0]); g.fill(); } }; n(h * .8, '#c9dfea', 3); n(h * .86, '#aecbda', 11); g.fillStyle = '#9fc7b4'; g.beginPath(); g.ellipse(w * .3, h * 1.02, w * .7, h * .13, 0, 0, 7); g.ellipse(w * .95, h * 1.04, w * .5, h * .12, 0, 0, 7); g.fill(); });
  add(new THREE.PlaneGeometry(5.6, 10), troi, -11.6, 5.8, -7);
  const khung = std({ color: '#ffffff', roughness: .35 });
  for (const [w, h, x, y] of [[5.8, 14, -11.6, 17.8], [5.8, 1.2, -11.6, .5]]) add(new THREE.BoxGeometry(w, h, .5), tam, x, y, -7.05);
  add(new THREE.BoxGeometry(.06, 10, .12), khung, -11.6, 5.8, -6.85);
  // Màn hình kính
  const bc = paint(1280, 512, () => {}), bg = bc.getContext('2d'), bt = new Vai(bc);
  let shown = [], mau = SANG.li, o = [0, 1280, 0, 512, 1];
  // o: phần màn hình không bị thanh tiêu đề và bảng điều khiển che [trái, phải, trên, dưới, số điểm ảnh thật của một đơn vị]. Chữ nằm ngoài phần đó thì dời và thu vào, chữ nhỏ quá thì phóng lên (l.r: bề rộng tối đa để không khuất sau dụng cụ).
  const board = (lines, khung) => {
    if (lines) shown = lines; if (khung) o = khung;
    const g = bg, W = 1280, H = 512, s0 = g.createLinearGradient(0, 0, W, H); s0.addColorStop(0, '#0e2330'); s0.addColorStop(1, '#081620');
    g.shadowBlur = 0; g.fillStyle = s0; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(160,215,240,.10)'; for (let x = 32; x < W; x += 32) for (let y = 32; y < H; y += 32) g.fillRect(x - 1, y - 1, 2, 2);
    for (const l of shown) if (l.ve) { g.save(); l.ve(g, W, H, chalk, drawRich, o); g.restore(); }
    const chu = shown.filter(l => !l.ve).map(l => { const s = (l.s || 64) * .92, w = drawRich(g, l.t, 0, 0, s, chalk, 'left', false), k = Math.min(1, (l.x ? .56 : .92) * W / w); return { ...l, s: s * k, w: w * k }; });
    if (chu.length) {
      const r = Math.max(...chu.map(l => l.w)), c = chu.reduce((t, l) => t + l.s * 1.34, 0), nho = Math.min(...chu.map(l => l.s)) * o[4], k = Math.min(Math.max(1, 14 / nho), (o[1] - o[0]) / r, (o[3] - o[2]) / c, (chu[0].r || 1e4) / r), kep = (v, a, b) => Math.min(b, Math.max(a, v)), x = kep(W * (chu[0].x || .5), o[0] + r * k / 2, o[1] - r * k / 2); let y = kep(20, o[2], o[3] - c * k);
      if (k * nho > 10) for (const l of chu) { const s = l.s * k; y += s * 1.34; g.fillStyle = l.c ? mau : '#eef9ff'; g.shadowColor = l.c ? mau : '#59c8ff'; g.shadowBlur = 16; drawRich(g, l.t, x, y - s * .3, s, chalk, 'center'); g.shadowBlur = 0; }
    }
    bt.needsUpdate = true;
  };
  board([]); document.fonts?.load(chalk(40), 'Phấ').then(() => board(), () => {});
  const man = phat('#ffffff'); man.map = bt; add(new THREE.PlaneGeometry(14.6, 5.84), man, 0, 5.5, -6.66);
  add(new RoundedBoxGeometry(14.9, 6.14, .16, 3, .07), std({ color: '#cfd9dd', metalness: .6, roughness: .3 }), 0, 5.5, -6.76, 2);
  const kinh = std({ color: '#ffffff', transparent: true, opacity: .06, roughness: .04, envMapIntensity: 2.2, depthWrite: false }); add(new THREE.PlaneGeometry(14.6, 5.84), kinh, 0, 5.5, -6.63);
  add(new THREE.BoxGeometry(14.6, .05, .07), vien, 0, 2.5, -6.62);
  // Kệ kính bên phải
  const kk = std({ color: '#d5e6ea', transparent: true, opacity: .55, roughness: .08, depthWrite: false }), jar = new THREE.LatheGeometry([[0, 0], [.34, 0], [.36, .05], [.36, .95], [.2, 1.12], [.2, 1.3]].map(p => new THREE.Vector2(...p)), 18), cap = new THREE.CylinderGeometry(.23, .23, .22, 16), nap = std({ color: '#22323a', roughness: .5 });
  for (const y of [2.6, 5.1]) { add(new THREE.BoxGeometry(6.8, .12, 1.2), kk, 12.4, y, -6.1); add(new THREE.BoxGeometry(6.8, .03, .05), khe, 12.4, y - .07, -5.52); }
  ['#0f7fd6', '#e8eef0', '#ff7a3d', '#23b6a6', '#e8eef0', '#c93d7c'].forEach((c, i) => { const m = std({ color: c, roughness: .16 }); for (const y of [2.67, 5.17]) { const x = 9.7 + i * 1.02 + (y > 3 ? .3 : 0); add(jar, m, x, y, -6.05, 2); add(cap, nap, x, y + 1.38, -6.05); } });
  // Đèn
  const hemi = new THREE.HemisphereLight('#ffffff', '#d5dee2', 1.1), key = new THREE.DirectionalLight('#fffaf2', 2.25), fire = new THREE.PointLight('#ff9a3c', 0, 12, 1.6);
  key.position.set(-7, 13, 9); key.castShadow = true; const co = Math.min(screen.width, screen.height) < 700 ? 1024 : 2048; key.shadow.mapSize.set(co, co); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 11, bottom: -8, near: 2, far: 34 });
  const den = new THREE.Group(); den.add(hemi, key, fire);
  let level = 1, dem = 0;
  const son = [[mat, '#ffffff', '#54707f'], [than, '#f3f6f7', '#4b6573'], [tam, '#eef2f3', '#3f5764'], [khung, '#ffffff', '#5c7886'], [tu, '#dde5e8', '#2f434e']].map(([m, a, b]) => [m, new THREE.Color(a), new THREE.Color(b)]); // tắt đèn phòng thì bàn và tường sẫm lại, dụng cụ vẫn sáng
  // level: đèn do bài học chỉnh (1 = ban ngày, gần 0 = tắt để thấy lửa, tia sáng); dem: công tắc đèn phòng (1 = tắt)
  const ap = () => {
    const k = level, q = k * (1 - .42 * dem) + (k < .4 ? .1 * dem * k : 0), sc = den.parent; hemi.intensity = 1.1 * q; key.intensity = 2.25 * q; key.color.set('#fffaf2').lerp(new THREE.Color('#cfe2ff'), dem * .8); fire.intensity = 0;
    if (sc) { sc.environmentIntensity = .75 * (.1 + .9 * k) * (1 - .45 * dem); if (group.visible) sc.background.set('#e6ecef').lerp(new THREE.Color('#0a1319'), dem); }
    for (const [m, a, b] of son) m.color.copy(a).lerp(b, dem);
    for (const m of sang) m.color.copy(m.userData.goc).multiplyScalar((m === man || m === vien ? .45 + .55 * k : .1 + .9 * k) * (1 + (m.userData.dem - 1) * dem));
  };
  return {
    group, den, key, fire, board, env, get level() { return level; },
    tong(mon) { mau = SANG[mon] || SANG.li; vien.userData.goc.set(mau); ap(); },
    dim(k) { level = k; ap(); }, toi(k) { dem = k; ap(); },
  };
}
