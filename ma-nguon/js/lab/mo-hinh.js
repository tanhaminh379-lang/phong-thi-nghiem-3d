// Mô hình thu nhỏ đã nén sẵn (tests/nen-mo-hinh.mjs): giải mã thành hai lưới, phần đặc và phần kính, cộng một ô bóng đổ.
import * as THREE from 'three';

function luoi(doc, m, kinh) {
  const n = doc.so(), t = doc.so(), idx = new Uint16Array(t * 3); let dinh = 0;
  for (let i = 0; i < idx.length; i++) { const v = doc.so(); idx[i] = v ? dinh - v : dinh++; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Uint8Array(n * 4), mat = kinh ? null : new Uint8Array(n * 4), oct = [new Float32Array(n), new Float32Array(n)];
  for (let k = 0; k < 3; k++) { let v = 0; for (let i = 0; i < n; i++) { const z = doc.so(); v += z & 1 ? -(z + 1) / 2 : z / 2; pos[i * 3 + k] = m.lo[k] + v / 4095 * m.cd; } }
  for (let k = 0; k < 2; k++) { let v = 0; for (let i = 0; i < n; i++) oct[k][i] = (v = v + doc.byte() & 255) / 126 * 2 - 1; }
  for (let i = 0; i < n; i++) { let x = oct[0][i], z = oct[1][i]; const y = 1 - Math.abs(x) - Math.abs(z), l = Math.max(-y, 0); x += x < 0 ? l : -l; z += z < 0 ? l : -l; const d = Math.hypot(x, y, z) || 1; nor[i * 3] = x / d; nor[i * 3 + 1] = y / d; nor[i * 3 + 2] = z / d; }
  for (let k = 0; k < 4; k++) { let v = 0; for (let i = 0; i < n; i++) col[i * 4 + k] = (v = v + doc.byte() & 255) * 5; }
  if (!kinh) for (let k = 0; k < 3; k++) { let v = 0; for (let i = 0; i < n; i++) mat[i * 4 + k] = (v = v + doc.byte() & 255) * 8.5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aMau', new THREE.BufferAttribute(col, 4, true)); if (mat) g.setAttribute('aChat', new THREE.BufferAttribute(mat, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
export function giai(m) {
  let i = 0; const s = m.d, doc = { byte: () => s.charCodeAt(i++) - 93, so() { let v = 0, k = 0, b; do { b = s.charCodeAt(i++) - 93; v |= (b & 127) << k; k += 7; } while (b > 127); return v; } };
  const duc = luoi(doc, m, false), kinh = luoi(doc, m, true); let bong = null;
  if (m.n) { const a = new Uint8Array(m.n * m.n * 4); let v = 0; for (let j = 0; j < m.n * m.n; j++) a[j * 4 + 3] = (v = v + doc.byte() & 255) * 4; bong = new THREE.DataTexture(a, m.n, m.n); bong.magFilter = bong.minFilter = THREE.LinearFilter; bong.needsUpdate = true; }
  const R = new THREE.Vector3((m.lo[0] + m.hi[0]) / 2, 0, (m.lo[2] + m.hi[2]) / 2);
  for (const g of [duc, kinh]) { g.boundingBox = new THREE.Box3(new THREE.Vector3(...m.lo), new THREE.Vector3(...m.hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); }
  return { duc, kinh: kinh.index.count ? kinh : null, bong, giua: R, nua: m.nua, lo: m.lo, hi: m.hi };
}
// Chất liệu chung cho mọi mô hình: màu, độ nhám, độ kim loại, độ tự sáng và bóng che nằm trong đỉnh.
export function chatDuc() {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), U = m.userData.U = { uSang: { value: 1 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute vec4 aMau,aChat;varying vec4 vMau;varying vec3 vChat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMau=vec4(pow(aMau.rgb,vec3(2.2)),aMau.a);vChat=aChat.rgb;');
    s.fragmentShader = 'varying vec4 vMau;varying vec3 vChat;uniform float uSang;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vMau.rgb;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=max(vChat.r,.08);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vChat.g;')
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight*vMau.a,vMau.rgb*(1.+.25*uSang),vChat.b);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'mohinh'; return m;
}
export function chatKinh() {
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .05, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
  m.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 aMau;varying vec4 vMau;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMau=vec4(pow(aMau.rgb,vec3(2.2)),aMau.a);');
    s.fragmentShader = 'varying vec4 vMau;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor=vMau;').replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*.62,fr*.7);gl_FragColor.a=clamp(vMau.a+fr*.6+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3)),0.,1.);`); };
  m.customProgramCacheKey = () => 'mohinhkinh'; return m;
}
// Hình phản chiếu trên sàn: không cần tính đèn, mờ dần theo độ sâu
export function chatGuong(U) {
  return new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'attribute vec4 aMau;varying vec3 vC;varying float vY;void main(){vC=pow(aMau.rgb,vec3(2.2))*aMau.a;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform vec3 uNen;varying vec3 vC;varying float vY;void main(){gl_FragColor=vec4(mix(vC*.92,uNen,clamp(-vY*.55,0.,1.)),1.);\n#include <colorspace_fragment>\n}' });
}
// Bóng đổ nướng sẵn trên mặt bệ, cắt theo vành tròn bán kính r (đơn vị của bài)
export function chatBong(t, r) {
  return new THREE.ShaderMaterial({ uniforms: { uT: { value: t }, uR: { value: r } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU,vP;void main(){vU=uv;vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D uT;uniform float uR;varying vec2 vU,vP;void main(){gl_FragColor=vec4(.02,.045,.06,texture2D(uT,vU).a*.92*smoothstep(uR,uR*.985,length(vP)));\n#include <colorspace_fragment>\n}' });
}
