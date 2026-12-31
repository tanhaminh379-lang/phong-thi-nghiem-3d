import * as K from '../lab/kit.js';
import { sui, tron } from '../lab/hoa.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const F = 96485, NHANH = 60, N0 = .02; // 1 giây xem = 1 phút; 100 mL CuSO4 0,2 M
const DD = {
  cu: { t: '«CuSO4»', m: '#2b86e0', a: .68, c: 'Đồng đỏ bám vào', an: 'Bọt khí «O2»', kq: 'Màu xanh nhạt dần', pc: '«Cu^2+ + 2e → Cu»', pa: '«2H2O → O2 + 4H^+ + 4e»' },
  na: { t: 'NaCl', m: '#e3f0f2', a: .26, c: 'Bọt khí «H2», nước hóa hồng', an: 'Bọt khí «Cl2» màu vàng lục', kq: 'Quanh cathode có NaOH', pc: '«2H2O + 2e → H2 + 2OH^-»', pa: '«2Cl^- → Cl2 + 2e»' },
  nu: { t: '«Na2SO4»', m: '#e3f0f2', a: .26, c: 'Bọt khí «H2», nhiều gấp đôi', an: 'Bọt khí «O2»', kq: 'Nước bị điện phân', pc: '«2H2O + 2e → H2 + 2OH^-»', pa: '«2H2O → O2 + 4H^+ + 4e»' },
};
export default {
  dungCu: ['Cốc điện phân có màng ngăn xốp', 'Hai điện cực than chì', 'Nguồn điện một chiều chỉnh được dòng', '100 mL «CuSO4» 0,2 M; dung dịch NaCl, «Na2SO4» có phenolphthalein', 'Cân phân tích'],
  buoc: [
    { t: 'Điện phân «CuSO4»: bật nguồn, xem cathode và anode', vat: 'nguon', ok: (s, r) => s.on && s.d === 'cu' || r.length > 0 },
    { t: 'Sau ít nhất 5 phút, tắt nguồn và cân cathode', vat: 'can', ok: (s, r) => r.some(a => a.m != null) },
    { t: 'Đổi cường độ dòng hoặc thời gian, cân thêm ba lần', ok: (s, r) => r.filter(a => a.m != null).length > 3 },
    { t: 'Điện phân NaCl, xem màu quanh hai điện cực rồi ghi', ok: (s, r) => r.some(a => a.d === 'na') },
  ],
  bang: { cot: [{ k: 'dd', ten: 'Dung dịch' }, { k: 'I', ten: 'I', dv: 'A', so: 1 }, { k: 't', ten: 't', dv: 's', so: 0 }, { k: 'q', ten: 'q = It', dv: 'C', so: 0 }, { k: 'm', ten: 'm Cu cân được', dv: 'g', so: 3 }, { k: 'ht', ten: 'Cathode; anode' }] },
  doThi: [{ ten: 'Khối lượng đồng theo điện lượng', x: 'q', y: 'm', xl: 'q (C)', yl: 'm (g)', fit: 'goc', loc: r => r.filter(a => a.m != null), kq: f => `Hệ số góc ${so(f.a * 1e4, 2)}.10^{-4} g/C, lí thuyết M/(2F) = 3,29.10^{-4} g/C` }],
  ketLuan: [
    { thay: '«CuSO4»: cathode phủ lớp đồng đỏ, anode sủi khí, màu xanh nhạt dần.', biet: 'Cathode (cực âm) xảy ra sự khử: «Cu^2+ + 2e → Cu». Anode (cực dương) xảy ra sự oxi hoá: «2H2O → O2 + 4H^+ + 4e».', cau: [[1, 'quá trình ở cathode'], [4, 'cả bốn ý']] },
    { thay: 'Dòng điện gấp đôi hoặc thời gian gấp đôi thì khối lượng đồng gấp đôi. m theo q là đường thẳng qua gốc.', biet: 'Điện lượng q = I.t = n_e.F. Mỗi mol Cu cần 2 mol electron nên m = M.I.t/(2F), F = 96 485 C/mol.', cau: [[2, 'tính khối lượng Cu']] },
    { thay: 'NaCl: quanh cathode hóa hồng và sủi khí, anode có khí vàng lục.', biet: '«Na^+» khó bị khử hơn nước nên cathode cho «H2» và «OH^-»; «Cl^-» bị oxi hoá thành «Cl2». Có màng ngăn thì thu được NaOH, «H2», «Cl2». Bỏ màng ngăn thì «Cl2» gặp NaOH tạo nước Javel.', cau: [[3, 'sản phẩm điện phân NaCl có màng ngăn']] },
  ],
  cau: [
    { q: 'Điện phân dung dịch «CuSO4» với điện cực trơ, ở cathode xảy ra', a: ['sự oxi hoá «H2O» tạo «O2»', 'sự khử «Cu^2+» tạo Cu', 'sự oxi hoá «Cu^2+»', 'sự khử «SO4^2-»'], d: 1, v: ['Điện cực nối cực âm phủ dần lớp kim loại đỏ.', 'Cathode là nơi xảy ra sự khử; «Cu^2+» dễ bị khử hơn nước.', '«Cu^2+ + 2e → Cu». Chọn B.'] },
    { q: 'Điện phân dung dịch «CuSO4» (dư) với I = 1,93 A trong 1 000 s. Lấy F = 96 500 C/mol, khối lượng Cu bám vào cathode là', a: ['0,32 g', '0,64 g', '1,28 g', '6,40 g'], d: 1, v: ['Khối lượng đồng tăng đúng theo điện lượng q = It.', 'n_e = It/F, n_{Cu} = n_e/2.', 'n_e = 1,93 × 1 000/96 500 = 0,02 mol; n_{Cu} = 0,01 mol; m = 0,64 g. Chọn B.'] },
    { q: 'Điện phân dung dịch NaCl bão hòa có màng ngăn xốp thu được', a: ['Na và «Cl2»', 'NaOH, «H2» và «Cl2»', 'NaOH, «O2» và «Cl2»', 'nước Javel và «H2»'], d: 1, v: ['Quanh cathode chuyển hồng và sủi khí, anode có khí vàng lục.', 'Ở cathode nước bị khử tạo «H2» và «OH^-»; ở anode «Cl^-» bị oxi hoá tạo «Cl2». Màng ngăn không cho «Cl2» gặp NaOH.', 'Chọn B. Không có màng ngăn mới tạo nước Javel.'] },
    { q: 'Xét quá trình điện phân dung dịch «CuSO4» với điện cực than chì:', y: [
      ['pH của dung dịch giảm dần.', true, 'Ở anode, «2H2O → O2 + 4H^+ + 4e» tạo ra «H^+».'],
      ['Anode là điện cực nối với cực âm của nguồn.', false, 'Trong điện phân, anode nối với cực dương, cathode nối với cực âm.'],
      ['Màu xanh của dung dịch nhạt dần.', true, '«Cu^2+» bị khử thành Cu nên nồng độ giảm.'],
      ['Thay anode than chì bằng anode đồng thì màu xanh hầu như không đổi.', true, 'Anode đồng tan: «Cu → Cu^2+ + 2e», bù lại lượng «Cu^2+» bị khử. Đó là nguyên tắc tinh luyện đồng.']] },
  ],
  dung(L) {
    const st = { d: 'cu', I: 1, on: false, t: 0, n: 0, can: false, bay: false };
    L.look({ c: [.1, 1.85, 0], w: 8.6, h: 5.6, az: .18, el: .2 });
    const coc = K.beaker(1.45, 1.9, { ticks: 0 }); coc.liq.level = 1.45; L.add(coc);
    const X = [-.75, .75], dc = X.map((x, i) => { const g = K.group(K.cyl(.13, 2.5, K.plastic('#2a2d2f', .6), 0, 0, 0), K.cyl(.17, .3, K.plastic(i ? '#c2261a' : '#1f2f3a'), 0, 1.3, 0)); K.at(g, x, 1.45, 0); L.add(g); return g; }); L.vat.cat = dc[0];
    const lop = K.cyl(.14, 1.18, K.metal('#c4602a', .55), 0, -.58, 0); lop.visible = false; dc[0].add(lop);
    const mang = K.box(.06, 1.75, 2.5, new K.THREE.MeshStandardMaterial({ color: '#efe9d8', transparent: true, opacity: .55, roughness: .9 }), 0, .92, 0, 0); mang.renderOrder = 5; L.add(mang);
    for (const [i, t] of [[0, 'Cathode (−)'], [1, 'Anode (+)']]) { const p = K.plate(t, 1.15, .3, { bg: i ? '#c2261a' : '#1f2f3a', c: '#fff' }); p.position.set(X[i] * 1.35, 3.12, .1); p.castShadow = false; L.add(p); }
    const ng = K.group(K.box(2, 1.4, 1.1, K.plastic('#3f6f8f'), 0, .7, 0, .1)), am = K.digi('NGUỒN ĐIỆN', ' A', { w: 1.8, h: 1.1, d: .1, body: '#3f6f8f', ink: '#fff' }); K.at(am, 0, .15, .56); ng.add(am.g); am.g.children.at(-1).visible = false; K.at(ng, -3.2, 0, .6); ng.rotation.y = .25; L.add(ng, K.blob(1.6, -3.2, .6)); L.vat.nguon = ng;
    L.add(K.wire([[-3.4, 1.4, .5], [-3, 2.6, .3], [-1.6, 3.4, .1], [-.75, 2.9, 0]], '#1f2f3a'), K.wire([[-2.9, 1.4, .5], [-2.2, 3.4, -.5], [-.2, 3.9, -.6], [.75, 2.9, 0]], '#c2261a'));
    const can = K.digi('CÂN PHÂN TÍCH', ' g', { w: 1.9, h: .75, d: 1.4, led: '#7df0a0' }); K.at(can, 3.1, 0, .7); can.g.rotation.y = -.2; L.add(can.g, K.at(K.cyl(.6, .06, K.M.alu()), 3.1, .8, .7)); L.vat.can = can.g; can.show('0,000');
    const bc = sui(L, coc, { x: X[0], r: .2, y0: .25, co: .06 }), ba = sui(L, coc, { x: X[1], r: .2, y0: .25, co: .07 });
    const hong = K.cyl(.62, 1.25, new K.THREE.MeshStandardMaterial({ color: '#e61e78', transparent: true, opacity: 0, depthWrite: false, roughness: 1 }), X[0], .74, 0), vang = K.cyl(.55, 1.25, new K.THREE.MeshStandardMaterial({ color: '#c9d94a', transparent: true, opacity: 0, depthWrite: false, roughness: 1 }), X[1], .74, 0); for (const h of [hong, vang]) { h.renderOrder = 3; h.castShadow = false; L.add(h); }
    const cu = () => Math.min(N0, st.n), het = () => st.d === 'cu' && st.n >= N0;
    const ve = () => { const d = DD[st.d], k = st.d === 'cu' ? cu() / N0 : 0; coc.liq.set(tron(d.m, '#e3f0f2', k * .95), d.a + (.22 - d.a) * k); lop.visible = st.d === 'cu' && cu() > 1e-5; lop.scale.set(1 + k * .75, 1, 1 + k * .75); const q = Math.min(1, st.I * st.t / 900); hong.material.opacity = st.d === 'cu' ? 0 : q * .5; vang.material.opacity = st.d === 'na' ? q * .35 : 0; L.touch(); };
    const bang = () => { const d = DD[st.d]; L.room.board([{ t: 'Cathode: ' + d.pc, s: 68 }, { t: 'Anode: ' + d.pa, s: 68, c: '#f6e27a' }]); };
    const lai = () => { st.on = false; st.t = st.n = 0; am.show('0,0'); can.show('0,000'); bc.rate = ba.rate = 0; bang(); ve(); L.ui(); }; lai(); let xi = null, dem = 0;
    L.each.push(dt => { if (!st.on) return false; const s = dt * NHANH; st.t += s; st.n += st.I * s / F / 2; const r = st.I * 26; ba.rate = r * (st.d === 'na' ? 1 : .55); ba.mau = st.d === 'na' ? '#dfe86a' : '#ffffff'; bc.rate = st.d === 'cu' ? (het() ? r : 0) : r; ve(); if ((dem += dt) > .1) { dem = 0; L.ui(); } if (st.t >= 3600) bat(false); return true; });
    const bat = v => { st.on = v; am.show(so(v ? st.I : 0, 1)); xi?.stop(); xi = v ? snd.fizz(4200) : null; xi?.set(.35 * st.I); if (!v) bc.rate = ba.rate = 0; L.touch(); L.ui(); };
    async function canCat() {
      if (st.bay || st.on) return; st.bay = true; L.ui(); const g = dc[0], p = g.position.clone(), d = K.vec(3.1, 1.05, .7);
      await L.tw(.6, k => { g.position.y = p.y + 2.2 * k; }); const q = g.position.clone(); await L.tw(.9, k => { g.position.lerpVectors(q, K.vec(3.1, 1.6, .7), k); g.rotation.z = Math.PI / 2 * k; }); await L.tw(.3, k => { g.position.y = 1.6 - .55 * k; });
      const m = +(cu() * 63.55 * (.975 + Math.random() * .02)).toFixed(3); can.show(so(m, 3)); snd.note(1760, .1, .05); await L.wait(1.1);
      L.ghi({ dd: DD.cu.t, d: 'cu', I: st.I, t: Math.round(st.t), q: Math.round(st.I * st.t), m, ht: `${DD.cu.c}; ${DD.cu.an[0].toLowerCase() + DD.cu.an.slice(1)}` });
      await L.tw(.9, k => { g.position.lerpVectors(d, q, k); g.rotation.z = Math.PI / 2 * (1 - k); }); await L.tw(.5, k => { g.position.lerpVectors(q, p, k); }); st.bay = false; L.ui();
    }
    L.on(ng, { off: () => st.bay, tap: () => bat(!st.on) }); L.on(can, { off: () => st.d !== 'cu' || st.on || !st.t, tap: canCat });
    return {
      st, off: () => xi?.stop(), doc: () => [['t', `${Math.floor(st.t / 60)} phút ${so(Math.floor(st.t % 60), 0)} s`], ['q', so(st.I * st.t, 0) + ' C'], ...(het() ? [['', '«Cu^2+» đã hết']] : [])],
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', phu: st.on, ten: st.on ? 'Tắt nguồn' : 'Bật nguồn', lam: () => bat(!st.on), tat: st.bay || st.t >= 3600 }, st.d === 'cu' ? { loai: 'nut', ten: 'Cân cathode', lam: canCat, tat: st.bay || st.on || st.t < 60 } : { loai: 'nut', ten: 'Ghi hiện tượng', tat: st.t < 60, lam: () => { const d = DD[st.d]; L.ghi({ dd: d.t, d: st.d, I: st.I, t: Math.round(st.t), q: Math.round(st.I * st.t), m: null, ht: `${d.c}; ${d.an.toLowerCase()}` }); } }] },
        { loai: 'keo', ten: 'Cường độ dòng điện I', v: st.I, min: .5, max: 3, buoc: .5, dv: 'A', dat: v => { st.I = v; lai(); }, tat: st.on || st.bay },
        { loai: 'chon', ten: 'Dung dịch', v: st.d, ds: Object.entries(DD).map(([k, d]) => [k, d.t, d.m]), dat: v => { st.d = v; lai(); }, tat: st.on || st.bay },
        { loai: 'nut', phu: 1, ten: 'Thay dung dịch và điện cực mới', lam: lai, tat: st.on || st.bay || !st.t },
      ],
    };
  },
};
