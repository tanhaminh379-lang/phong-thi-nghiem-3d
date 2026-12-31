// Sân khấu 3D: một khung vẽ nằm cố định sau giao diện suốt buổi, một renderer, hai cảnh thay nhau hiện: sảnh và phòng thí nghiệm. Mỗi thí nghiệm là một Lab cắm vào phòng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildRoom, envMap, Vai } from './room.js';
import { store, save } from '../store.js';

export const MANUAL = /[?&]tay\b/.test(location.search); // kiểm thử: ?tay không tự chạy vòng lặp, ?song chạy như thật
const FOV = 30;
let R, env, scene, cam, ctl, room, khung, lab, last = 0, dirty = true, bong = true, sanh = null, hien_ = 'sanh', toi = 0, chuy = null, nhip = 1;
let W = 1, H = 1, Hv = 1, view = null, base = 10, pr = 1, dot = null;
let le_ = { che: 0, lech: 0, tren: 0, duoi: 0, dau: 0 }, leA = null; // che: phần dưới màn hình bị bảng che; lech: bề rộng bảng bên phải; tren, duoi: chỗ của thanh tiêu đề, của ô số đo; dau: mép dưới thanh tiêu đề
Vai.bao = () => { dirty = true; };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), V = new THREE.Vector3();
export const smooth = k => k * k * (3 - 2 * k), linear = k => k, fall = k => k * k;

export function ready() {
  if (R) return true;
  try { R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return false; }
  R.setPixelRatio(pr = Math.min(devicePixelRatio || 1, 2, (store.net || 2) + .25));
  R.toneMapping = THREE.NeutralToneMapping;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; // chỉ vẽ lại bóng khi vật dời chỗ, xoay góc nhìn thì không
  env = envMap(R);
  const el = R.domElement;
  el.addEventListener('pointerdown', down); // phải đăng ký trước OrbitControls để giành quyền kéo vật
  el.addEventListener('pointermove', move);
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, up);
  el.addEventListener('wheel', e => { if (hien_ === 'sanh') sanh?.lan?.(e); }, { passive: false });
  el.addEventListener('webglcontextrestored', () => { env = envMap(R); if (scene) scene.environment = env; sanh?.moi(env); dirty = bong = true; }); // để nền lâu, điện thoại thu hồi bộ nhớ đồ họa; ánh sáng môi trường phải dựng lại
  if (MANUAL || /[?&]song\b/.test(location.search)) window.__lab = { step, render: () => { bong = true; render(); }, pause, get R() { return R; }, get cam() { return hien_ === 'sanh' ? sanh?.cam : cam; }, get lab() { return hien_ === 'sanh' ? null : lab; }, get canh() { return hien_; }, get sanh() { return sanh; }, get so() { return { pr, W, H, Hv, ...le_, calls: R.info.render.calls, tam: R.info.render.triangles }; }, run: async s => { for (let i = 0; i < s * 60; i++) { step(1 / 60); if (i % 4 === 0) await null; } await new Promise(r => setTimeout(r)); lab?.onui(); render(); } };
  return true;
}
// Phòng thí nghiệm chỉ dựng khi cần tới lần đầu
function phong() {
  if (room) return; scene = new THREE.Scene(); scene.background = new THREE.Color('#e6ecef'); cam = new THREE.PerspectiveCamera(FOV, 1, .4, 140);
  room = buildRoom(env); scene.add(room.group, room.den); scene.environment = env; room.dim(1); room.toi(toi);
  ctl = new OrbitControls(cam, R.domElement); ctl.enabled = hien_ === 'phong';
  Object.assign(ctl, { enableDamping: true, dampingFactor: .09, minPolarAngle: .25, maxPolarAngle: 1.56, minAzimuthAngle: -1.25, maxAzimuthAngle: 1.25, zoomSpeed: .8, panSpeed: .6 });
  ctl.addEventListener('change', () => { trongGh(); dirty = true; });
}
// Gắn khung vẽ vào trang, gọi một lần khi mở web
export function gan(el) {
  khung = el; el.append(R.domElement); dot = document.createElement('i'); dot.className = 'cham'; dot.hidden = true; el.append(dot);
  new ResizeObserver(size).observe(el); size(); last = performance.now(); if (!MANUAL) requestAnimationFrame(frame);
}
export function datSanh(s) { sanh = s; s.moi(env); s.size(W, H); s.toi(toi); dirty = true; }
export const dangHien = () => hien_;
export function hien(c) { hien_ = c; dot.hidden = true; if (ctl) ctl.enabled = c === 'phong'; dirty = bong = true; }
export const ve = () => { dirty = true; };
export const mayVe = () => R;

