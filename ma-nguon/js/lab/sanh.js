// Sảnh: vòng bệ tròn mang mô hình thu nhỏ của từng thí nghiệm. Vuốt ngang để xoay vòng, chạm để bay vào.
import * as THREE from 'three';
import { giai, chatDuc, chatKinh, chatGuong, chatBong } from './mo-hinh.js';
import { SANG } from './room.js';
import { snd } from '../sound.js';

const CAO = .3, TOI = new Set(['mach-dien', 'quang-hoc', 'be-song', 'dien-tu-truong', 'quy-dao', 'phan-tu']); // các bàn này mặt bệ tối như bàn thật
const kep = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, C = c => new THREE.Color(c), TAU = Math.PI * 2, em2 = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, em = k => 1 - (1 - k) ** 3;
const nay = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; // bật lên hơi quá rồi về chỗ

export function taoSanh(bao) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .04, 90), nen = C('#dfe7eb'), sang = new THREE.Vector3(-.45, .8, .5);
  scene.background = nen; scene.fog = new THREE.Fog(nen, 10, 30);
  const hemi = new THREE.HemisphereLight('#ffffff', '#cdd8dd', 1.05), key = new THREE.DirectionalLight('#fffaf2', 2.3); key.position.copy(sang).multiplyScalar(20); scene.add(hemi, key);
  const U = { uNen: { value: nen }, uMon: { value: C(SANG.tudo) }, uToi: { value: 0 }, uTam: { value: new THREE.Vector3() }, uR: { value: 5 } };
  // Sàn bóng: vòng tròn đồng tâm và vạch chia như mặt số
  const san = new THREE.Mesh(new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uNen,uMon,uTam;uniform float uToi,uR;varying vec3 vW;
      float vach(float d,float w){return smoothstep(w+fwidth(d)*1.2,w,abs(d));}
      void main(){vec2 p=vW.xz-uTam.xz;float r=length(p),a=atan(p.x,p.y);
      vec3 c=mix(vec3(.93,.955,.965),vec3(.045,.085,.11),uToi);
      float pool=exp(-dot(vW.xz,vW.xz)*.09);c+=mix(vec3(.05),mix(vec3(.03,.05,.065),uMon*.05,.5),uToi)*pool;
      float l=vach(r-uR,.018)*.9+vach(r-uR+1.5,.006)*.45+vach(r-uR-1.5,.006)*.45;float g=fract(a/6.28318*120.+.5)-.5,w=fwidth(a/6.28318*120.);
      l+=(1.-smoothstep(.06,.06+w*1.3,abs(g)))*step(abs(r-uR-1.38),.1)*.45*step(w,.6);
      c=mix(c,mix(uMon*.85,uMon,uToi),l*mix(.34,.55,uToi));
      float f=smoothstep(uR*.6+1.,uR+7.2,r);gl_FragColor=vec4(mix(c,uNen,f),mix(mix(.84,.80,uToi),1.,f));
      #include <colorspace_fragment>
      }` })); san.renderOrder = -2; scene.add(san);
  // Tường cong ghép tấm, khe đèn dọc
  const tuong = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1, true), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec2 vU;varying float vY;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec3 uNen,uMon;uniform float uToi;varying vec2 vU;varying float vY;
      void main(){float k=vU.x*44.,f=abs(fract(k)-.5),w=fwidth(k);float khe=smoothstep(.462-w,.475+w*.5,f),mep=smoothstep(.42,.462,f)*(1.-khe);
      vec3 tam=mix(vec3(.885,.915,.93),vec3(.05,.09,.115),uToi);tam*=1.-.05*mod(floor(k+.5),2.);tam=mix(tam,tam*.88,mep);
      vec3 den=mix(vec3(1.),uMon*.5+.04,uToi);float cao=smoothstep(.2,1.6,vY)*smoothstep(9.5,6.,vY);
      vec3 c=mix(tam,den,khe*cao);c=mix(uNen,c,smoothstep(-.4,4.6,vY)*mix(.9,.85,uToi));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); tuong.renderOrder = -4; scene.add(tuong);
  // Bệ: thân, mặt, vòng đèn, bóng dưới chân; mỗi thứ một lượt vẽ cho cả vòng
  const NM = 12, inst = (g, m, o = 0) => { const x = new THREE.InstancedMesh(g, m, NM); x.instanceMatrix.setUsage(THREE.DynamicDrawUsage); x.frustumCulled = false; x.renderOrder = o; return x; };
  const thanG = new THREE.LatheGeometry([[.9, CAO], [.955, CAO], [.988, CAO - .014], [1, CAO - .045], [1, .17], [.975, .16], [.975, .125], [1, .115], [1, .05], [.985, .022], [.95, 0]].reverse().map(p => new THREE.Vector2(...p)), 72), thanM = new THREE.MeshStandardMaterial({ color: '#fbfcfd', roughness: .32, metalness: .05, envMapIntensity: 1.1 }), matM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .42 }), vongM = new THREE.MeshBasicMaterial({ color: SANG.tudo, toneMapped: false, fog: false }), vongG = new THREE.CylinderGeometry(.978, .978, .036, 72, 1, true).translate(0, .1425, 0);
  const than = inst(thanG, thanM), mat = inst(new THREE.CircleGeometry(.956, 64).rotateX(-Math.PI / 2).translate(0, CAO + .0004, 0), matM), vong = inst(vongG, vongM); for (let i = 0; i < NM; i++) mat.setColorAt(i, C('#fff'));
  const bongT = (() => { const N = 64, a = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const r = Math.hypot(i - N / 2 + .5, j - N / 2 + .5) / (N / 2); a[(j * N + i) * 4 + 3] = 255 * Math.pow(kep(1 - (r - .62) / .38, 0, 1), 1.8) * (r < .62 ? 1 : .85); } const t = new THREE.DataTexture(a, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
  const chan = inst(new THREE.PlaneGeometry(3.1, 3.1).rotateX(-Math.PI / 2).translate(.04, .003, .03), new THREE.MeshBasicMaterial({ map: bongT, color: '#12222b', transparent: true, opacity: .42, depthWrite: false }), -1);
  const guong = new THREE.Group(); guong.scale.y = -1; scene.add(guong); const thanGM = new THREE.MeshBasicMaterial({ color: '#dbe4e8' }), than2 = inst(thanG, thanGM, -3), vong2 = inst(vongG, vongM, -3); than2.instanceMatrix = vong2.instanceMatrix = than.instanceMatrix; guong.add(than2, vong2);
  scene.add(chan, than, mat, vong);

  const md = chatDuc(), mk = chatKinh(), mg = chatGuong(U), o3 = Array.from({ length: NM }, () => { const g = new THREE.Group(), q = new THREE.Group(), g2 = new THREE.Group(), q2 = new THREE.Group(); g.add(q); g2.add(q2); scene.add(g); guong.add(g2); return { g, q, g2, q2, r: 1, id: null, m: null, k: 0, tre: 0, s: 1 }; });
  const kho = new Map(); // mô hình đã giải mã
  const tai = id => { let x = kho.get(id); if (!x) kho.set(id, x = import(`../mo-hinh/${id}.js`).then(m => giai(m.default)).catch(() => { kho.delete(id); return null; })); return x; };
  let ds = [], N = 12, vi = 0, dich = 0, vt = 0, mon = 'tudo', W = 1, H = 1, le = { tren: 0, duoi: 0, trai: 0, phai: 0 }, toi = 0, t = 0, ranh = 0, bay = null, mo = 0, nang = 0, nangD = 0, lac = 0, monM = C(SANG.tudo), giu = null, cuVi = 0, rung = 0, vang = 0; // vang: các bệ khác thu lại bao nhiêu khi máy quay bay vào một bệ
  const hep = () => W - le.trai - le.phai < (H - le.tren - le.duoi) * 1.05, kc = () => hep() ? 2.36 : 2.75, Rv = () => kc() / 2 / Math.sin(Math.PI / N);
  const lap = o => { const m = o.m; o.q.clear(); o.q2.clear(); if (!m) return; const w = m.hi[0] - m.lo[0], d = m.hi[2] - m.lo[2], y0 = Math.min(0, m.lo[1]), h = m.hi[1] - y0, yaw = o.yaw = w / d > 2.1 && w / h > 1.6 ? .52 : w / d > 1.5 ? .26 : 0, nuaR = (w * Math.cos(yaw) + d * Math.sin(yaw)) / 2, daD = (w * Math.sin(yaw) + d * Math.cos(yaw)) / 2; o.s = Math.min(1.02 / nuaR, 1.95 / h, 1.12 / Math.hypot(nuaR, daD)); o.y0 = y0; o.r = kep(Math.hypot(nuaR, daD) * o.s * .98, .6, 1); o.giua = m.giua;
    const dat = x => { x.position.set(-m.giua.x, -y0, -m.giua.z); return x; }, a = dat(new THREE.Mesh(m.duc, md)); o.q.add(a); if (m.kinh) { const k = dat(new THREE.Mesh(m.kinh, mk)); k.renderOrder = 5; o.q.add(k); }
    if (m.bong) { const b = new THREE.Mesh(new THREE.PlaneGeometry(m.nua * 2, m.nua * 2).rotateX(-Math.PI / 2), chatBong(m.bong, o.r * .95 / o.s)); b.scale.z = -1; b.position.y = .0016 / o.s; b.renderOrder = 1; o.q.add(b); }
    o.q2.add(dat(new THREE.Mesh(m.duc, mg))); };
  const dat = (j, id) => { const o = o3[j]; if (o.id === id && o.m) return; o.id = id; o.m = null; lap(o); o.k = 0; if (!id) return; tai(id).then(m => { if (o.id !== id || !m) return; o.m = m; lap(o); o.k = 0; o.tre = Math.min(.5, Math.abs(cach(j)) * .07); ranh = 0; bao.ve(); }); };
  const cach = j => { let d = (j - vi) % N; if (d > N / 2) d -= N; if (d < -N / 2) d += N; return d; }; // lệch bao nhiêu chỗ so với chính giữa
  // Thứ tự tải: chỗ chính giữa trước, rồi lan ra hai bên
  let daCo = null; const cho = new Promise(r => { daCo = r; });
  const napVong = () => { const th = ds.map((_, j) => j).sort((a, b) => Math.abs(cach(a)) - Math.abs(cach(b))); let i = 0; const f = () => { if (i >= th.length) return; const j = th[i++]; dat(j, ds[j]); Promise.resolve(kho.get(ds[j])).then(() => { if (i >= Math.min(6, th.length)) daCo(); setTimeout(f, i < 6 ? 0 : 40); }); }; f(); f(); for (let j = ds.length; j < NM; j++) dat(j, null); };

  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), mt = C('#fff');
  const xep = () => { // đặt bệ và mô hình theo góc xoay của vòng
    const R = Rv(), sac = lerp(1, .8, toi); U.uTam.value.set(0, 0, -R); U.uR.value = R; tuong.position.set(0, 4.4, -R); tuong.scale.set(R + 7, 9.4, R + 7); san.position.set(0, 0, -R); san.scale.set(R + 7, 1, R + 7); // sàn dừng đúng chân tường
    for (let j = 0; j < NM; j++) { const o = o3[j], co = j < ds.length, a = cach(j) / N * TAU, x = Math.sin(a) * R, z = Math.cos(a) * R - R, thu = j === chinh() ? 1 : 1 - kep(vang * 1.5 - Math.abs(cach(j)) * .06, 0, 1), k = o.m ? nay(kep(o.k, 0, 1)) * thu : 0, r = co ? Math.max(1e-4, (o.rv = lerp(o.rv ?? 1, o.r, .16)) * thu) : 1e-4;
      o.g.position.set(x, 0, z); o.g.rotation.y = a; o.g2.position.copy(o.g.position); o.g2.rotation.y = a; o.g.visible = co && k > .001; const gan = Math.abs(cach(j)) < 2.3 && z > -R * 1.2; o.g2.visible = o.g.visible && gan;
      const giua = kep(1 - Math.abs(cach(j)), 0, 1), xo = o.yaw + lac * giua; for (const q of [o.q, o.q2]) { q.position.y = CAO; q.rotation.y = xo; q.scale.setScalar(Math.max(1e-4, o.s * k)); }
      M4.compose(P.set(x, 0, z), Q.setFromAxisAngle(Y, a), S.set(r, co ? 1 : 1e-4, r)); than.setMatrixAt(j, M4); mat.setMatrixAt(j, M4); vong.setMatrixAt(j, M4); chan.setMatrixAt(j, M4); const dam = TOI.has(o.id); mat.setColorAt(j, mt.set(dam ? '#14242d' : '#ffffff').multiplyScalar(dam ? 1 : sac)); }
    for (const x of [than, mat, vong, chan]) x.instanceMatrix.needsUpdate = true; mat.instanceColor.needsUpdate = true; };
  // Ống kính: khung vừa bệ chính giữa trong phần không bị chữ và nút che
  const T15 = Math.tan(Math.PI / 12), xaCan = () => { const w = hep() ? 2.36 : 3.5, h = hep() ? 2.75 : 2.6; return Math.max(h / 2 / T15 / Math.max(.2, 1 - (le.tren + le.duoi) / H), w / 2 / T15 / (W / H * Math.max(.2, 1 - (le.trai + le.phai) / W))) * 1.03; };
  const thuong = () => { const m = 1 - em(kep(mo, 0, 1)); return { c: new THREE.Vector3(0, .84 - .1 * m, 0), r: xaCan() * (1 + .55 * m), el: lerp(hep() ? .27 : .22, .5, m) + nang, az: Math.sin(t * .42) * .045 * kep(1 - ranh / 26, 0, 1) - m * .5, Hv: H, ox: (le.phai - le.trai) / 2, oy: (le.duoi - le.tren) / 2 }; };
  const chieuTu = q => { cam.position.setFromSphericalCoords(q.r, Math.PI / 2 - q.el, q.az).add(q.c); cam.lookAt(q.c); cam.aspect = W / q.Hv; cam.setViewOffset(W, q.Hv, q.ox, q.oy, W, H); cam.updateProjectionMatrix(); const xa = thuong().r; scene.fog.near = Math.min(xa, q.r * 3) + 1.4; scene.fog.far = scene.fog.near + 2 * Rv() + 5; };
  // Tư thế máy quay trong bài đổi sang tọa độ sảnh qua đúng phép đặt mô hình lên bệ
  const quaBe = (o, tt) => { o.g.updateMatrixWorld(true); const f = v => o.q.localToWorld(v.clone().sub(new THREE.Vector3(o.giua.x, o.y0, o.giua.z))), c = f(tt.c), p = f(tt.p).sub(c), s = new THREE.Spherical().setFromVector3(p), Hv = Math.max(120, H - tt.le.che); return { c, r: s.radius, el: Math.PI / 2 - s.phi, az: s.theta, Hv, ox: tt.le.lech / 2, oy: (tt.le.duoi - tt.le.tren) / 2 }; };
  const tron = (a, b, k) => { let d = (b.az - a.az) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return { c: a.c.clone().lerp(b.c, k), r: Math.exp(lerp(Math.log(a.r), Math.log(b.r), k)), el: lerp(a.el, b.el, k), az: a.az + d * k, Hv: lerp(a.Hv, b.Hv, k), ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k) }; };
  const chinh = () => ((Math.round(dich) % N) + N) % N;

  const S_ = {
    scene, cam, cho, hetPop() { for (const o of o3) if (o.m) { o.k = 1; o.tre = 0; } xep(); }, get chinh() { return chinh(); }, get dangBay() { return !!bay; }, get ds() { return ds; }, get san() { return !!o3[chinh()]?.m; },
    moi(e) { scene.environment = e; scene.environmentIntensity = .75; }, size(w, h) { W = w; H = h; xep(); if (!bay) chieuTu(thuong()); },
    le(l) { le = { ...le, ...l }; xep(); if (!bay) chieuTu(thuong()); bao.ve(); },
    toi(k) { toi = k; U.uToi.value = k; nen.set('#dfe7eb').lerp(C('#0a1319'), k); hemi.intensity = lerp(1.05, .5, k); key.intensity = lerp(2.3, 1.5, k); key.color.set('#fffaf2').lerp(C('#dbe8ff'), k); scene.environmentIntensity = lerp(.75, .42, k); thanM.color.set('#fbfcfd').lerp(C('#1b2d37'), k); thanGM.color.set('#dbe4e8').lerp(C('#1a2a33'), k); chan.material.opacity = lerp(.42, .7, k); md.userData.U.uSang.value = lerp(1, 1.9, k); xep(); },
    // Đổi sang vòng khác: ds là danh sách mã, i là chỗ đứng chính giữa
    vong(d, m, i, ngay) { ds = d; N = d.length; mon = m; dich = vi = i; vt = 0; if (!ngay) vi = i - 1.4; cuVi = vi; monM.set(SANG[m]); for (const o of o3) o.k = 0; napVong(); ranh = 0; xep(); bao.ve(); },
    toi_(i) { let d = (i - chinh()) % N; if (d > N / 2) d -= N; if (d < -N / 2) d += N; dich = Math.round(dich) + d; ranh = 0; bao.ve(); }, buoc(d) { dich = Math.round(dich) + d; ranh = 0; bao.ve(); }, dung(i) { dich = vi = i; vt = 0; xep(); },
    moDau() { mo = 0; }, moXong() { mo = 1; },
    tai, async doi_(id) { const m = await tai(id), j = ds.indexOf(id), o = o3[j]; if (m && o && !o.m) { o.id = id; o.m = m; lap(o); } if (o) { o.k = 1; o.tre = 0; } return !!m && j >= 0; },
    bayVao(tt, sec = .85) { const o = o3[chinh()]; if (!o.m) return Promise.resolve(false); vi = dich; mo = 1; o.k = 1; xep(); const a = thuong(), b = quaBe(o, tt); return new Promise(res => { bay = { a, b, t: 0, sec, res, e: em2 }; }); },
    bayRa(tt, sec = .85) { const o = o3[chinh()]; if (!o.m) return Promise.resolve(false); vi = dich; mo = 1; lac = 0; o.k = 1; o.rv = o.r; ranh = 0; vang = 1; xep(); const a = quaBe(o, tt), b = thuong(); chieuTu(a); return new Promise(res => { bay = { a, b, t: 0, sec, res, e: em2, ra: 1 }; }); },
    datTai(tt) { const o = o3[chinh()]; if (!o.m) return false; mo = 1; lac = 0; o.k = 1; o.rv = o.r; vi = dich; vang = 1; xep(); chieuTu(quaBe(o, tt)); return true; }, veCho() { vang = 0; xep(); chieuTu(thuong()); },
    step(dt) {
      t += dt; let ch = false; if (monM && U.uMon.value.getHex() !== monM.getHex()) { U.uMon.value.lerp(monM, 1 - Math.exp(-dt * 7)); if (Math.abs(U.uMon.value.r - monM.r) + Math.abs(U.uMon.value.g - monM.g) + Math.abs(U.uMon.value.b - monM.b) < .012) U.uMon.value.copy(monM); vongM.color.copy(U.uMon.value).multiplyScalar(1.15); ch = true; }
      if (bay) { const b = bay; b.t += dt; const k = Math.min(1, b.t / b.sec), e = b.e(k); if (b.ra) b.b = thuong(); vang = b.ra ? 1 - e : e; xep(); const q = tron(b.a, b.b, e); q.r *= 1 - .24 * Math.sin(Math.PI * e); chieuTu(q); if (k >= 1) { bay = null; b.res(true); } return true; }
      if (mo < 1) { mo = Math.min(1, mo + dt / 1.5); ch = true; }
      if (!giu) { const f = (dich - vi) * 95 - vt * 17; vt += f * dt; vi += vt * dt; if (Math.abs(dich - vi) < 4e-4 && Math.abs(vt) < .004) { if (vi !== dich) { vi = dich; vt = 0; ch = true; } } else ch = true; nangD += (0 - nangD) * Math.min(1, dt * 5); }
      if (Math.abs(nang - nangD) > 5e-4) { nang += (nangD - nang) * Math.min(1, dt * 12); ch = true; }
      const g0 = Math.round(cuVi), g1 = Math.round(vi); if (g0 !== g1) { snd.nac?.(); bao.qua(((g1 % N) + N) % N); } cuVi = vi;
      for (const o of o3) if (o.m && o.k < 1) { if (o.tre > 0) o.tre -= dt; else o.k = Math.min(1, o.k + dt / .5); ch = true; } else if (o.id && Math.abs((o.rv ?? 1) - o.r) > .002) ch = true;
      ranh += dt; if (ranh < 26 && !document.hidden) { lac = Math.sin(t * .5) * .2 * kep((26 - ranh) / 6, 0, 1); ch = true; }
      if (ch) { xep(); chieuTu(thuong()); } return ch; },
    xuong(e) { if (bay) return; giu = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), v: 0, tg: performance.now(), v0: Math.round(vi) }; mo = 1; ranh = 0; try { e.target.setPointerCapture(e.pointerId); } catch {} },
    doi(e) { if (!giu) { if (e.pointerType === 'mouse') e.target.style.cursor = 'grab'; return; } const g = giu, now = performance.now(), dx = e.clientX - g.x, dy = e.clientY - g.y, k = 1 / (hep() ? W * .56 : Math.min(420, W * .26)); if (!g.keo && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 6) return; g.keo = true; vi -= dx * k; dich = vi; nangD = kep(nangD + dy * .0022, -.16, .5); const h = Math.max(1, now - g.tg); g.v = lerp(g.v, -dx * k / h * 1000, .5); g.x = e.clientX; g.y = e.clientY; g.tg = now; ranh = 0; xep(); chieuTu(thuong()); bao.ve(); },
    len(e) { const g = giu; giu = null; if (!g) return; if (!g.keo) { if (e.type === 'pointerup') { const j = cham(e); if (j === chinh()) bao.vao(); else if (j != null) S_.toi_(j); } return; } const v = performance.now() - g.tg > 90 ? 0 : g.v; vt = v; dich = Math.round(vi + kep(v * .22, -4, 4)); if (dich === g.v0 && Math.abs(v) > .9) dich += Math.sign(v); bao.ve(); },
    lan(e) { e.preventDefault(); if (bay) return; rung += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(rung) > 60) { S_.buoc(Math.sign(rung)); rung = 0; } },
  };
  const cham = e => { let tot = null, d0 = 1e9; for (let j = 0; j < ds.length; j++) { const c = cach(j); if (Math.abs(c) > N / 4) continue; P.copy(o3[j].g.position); P.y = .7; const xa = P.distanceTo(cam.position); P.project(cam); const x = (P.x + 1) / 2 * W, y = (1 - P.y) / 2 * H, r = H / 2 / T15 / xa * 1.15, d = Math.hypot(e.clientX - x, e.clientY - y); if (d < r && d + Math.abs(c) * 40 < d0) { d0 = d + Math.abs(c) * 40; tot = j; } } return tot; };
  return S_;
}
