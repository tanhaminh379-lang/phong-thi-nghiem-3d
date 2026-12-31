// Chất lỏng, hạt (bọt, khói, kết tủa, tia lửa) và ngọn lửa.
import * as THREE from 'three';

const C = c => new THREE.Color(c);
// Chất lỏng: một khối tròn xoay bị cắt bởi mặt phẳng ngang nên nghiêng cốc thì mặt nước vẫn ngang.
export function liquid(profile, seg = 48) {
  const U = { uLev: { value: 0 }, uA: { value: .3 }, uSed: { value: -1 }, uSedC: { value: C('#fff') }, uTurb: { value: 0 }, uTurbC: { value: C('#fff') }, uTop: { value: C('#fff') }, uTopK: { value: 0 }, uTopD: { value: .5 } };
  const geo = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), seg), g = new THREE.Group(), v = new THREE.Vector3();
  const color = C('#dff0f4'); let level = 0;
  for (const side of [THREE.BackSide, THREE.FrontSide]) {
    const m = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .1, side, envMapIntensity: .9 });
    m.color = color;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'varying float vLY,vWY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLY=position.y;vWY=(modelMatrix*vec4(position,1.)).y;');
      s.fragmentShader = 'varying float vLY,vWY;uniform float uLev,uA,uSed,uTurb,uTopK,uTopD;uniform vec3 uSedC,uTurbC,uTop;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `if(vWY>uLev)discard;
          diffuseColor.rgb=mix(diffuseColor.rgb,uTop,uTopK*smoothstep(uLev-uTopD,uLev,vWY));
          diffuseColor.rgb=mix(diffuseColor.rgb,uTurbC,uTurb);
          float sd=smoothstep(uSed+.02,uSed-.02,vLY);
          diffuseColor.rgb=mix(diffuseColor.rgb,uSedC,sd);
          diffuseColor.a=mix(mix(max(uA,uTopK*.7*smoothstep(uLev-uTopD,uLev,vWY)),.97,uTurb),1.,sd);`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + (side === THREE.BackSide ? 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);' : ''))
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5);
          gl_FragColor.a=clamp(diffuseColor.a+fr*.2+dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.3)),0.,1.);`);
    };
    m.customProgramCacheKey = () => 'liq' + side;
    const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = side === THREE.BackSide ? 2 : 4; mesh.frustumCulled = false;
    mesh.onBeforeRender = () => { U.uLev.value = v.set(0, level, 0).applyMatrix4(mesh.matrixWorld).y; };
    g.add(mesh);
  }
  return g.userData.liq = {
    g, U, color, get level() { return level; }, set level(y) { level = y; g.visible = y > .004; },
    set(c, a) { color.set(c); if (a != null) U.uA.value = a; },
    turb(k, c) { U.uTurb.value = k; if (c) U.uTurbC.value.set(c); },
    sed(h, c) { U.uSed.value = h > .001 ? h : -1; if (c) U.uSedC.value.set(c); },
    top(k, c, d) { U.uTopK.value = k; if (c) U.uTop.value.set(c); if (d) U.uTopD.value = d; },
  };
}