export function size() {
  const w = khung?.clientWidth, h = khung?.clientHeight; if (!w || !h) return;
  if (w !== W || h !== H || !R.domElement.width) { W = w; H = h; R.setSize(w, h, false); sanh?.size(w, h); }
  if (cam) ong(); dirty = true; if (!MANUAL) render();
}
// Chỉnh ống kính theo phần khung vẽ không bị giao diện che
function ong() {
  Hv = Math.max(120, H - le_.che); cam.aspect = W / Hv; cam.setViewOffset(W, Hv, le_.lech / 2, (le_.duoi - le_.tren) / 2, W, H); cam.updateProjectionMatrix();
  const old = base; base = dist(view);
  if (view) { V.copy(cam.position).sub(ctl.target).multiplyScalar(base / old); cam.position.copy(ctl.target).add(V); limits(); const e = ctl.enableDamping; ctl.enableDamping = false; ctl.update(); ctl.enableDamping = e; }
}
// Giao diện báo phần bị che; ms > 0 thì trượt dần cùng lúc với bảng
export function le(o, ms = 0) {
  const d = { ...le_, ...o }; if (Object.keys(d).every(k => Math.abs(d[k] - (leA?.den || le_)[k]) < 1)) return;
  if (!ms || MANUAL || !cam || hien_ !== 'phong') { le_ = d; leA = null; if (cam) { ong(); oBang(); } dirty = true; return; }
  leA = { tu: { ...le_ }, den: d, t: 0, s: ms / 1000 };
}
// Đang kéo bảng: vẽ cả phần nằm dưới bảng để không lộ mép
let moHet_ = false; export const moHet = v => { moHet_ = v; dirty = true; };
const em = k => 1 - (1 - k) ** 3;
function leBuoc(dt) { if (!leA) return; leA.t += dt; const k = Math.min(1, leA.t / leA.s), e = em(k); for (const i in le_) le_[i] = leA.tu[i] + (leA.den[i] - leA.tu[i]) * e; if (k >= 1) { le_ = leA.den; leA = null; oBang(); } ong(); dirty = true; }
// Phần màn hình trên tường còn trông thấy ở góc nhìn hiện tại, tính theo tọa độ vẽ 1280 × 512
let oCu = '';
function oBang() {
  if (!view || W < 2) return;
  const p = W - le_.lech - 10, t = le_.dau ? Math.max(8, le_.dau + 8) : 8, u = 10, h = Hv, q = cam.clone(), c = new THREE.Vector3(...view.c);
  q.position.setFromSphericalCoords(base, Math.PI / 2 - view.el, view.az).add(c); q.lookAt(c); q.updateMatrixWorld();
  const [a, b, d, e] = [[u, t], [p, t], [u, h], [p, h]].map(([x, y]) => { ray.setFromCamera(ndc.set(x / W * 2 - 1, 1 - y / H * 2), q); const { origin: o, direction: r } = ray.ray, k = (-6.66 - o.z) / r.z; return [(o.x + r.x * k + 7.3) / 14.6 * 1280, (8.42 - o.y - r.y * k) / 5.84 * 512]; });
  const o = [Math.max(a[0], d[0], 24), Math.min(b[0], e[0], 1256), Math.max(a[1], b[1], 10), Math.min(d[1], e[1], 500), (p - u) / (b[0] - a[0])];
  if (oCu !== (oCu = o.map(Math.round).join() + o[4].toFixed(2))) room.board(null, o);
}
const dist = v => { if (!v) return 10; const t = Math.tan(FOV * Math.PI / 360); return Math.max(v.h / 2 / t / (1 - (le_.tren + le_.duoi) / Hv), v.w / 2 / t / (cam.aspect * (1 - le_.lech / W))) * 1.04; };
function limits() { ctl.minDistance = base * .28; ctl.maxDistance = base * 1.5; }
// view: { c:[x,y,z], w, h, az, el } khung nhìn vừa đủ chứa w × h quanh điểm c
export function look(v, sec = 0) {
  view = { az: .25, el: .2, ...v }; base = dist(view); limits(); if (!leA) oBang();
  const to = new THREE.Spherical(base, Math.PI / 2 - view.el, view.az), c = new THREE.Vector3(...view.c);
  const put = (s, t) => { ctl.target.copy(t); cam.position.setFromSpherical(s).add(t); cam.lookAt(t); dirty = true; };
  chuy?.res(); chuy = null; if (!sec || !lab || hien_ !== 'phong') { put(to, c); ctl.update(); return Promise.resolve(); }
  const from = new THREE.Spherical().setFromVector3(V.copy(cam.position).sub(ctl.target)), c0 = ctl.target.clone(), s = new THREE.Spherical();
  const dth = ((to.theta - from.theta + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return new Promise(res => { chuy = { t: 0, sec, res, fn: k => put(s.set(from.radius + (base - from.radius) * k, from.phi + (to.phi - from.phi) * k, from.theta + dth * k), V.clone().lerpVectors(c0, c, k)) }; });
}
// Vào phòng: máy quay tiến nốt một đoạn ngắn để nối với cú bay từ sảnh
export function tien(k0 = 1.06, sec = .5) { if (!view || MANUAL) return; const c = ctl.target.clone(), d = cam.position.clone().sub(c); chuy?.res(); chuy = { t: 0, sec, res() {}, ease: em, fn: k => { cam.position.copy(c).addScaledVector(d, k0 + (1 - k0) * k); cam.lookAt(c); dirty = true; } }; chuy.fn(0); }
// Tư thế máy quay của bài đang mở, cho sảnh biết phải bay tới đâu
export const tuThe = () => ({ p: cam.position.clone(), c: ctl.target.clone(), le: { ...le_ } });

// Cho xoay trọn vòng (không có tường) và hỏi hướng nhìn hiện tại
export function quay(v) { ctl.minAzimuthAngle = v ? -Infinity : -1.25; ctl.maxAzimuthAngle = v ? Infinity : 1.25; ctl.minPolarAngle = v ? .02 : .25; ctl.maxPolarAngle = v ? 3.12 : 1.56; }
// Điểm p có nằm trong phần nhìn thấy, không bị nút và bảng che
export function thay(p) { V.copy(p).project(cam); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H; return x > 44 && x < W - le_.lech - 84 && y > 100 && y < Hv - 70; }
export const mat = () => cam.position; // chỗ đặt mắt
let gocCu = ''; export const doiGoc = () => { const s = cam.position.toArray().map(x => x.toFixed(2)).join(); if (s === gocCu) return false; gocCu = s; return true; };
export const huong = () => ({ az: ctl.getAzimuthalAngle(), el: Math.PI / 2 - ctl.getPolarAngle() });

// ---- Vòng lặp ----
let dung_ = false, slow = 0, nghi = 16.7, vuaVe = false;
export function pause(v) { dung_ = v; if (!v) last = performance.now(); }
function frame(t) {
  requestAnimationFrame(frame);
  const raw = (t - last) / 1000; last = t; if (dung_) return;
  if (raw > 0) step(Math.min(.05, raw)); // mốc của khung hình có khi sớm hơn đồng hồ một chút: bỏ qua, không cho thời gian chạy lùi hay đứng yên
  if (!dirty) { if (!vuaVe && raw > .004 && raw < .06) nghi += (raw * 1000 - nghi) * .08; vuaVe = false; return; } // nghi: nhịp màn hình khi rảnh (máy bật tiết kiệm pin chỉ chạy 30 hình một giây, không phải vì nặng)
  render();
  // Máy yếu: hạ độ nét dần, sau cùng tắt bóng đổ.
  if (vuaVe) slow = raw * 1000 > Math.max(24, nghi * 1.5) && raw < .2 ? slow + 1 : Math.max(0, slow - 1.5); vuaVe = true;
  if (slow > 24) { slow = 0; if (pr > 1) { R.setPixelRatio(pr = Math.max(1, pr - .25)); store.net = pr; save(); size(); } else if (room) { room.key.castShadow = false; bong = true; } }
}
function step(dt) {
  if (!R) return;
  toiBuoc(dt);
  if (hien_ === 'sanh') { if (sanh?.step(dt)) dirty = true; return; }
  leBuoc(dt); if (chuy) { const c = chuy; c.t += dt; const k = Math.min(1, c.t / c.sec); c.fn((c.ease || smooth)(k)); if (k >= 1) { if (chuy === c) chuy = null; c.res(); } }
  ctl.update();
  if (lab?.tick(dt, nhip)) dirty = bong = true;
}
export function render() {
  dirty = false;
  if (hien_ === 'sanh') { if (sanh) { R.setScissorTest(false); R.render(sanh.scene, sanh.cam); } return; }
  if (!scene) return; const c = Math.min(le_.che, leA?.den.che ?? 1e4); if (c > 24 && !moHet_) { R.setScissorTest(true); R.setScissor(0, c - 2, W, H - c + 2); } else R.setScissorTest(false); // phần nằm dưới bảng thì khỏi vẽ
  if (bong) { R.shadowMap.needsUpdate = true; bong = false; }
  R.render(scene, cam);
  const o = lab?.vat[lab.hint];
  dot.hidden = !o;
  if (o) { o.getWorldPosition(V); V.add(o.userData.tam || V.clone().set(0, 0, 0)).project(cam); dot.style.transform = `translate(${(V.x + 1) / 2 * W}px,${(1 - V.y) / 2 * H}px)`; }
}
// Chụp khung hình đang thấy, đặt chồng lên trên rồi làm mờ dần: hai cảnh nối nhau mà mỗi lúc chỉ phải vẽ một cảnh
export function chup() {
  render(); const s = R.domElement, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); c.className = 'chup'; khung.append(c); c.getBoundingClientRect();
  return ms => { if (!ms || MANUAL) return c.remove(); c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove()); };
}
// Đèn phòng: 0 sáng, 1 tắt; cả hai cảnh đổi dần
let toiDich = 0;
export function denPhong(v, ngay) { toiDich = v; if (ngay || MANUAL) { toi = v; room?.toi(v); sanh?.toi(v); dirty = true; } }
function toiBuoc(dt) { if (toi === toiDich) return; toi = toiDich > toi ? Math.min(toiDich, toi + dt * 2.4) : Math.max(toiDich, toi - dt * 2.4); room?.toi(toi); sanh?.toi(toi); dirty = true; }
// Dừng, chạy chậm, chạy thường
export const datNhip = k => { nhip = k; }, buocNho = () => { lab?.tick(1 / 24, 1); dirty = bong = true; };

