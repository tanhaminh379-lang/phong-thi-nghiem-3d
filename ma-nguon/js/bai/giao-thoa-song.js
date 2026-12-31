import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

// Bể 40 × 32 cm vẽ thành 10 × 8 đơn vị (phóng to 2,5 lần): 1 cm = 0,25 đơn vị
const C = .25, V = 30, Y = 1.15, W = 10, D = 8;
const { THREE } = K;
export default {
  dungCu: ['Bể kính chứa nước', 'Cần rung có hai mũi nhọn S_1, S_2 dao động cùng pha', 'Máy phát tần số', 'Phao nhỏ M', 'Thước đo, đèn chớp'],
  buoc: [
    { t: 'Bật cần rung', vat: 'can', ok: s => s.on },
    { t: 'Kéo phao M tới chỗ nước dao động mạnh nhất rồi ghi', vat: 'phao', ok: (s, r) => r.some(a => a.loai === 'Cực đại') },
    { t: 'Kéo phao M tới chỗ nước gần như đứng yên rồi ghi', vat: 'phao', ok: (s, r) => r.some(a => a.loai === 'Cực tiểu') },
    { t: 'Ghi thêm vài điểm cực đại, cực tiểu ở chỗ khác', ok: (s, r) => r.filter(a => a.loai[0] === 'C').length > 4 },
    { t: 'Bật đường cực đại rồi đổi tần số, đếm số đường', ok: s => s.cd && s.doi },
  ],
  bang: { cot: [{ k: 'f', ten: 'f', dv: 'Hz', so: 0 }, { k: 'l', ten: 'λ', dv: 'cm', so: 2 }, { k: 'd1', ten: 'd_1', dv: 'cm', so: 1 }, { k: 'd2', ten: 'd_2', dv: 'cm', so: 1 }, { k: 'n', ten: '(d_2 − d_1)/λ', so: 2 }, { k: 'loai', ten: 'Điểm M' }] },
  ketLuan: [
    { thay: 'Ở mọi điểm nước dao động mạnh nhất, tỉ số (d_2 − d_1)/λ gần một số nguyên: 0, 1, −1, 2…', biet: 'Hai sóng tới cùng pha thì tăng cường nhau. Với hai nguồn cùng pha, cực đại giao thoa có d_2 − d_1 = kλ.', cau: [[1, 'tìm λ rồi tính tốc độ truyền sóng']] },
    { thay: 'Ở mọi điểm nước gần như đứng yên, tỉ số đó gần một số bán nguyên: 0,5; −0,5; 1,5…', biet: 'Hai sóng tới ngược pha thì triệt tiêu nhau. Cực tiểu giao thoa có d_2 − d_1 = (k + ½)λ.', cau: [[2, 'điểm có hiệu đường đi 2,5λ']] },
    { thay: 'Tăng tần số thì gợn sóng sít lại, số đường cực đại giữa S_1 và S_2 nhiều lên.', biet: 'λ = v/f. Trên đoạn S_1S_2, số cực đại là số giá trị k nguyên thỏa mãn −S_1S_2/λ < k < S_1S_2/λ; hai cực đại liên tiếp cách nhau λ/2.', cau: [[3, 'đếm số cực đại'], [4, 'ý c và ý d']] },
  ],
  cau: [
    { q: 'Hai nguồn cùng pha dao động với tần số 20 Hz. Điểm M cách hai nguồn 16 cm và 20,5 cm nằm trên cực đại, giữa M và đường trung trực của S_1S_2 còn hai dãy cực đại khác. Tốc độ truyền sóng là', a: ['20 cm/s', '30 cm/s', '45 cm/s', '90 cm/s'], d: 1, v: ['Đi từ đường trung trực ra ngoài, các đường cực đại có tỉ số (d_2 − d_1)/λ bằng 0, 1, 2, 3…', 'Có hai dãy nằm giữa nên M thuộc dãy k = 3: 20,5 − 16 = 3λ, λ = 1,5 cm.', 'v = λf = 1,5 × 20 = 30 cm/s. Chọn B.'] },
    { q: 'Hai nguồn sóng cùng pha. Điểm M có d_2 − d_1 = 2,5λ. Tại M, mặt nước', a: ['dao động với biên độ cực đại', 'luôn nhô cao nhất', 'dao động với biên độ bằng của một nguồn', 'dao động với biên độ cực tiểu'], d: 3, v: ['Phao đặt ở chỗ tỉ số bán nguyên gần như không nhúc nhích.', 'd_2 − d_1 = (k + ½)λ thì hai sóng tới ngược pha.', '2,5 = 2 + ½ nên M là cực tiểu. Chọn D.'] },
    { q: 'Hai nguồn cùng pha cách nhau 10 cm, bước sóng 3 cm. Số điểm cực đại giao thoa trên đoạn S_1S_2 (không kể hai nguồn) là', a: ['3', '5', '6', '7'], d: 3, v: ['Đếm số đường cực đại cắt đoạn S_1S_2, có một đường ở chính giữa và các đường đối xứng hai bên.', 'k nguyên và |k| < S_1S_2/λ = 10/3 ≈ 3,3.', 'k = −3, −2, …, 3, tức 7 điểm. Chọn D.'] },
    { q: 'Hai nguồn cùng pha cách nhau 9 cm, tần số 15 Hz, tốc độ truyền sóng 30 cm/s. Xét từng ý:', y: [
      ['Bước sóng là 2 cm.', true, 'λ = v/f = 30/15 = 2 cm.'],
      ['Trung điểm của S_1S_2 là một cực tiểu.', false, 'Tại trung điểm d_1 = d_2, hiệu bằng 0 nên là cực đại (k = 0).'],
      ['Hai cực đại liên tiếp trên đoạn S_1S_2 cách nhau 1 cm.', true, 'Khoảng cách đó bằng λ/2 = 1 cm.'],
      ['Tăng tần số lên 30 Hz thì số cực đại trên S_1S_2 giảm.', false, 'λ còn 1 cm, S_1S_2/λ tăng nên số cực đại tăng.']] },
  ],
  dung(L) {
    const st = { on: false, f: 15, s: 10, cd: false, ct: false, doi: false, t: 0, amp: 0, M: [3.2, 6.4] };
    const lam = () => V / st.f, S = i => [(i ? 1 : -1) * st.s / 2, -8]; // cm, gốc ở tâm bể
    L.look({ c: [0, 1.3, .3], w: 12.4, h: 8.4, az: .2, el: .66 });
    L.room.board([{ t: 'd_2 − d_1 = kλ', s: 100 }]);
    const kinh = K.glass('#bcd6d2', .1, .5); L.add(K.box(W + .3, .1, D + .3, kinh, 0, Y - .5, 0, 0));
    for (const [w, d, x, z] of [[W + .3, .1, 0, D / 2 + .1], [W + .3, .1, 0, -D / 2 - .1], [.1, D + .3, W / 2 + .1, 0], [.1, D + .3, -W / 2 - .1, 0]]) L.add(K.box(w, .95, d, kinh, x, Y - .06, z, 0));
    for (const x of [-4.7, 4.7]) for (const z of [-3.6, 3.6]) L.add(K.cyl(.12, .62, K.M.iron(), x, .31, z), K.blob(.4, x, z));
    L.add(K.box(W, .02, D, K.plastic('#0f3b57', .6), 0, Y - .42, 0, 0));
    const U = { uT: { value: 0 }, uK: { value: 1 }, uA: { value: 0 }, uR: { value: 0 }, uS: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector2() }, uLam: { value: 1 } };
    const nuoc = new THREE.Mesh(new THREE.PlaneGeometry(W, D, 200, 160).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: `uniform float uT,uK,uA,uR;uniform vec4 uS;varying vec2 vP;varying vec3 vN;varying float vH;varying vec3 vW;
        vec3 w(vec2 p,vec2 s){vec2 d=p-s;float r=length(d)+.0001,e=uA*smoothstep(uR,uR-2.,r)/sqrt(1.+r*.22),q=uK*r-uT;return vec3(e*cos(q),-e*uK*sin(q)*d/r);}
        void main(){vP=position.xz/${C};vec3 h=w(vP,uS.xy)+w(vP,uS.zw);vH=h.x;vN=normalize(vec3(-h.y*.6,1.,-h.z*.6));vec3 p=position;p.y+=h.x*.075;vec4 m=modelMatrix*vec4(p,1.);vW=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
      fragmentShader: `uniform vec4 uS;uniform vec2 uL;uniform float uLam,uA;varying vec2 vP;varying vec3 vN;varying float vH;varying vec3 vW;
        void main(){vec3 v=normalize(cameraPosition-vW),l=normalize(vec3(-.45,.75,.5));float d=dot(vN,l);vec3 c=mix(vec3(.02,.13,.24),vec3(.12,.48,.68),clamp(.5+vH*.28,0.,1.));c*=.55+.7*d;
        float s=pow(max(dot(reflect(-l,vN),v),0.),26.);c+=vec3(.85,.93,1.)*s*.75;c+=vec3(.35,.45,.5)*pow(1.-max(dot(vN,v),0.),3.);
        float q=(distance(vP,uS.zw)-distance(vP,uS.xy))/uLam,w=fwidth(q)*1.1,a=abs(fract(q+.5)-.5),b=abs(fract(q)-.5);
        c=mix(c,vec3(1.,.72,.12),uL.x*smoothstep(w*1.6,w*.5,a));c=mix(c,vec3(1.),uL.y*smoothstep(w*1.6,w*.5,b)*.85);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }` }));
    nuoc.position.y = Y; nuoc.frustumCulled = false; L.add(nuoc);
    // cần rung
    const can = new THREE.Group(), mui = [0, 1].map(() => K.group(K.cyl(.05, .75, K.M.steel(), 0, .42, 0), K.ball(.1, K.M.steel(), 0, .05, 0))); can.add(...mui.map(m => m)); const thanh = K.box(1, .14, .3, K.M.alu(), 0, .8, 0); can.add(thanh, K.box(.9, .7, .8, K.plastic('#2f6d8c'), 0, 1.25, -.35, .08), K.cyl(.07, 2.6, K.M.steel(), 0, .6, -1.1)); can.position.set(0, Y, 0); L.add(can); L.vat.can = thanh;
    const nh = [0, 1].map(i => { const p = K.plate(i ? 'S_2' : 'S_1', .5, .34, { bg: '#fff' }); p.castShadow = false; can.add(p); return p; });
    const phao = K.group(K.ball(.17, K.plastic('#f0a01e', .35), 0, .06, 0), K.cyl(.02, .6, K.M.steel(), 0, .42, 0)), co = K.plate('M', .34, .28, { bg: '#fff' }); co.position.set(.18, .68, 0); co.castShadow = false; phao.add(co); L.add(phao); L.vat.phao = phao;
    const vong = K.mesh(new THREE.RingGeometry(.26, .34, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthWrite: false })); vong.castShadow = false; L.add(vong);
    const tia = [0, 1].map(i => { const t = K.box(1, .02, .045, new THREE.MeshBasicMaterial({ color: i ? '#ffd75e' : '#ffffff', transparent: true, opacity: .85 }), 0, 0, 0, 0); t.castShadow = false; L.add(t); return t; });
    const mp = K.at(K.digi('MÁY PHÁT TẦN SỐ', ' Hz', { w: 2, h: 1.1, d: .8 }), -6.6, 0, 2.6); mp.g.rotation.y = .5; L.add(mp.g);
    const kc = i => Math.hypot(st.M[0] - S(i)[0], st.M[1] - S(i)[1]), ti = () => (kc(1) - kc(0)) / lam();
    const loai = () => { const q = Math.abs(ti()), n = Math.abs(q - Math.round(q)), b = Math.abs(q - Math.floor(q) - .5); return n < .09 ? 'Cực đại' : b < .09 ? 'Cực tiểu' : 'Ở giữa'; };
    const xep = () => {
      const p = [0, 1].map(S); U.uS.value.set(...p[0], ...p[1]); U.uLam.value = lam(); U.uK.value = 2 * Math.PI / lam(); U.uL.value.set(st.cd ? 1 : 0, st.ct ? 1 : 0); mp.show(String(st.f));
      mui.forEach((m, i) => { m.position.set(p[i][0] * C, 0, p[i][1] * C); nh[i].position.set(p[i][0] * C + (i ? .5 : -.5), .5, p[i][1] * C); }); thanh.scale.x = st.s * C + .5; thanh.position.z = p[0][1] * C; can.children[3].position.z = -2.35; can.children[4].position.z = -3.1;
      phao.position.set(st.M[0] * C, Y, st.M[1] * C); vong.position.set(st.M[0] * C, Y + .1, st.M[1] * C); vong.material.color.set({ 'Cực đại': '#ffc21a', 'Cực tiểu': '#ff6a5a' }[loai()] || '#ffffff');
      tia.forEach((t, i) => { const a = K.vec(p[i][0] * C, Y + .13, p[i][1] * C), b = K.vec(st.M[0] * C, Y + .13, st.M[1] * C), d = b.clone().sub(a); t.position.copy(a).add(b).multiplyScalar(.5); t.scale.x = d.length(); t.rotation.y = -Math.atan2(d.z, d.x); });
      L.touch(); L.ui();
    };
    xep();
    let am = null;
    L.each.push(dt => {
      if (!st.on && st.amp < .01) return false;
      st.t += dt; st.amp += ((st.on ? 1 : 0) - st.amp) * Math.min(1, dt * 3); U.uT.value = st.t * 7; U.uA.value = st.amp; U.uR.value = st.on ? Math.min(60, st.t * 14) : 60;
      const h = [0, 1].reduce((a, i) => { const r = kc(i); return a + (r < U.uR.value ? st.amp * Math.cos(U.uK.value * r - U.uT.value) / Math.sqrt(1 + r * .22) : 0); }, 0);
      phao.position.y = Y + h * .11; mui.forEach(m => { m.position.y = Math.cos(U.uT.value) * .05 * st.amp; }); return true;
    });
    const bat = () => { st.on = !st.on; if (st.on) st.t = 0; am?.stop(); am = st.on ? snd.tone('triangle') : null; am?.set(st.f * 4, .05); L.ui(); };
    L.on(can, { tap: bat }, 0);
    L.on(phao, { flat: 1, drag(p) { st.M = [Math.max(-19, Math.min(19, p.x / C)), Math.max(-7, Math.min(15, p.z / C))]; xep(); } }, .35);
    return {
      st, off: () => am?.stop(), doc: () => [['λ', so(lam(), 2) + ' cm'], ['d_1', so(kc(0), 1) + ' cm'], ['d_2', so(kc(1), 1) + ' cm'], ['(d_2 − d_1)/λ', so(ti(), 2)]],
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', ten: st.on ? 'Tắt cần rung' : 'Bật cần rung', phu: st.on, lam: bat }, { loai: 'nut', ten: 'Ghi điểm M', tat: !st.on, lam: () => L.ghi({ f: st.f, l: +lam().toFixed(2), d1: +kc(0).toFixed(1), d2: +kc(1).toFixed(1), n: +ti().toFixed(2), loai: loai() }) }] },
        { loai: 'keo', ten: 'Tần số f', v: st.f, min: 8, max: 25, buoc: 1, dv: 'Hz', dat: v => { st.f = v; if (st.cd) st.doi = true; am?.set(v * 4, .05); xep(); } },
        { loai: 'keo', ten: 'Khoảng cách S_1S_2', v: st.s, min: 4, max: 16, buoc: 1, dv: 'cm', dat: v => { st.s = v; xep(); } },
        { loai: 'hang', ds: [{ loai: 'bat', ten: 'Đường cực đại', v: st.cd, dat: v => { st.cd = v; xep(); } }, { loai: 'bat', ten: 'Đường cực tiểu', v: st.ct, dat: v => { st.ct = v; xep(); } }] },
      ],
    };
  },
};