const KIND = { khoi: 0, bot: 1, hat: 2, tia: 3 };
export class Puff {
  constructor(kind = 'khoi', n = 90) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ l: 0 }));
    const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3).fill(-99); this.col = new Float32Array(n * 4); this.siz = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aC', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('aS', new THREE.BufferAttribute(this.siz, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } }, blending: kind === 'tia' ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: 'attribute vec4 aC;attribute float aS;uniform float uH;varying vec4 vC;void main(){vC=aC;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(aS*uH/-m.z,1.);}',
      fragmentShader: `varying vec4 vC;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;vec3 c=vC.rgb;float a=vC.a;
        ${['a*=smoothstep(1.,0.,r)*.8;', 'float e=smoothstep(.55,.95,r)*smoothstep(1.,.93,r);float h=smoothstep(.34,.1,length(p-vec2(-.35,-.38)));a*=e*.75+h*.9+.08;c=mix(c,vec3(1.),h);', 'a*=smoothstep(1.,.75,r);c*=1.05-.35*smoothstep(-.4,1.,p.y);', 'a*=smoothstep(1.,0.,r);c=mix(c,vec3(1.),smoothstep(.45,0.,r));'][KIND[kind]]}
        gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}`,
    });
    this.mesh = new THREE.Points(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = kind === 'khoi' ? 8 : 3;
    const v = new THREE.Vector2();
    this.mesh.onBeforeRender = (R, s, cam) => { m.uniforms.uH.value = R.getDrawingBufferSize(v).y / 2 / Math.tan(cam.fov * Math.PI / 360); };
    this.alive = 0;
  }
  // o: {p:[x,y,z], v:[..], life, size, color, a, grow, g (gia tốc y), top (tới độ cao này thì tan), end}
  spawn(o) { const q = this.p[this.i = (this.i + 1) % this.n]; Object.assign(q, { v: [0, 0, 0], life: 1, size: .1, a: .6, grow: 0, g: 0, top: 1e9, wob: 0 }, o, { p: [...o.p], c: C(o.color || '#fff'), l: o.life || 1, s: Math.random() * 9 }); q.v = [...q.v]; }
  tick(dt) {
    let alive = 0;
    this.p.forEach((q, i) => {
      if (q.l > 0) {
        q.l -= dt; q.v[1] += q.g * dt;
        for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * dt;
        if (q.wob) { q.p[0] += Math.sin(q.l * 9 + q.s) * q.wob * dt; q.p[2] += Math.cos(q.l * 8 + q.s) * q.wob * dt; }
        if (q.v[1] > 0 ? q.p[1] > q.top : q.p[1] < (q.bot ?? -99)) { q.end?.(q); q.l = 0; }
        alive++;
      }
      const on = q.l > 0, k = on ? q.l / q.life : 0;
      this.pos.set(on ? q.p : [0, -99, 0], i * 3); this.siz[i] = on ? q.size * (1 + q.grow * (1 - k)) : 0;
      if (on) this.col.set([q.c.r, q.c.g, q.c.b, q.a * Math.min(1, k * 3, (1 - k) * 12 + .15)], i * 4);
    });
    const was = this.alive; this.alive = alive;
    if (alive || was) for (const a of ['position', 'aC', 'aS']) this.geo.attributes[a].needsUpdate = true;
    return alive > 0 || was > 0;
  }
}

// Ngọn lửa luôn quay mặt về người nhìn. set(màu ngoài, màu lõi)
export function flame(w = .5, h = 1.1) {
  const U = { uT: { value: 0 }, uC: { value: C('#ff8a1e') }, uI: { value: C('#ffe9a8') }, uB: { value: C('#3f78ff') }, uK: { value: 1 }, uS: { value: new THREE.Vector2(w, h) } };
  const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, .5, 0);
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: U, side: THREE.DoubleSide,
    vertexShader: 'uniform vec2 uS;uniform float uK;varying vec2 vU;void main(){vU=vec2(uv.x*2.-1.,uv.y);vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;c.xyz+=vec3(1.,0.,0.)*position.x*uS.x+up*position.y*uS.y*(.35+.65*uK);gl_Position=projectionMatrix*c;}',
    fragmentShader: `uniform float uT,uK;uniform vec3 uC,uI,uB;varying vec2 vU;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float y=vU.y,sw=(n(vec2(vU.x*1.5,y*2.6-uT*2.7))-.5)*.75*y+(n(vec2(3.,uT*1.6))-.5)*.25*y;
      float w=.8*pow(sin(3.1416*pow(clamp(y,.0,1.),.5)),.8)*(1.-y*.25);float d=abs(vU.x+sw)/max(w,.001);
      float a=smoothstep(1.,.6,d)*smoothstep(1.,.8,y)*uK;float core=smoothstep(.95,.15,d+y*.55);
      vec3 c=mix(uC,uI,core*.85);c=mix(c,uB,smoothstep(.2,.0,y)*.8);
      gl_FragColor=vec4(c,a*(.55+.45*core)*(.55+.45*smoothstep(.0,.25,y)));\n#include <colorspace_fragment>\n}`,
  }));
  mesh.renderOrder = 7; mesh.frustumCulled = false;
  return { mesh, U, get on() { return mesh.visible; }, set on(v) { mesh.visible = v; }, set(c, i, b) { U.uC.value.set(c); if (i) U.uI.value.set(i); if (b) U.uB.value.set(b); }, tick(dt) { if (mesh.visible) U.uT.value += dt; return mesh.visible; } };
}