// Dựng sẵn phòng và biên dịch các loại vật liệu lúc rảnh để lần đầu vào bài không khựng
export async function hamNong(mau) { // làm từng miếng nhỏ vào lúc rảnh; người dùng mở bài giữa chừng thì thôi, bài tự lo phần còn lại
  const ranh = () => new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 2000 }) : setTimeout(r, 150)); phong(); if (cam) ong(); await ranh(); if (lab) return;
  const g = mau(); scene.add(g); room.group.visible = true; try { await R.compileAsync(scene, cam); } catch {} scene.remove(g); const anh = new Set(); scene.traverse(o => { for (const m of [o.material].flat()) if (m?.map) anh.add(m.map); });
  for (const t of anh) { await ranh(); if (lab) return; R.initTexture(t); }
}
// Vẽ thử một lần cho dữ liệu lên hết bộ nhớ đồ họa trong lúc màn hình còn hiện ảnh chụp của cảnh cũ
export async function veThu() { if (!lab) return; try { await R.compileAsync(scene, cam); } catch {} if (!lab) return; const mo = chup(), h = hien_; hien_ = 'phong'; bong = true; render(); hien_ = h; dot.hidden = true; bong = true; render(); mo(0); }

// Ảnh nhỏ của một vật, dùng làm biểu tượng trong kho đồ
export function icon(obj, S = 168) {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, .1, 60), d = new THREE.DirectionalLight('#fff', 2.4), t = new THREE.WebGLRenderTarget(S, S, { samples: 4 }), px = new Uint8Array(S * S * 4);
  s.environment = env; d.position.set(-3, 6, 5); s.add(obj, d, new THREE.HemisphereLight('#fff', '#cfd8dc', 1.2)); obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj), q = b.getBoundingSphere(new THREE.Sphere()); c.position.set(.5, .5, 1).normalize().multiplyScalar(q.radius / Math.sin(12 * Math.PI / 180) * .92).add(q.center); c.lookAt(q.center); c.updateMatrixWorld();
  const bg = new THREE.Color(); R.getClearColor(bg); const a0 = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(t); R.clear(); R.render(s, c); R.readRenderTargetPixels(t, 0, 0, S, S, px); R.setRenderTarget(null); R.setClearColor(bg, a0); t.dispose();
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), im = g.createImageData(S, S), ga = Array.from({ length: 256 }, (_, i) => { const x = i / 255; return 255 * (x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055); });
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, j = ((S - 1 - y) * S + x) * 4, a = px[j + 3] || 1; for (let k = 0; k < 3; k++) im.data[i + k] = ga[Math.min(255, Math.round(px[j + k] * 255 / a))]; im.data[i + 3] = px[j + 3]; }
  g.putImageData(im, 0, 0); return cv.toDataURL();
}
// Ảnh dụng cụ cho phiếu báo cáo: vẽ lại đúng khổ ảnh, đèn sáng, để không bị cắt mép
export function snapshot(w = 1000, h = 640) {
  const c = document.createElement('canvas'), p0 = cam.position.clone(), l0 = le_, W0 = W, H0 = H, V0 = Hv, t0 = toi; c.width = w; c.height = h;
  le_ = { che: 0, lech: 0, tren: 0, duoi: 0, dau: 0 }; W = w; H = Hv = h; cam.aspect = w / h; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.position.sub(ctl.target).multiplyScalar(dist(view) / base).add(ctl.target); room.toi(0);
  R.setScissorTest(false); R.setPixelRatio(1); R.setSize(w, h, false); R.shadowMap.needsUpdate = true; R.render(scene, cam); c.getContext('2d').drawImage(R.domElement, 0, 0);
  le_ = l0; W = W0; H = H0; Hv = V0; room.toi(t0); R.setPixelRatio(pr); R.setSize(W, H, false); ong(); cam.position.copy(p0); ctl.update(); bong = true; render(); return c;
}

// ---- Chạm và kéo ----
let act = null;
function hit(e, list) {
  const b = R.domElement.getBoundingClientRect();
  ndc.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
  ray.setFromCamera(ndc, cam);
  const uu = i => i.object.userData.h?.uu || 0, i = ray.intersectObjects(list, false).sort((a, b) => uu(b) - uu(a) || a.distance - b.distance)[0];
  return i && i.object;
}
export const pick = (e, list) => hit(e, list);
// Chạm trúng bản sao thứ mấy của một lưới vẽ lặp
export const tro = (e, ...m) => { hit(e, []); return ray.intersectObjects(m, false)[0]?.instanceId; };
// Kéo một ngón để dời ngang trên mặt bàn thay vì xoay; g = [x0, x1, z0, z1] giới hạn tâm nhìn
let gh = null; export function keoPhang(g) { gh = g; ctl.mouseButtons.LEFT = g ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE; ctl.mouseButtons.RIGHT = g ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN; ctl.touches.ONE = g ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE; ctl.touches.TWO = g ? THREE.TOUCH.DOLLY_ROTATE : THREE.TOUCH.DOLLY_PAN; ctl.screenSpacePanning = !g; ctl.panSpeed = g ? 1 : .6; }
function trongGh() { if (!gh || chuy) return; const t = ctl.target, x = Math.min(gh[1], Math.max(gh[0], t.x)), z = Math.min(gh[3], Math.max(gh[2], t.z)); if (x !== t.x || z !== t.z) { cam.position.x += x - t.x; cam.position.z += z - t.z; t.x = x; t.z = z; } }
// Điểm trên mặt phẳng ngang y mà con trỏ đang chỉ
export function tren(e, y = 0) { hit(e, []); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), new THREE.Vector3()); }
const plane = new THREE.Plane(), P = new THREE.Vector3();
const live = () => lab ? lab.hits.filter(p => !p.userData.h.off?.()) : [];
function down(e) {
  if (hien_ === 'sanh') return e.isPrimary && sanh?.xuong(e);
  if (!e.isPrimary || !lab) return;
  if (chuy) { chuy.res(); chuy = null; }
  const p = hit(e, live());
  act = { x: e.clientX, y: e.clientY, t: performance.now(), h: p?.userData.h, drag: false };
  if (act.h?.drag) {
    ctl.enabled = false; act.drag = true; R.domElement.setPointerCapture(e.pointerId);
    p.getWorldPosition(P);
    const n = act.h.flat ? V.set(0, 1, 0) : cam.getWorldDirection(V).setY(0).normalize();
    plane.setFromNormalAndCoplanarPoint(n, P);
    const q = ray.ray.intersectPlane(plane, new THREE.Vector3()) || P.clone();
    act.off = P.clone().sub(q); act.h.start?.(P, e);
  }
}
function move(e) {
  if (hien_ === 'sanh') return sanh?.doi(e);
  if (!lab) return;
  if (act?.drag) {
    hit(e, []); const q = ray.ray.intersectPlane(plane, new THREE.Vector3());
    if (q) { act.h.drag(q.add(act.off), e); dirty = bong = true; }
  } else if (e.pointerType === 'mouse' && !e.buttons) R.domElement.style.cursor = hit(e, live()) ? 'pointer' : 'grab';
}
function up(e) {
  if (hien_ === 'sanh') return sanh?.len(e);
  if (!act) return;
  const a = act; act = null; ctl.enabled = true;
  const tap = Math.hypot(e.clientX - a.x, e.clientY - a.y) < 9 && performance.now() - a.t < 600;
  if (e.type === 'pointerup' && tap && a.h?.tap) a.h.tap(e);
  if (a.drag) a.h.end?.(e, tap);
  dirty = bong = true;
}

// ---- Một buổi thí nghiệm ----
class Lab {
  root = new THREE.Group(); hits = []; jobs = new Set(); each = []; vat = {}; hint = null; speed = 1; t = 0;
  onui = () => {}; #ui = 0; #want = false; room = room; look = look; scene = scene; touch() { dirty = bong = true; }
  add(...o) { this.root.add(...o.map(x => x.isObject3D ? x : x.g)); return o[0]; }
  // Vùng chạm vô hình rộng hơn vật một chút để ngón tay dễ trúng.
  on(obj, h, pad = .16) {
    obj = obj.isObject3D ? obj : obj.g;
    obj.updateWorldMatrix(true, true);
    const b = new THREE.Box3().setFromObject(obj), s = b.getSize(new THREE.Vector3()).addScalar(pad * 2);
    const p = new THREE.Mesh(new THREE.BoxGeometry(...s)); p.visible = false; p.userData.h = h; h.obj = obj;
    const c = obj.worldToLocal(b.getCenter(new THREE.Vector3())); p.position.copy(c);
    p.quaternion.copy(obj.getWorldQuaternion(new THREE.Quaternion()).invert()); p.scale.setScalar(1 / obj.getWorldScale(V).x);
    obj.add(p); this.hits.push(p); return p;
  }
  drop(obj) { this.hits = this.hits.filter(p => p.userData.h.obj !== obj); obj.removeFromParent(); }
  tw(sec, fn, ease = smooth) { return new Promise(res => this.jobs.add({ t: 0, sec, fn, ease, res })); }
  wait(sec) { return this.tw(sec, () => {}); }
  ui() { this.#want = true; }
  tick(dt, nhip = 1) {
    this.#ui += dt; dt *= this.speed * nhip; this.t += dt;
    let ch = false;
    if (dt > 0) {
      ch = this.jobs.size > 0;
      for (const j of [...this.jobs]) { j.t += dt; const k = Math.min(1, j.t / j.sec); j.fn(j.ease(k), k); if (k >= 1) { this.jobs.delete(j); j.res(); this.#want = true; } }
      for (const f of this.each) if (f(dt, this.t)) ch = true;
    }
    if (this.#want && this.#ui > .09) { this.#want = false; this.#ui = 0; this.onui(); }
    return ch;
  }
}
export function load(build, mon = 'li') {
  unload(); phong();
  lab = new Lab(); nhip = 1; quay(false); keoPhang(null); room.group.visible = true; scene.background.set('#e6ecef'); room.dim(1); room.toi(toi); room.tong(mon); room.board([]); if (W > 1) ong();
  scene.add(lab.root);
  lab.api = build(lab) || {};
  dirty = bong = true;
  return lab;
}
export function unload() {
  if (!lab) return;
  lab.api?.off?.(); chuy?.res(); chuy = null;
  scene.remove(lab.root);
  lab.root.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) m?.map?.dispose(); }); // không hủy vật liệu: chương trình đổ bóng giữ lại để bài sau khỏi biên dịch lần nữa
  lab = null; act = null; if (hien_ === 'phong') ctl.enabled = true;
}
