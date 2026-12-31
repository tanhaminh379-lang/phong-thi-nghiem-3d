import * as K from '../lab/kit.js';
import { khoi } from '../lab/hoa.js';
import { so } from '../rich.js';

const NAU = '#8a3504', KP = T => .15 * Math.exp(-57200 / 8.314 * (1 / T - 1 / 298)); // «N2O4» ⇌ 2«NO2», bar
const x_ = (T, P = 1) => { const a = Math.sqrt(KP(T) / (KP(T) + 4 * P)); return 2 * a / (1 + a); }; // phần mol NO2
const BE = { da: ['Nước đá', 0], phong: ['Không khí', 25], nong: ['Nước nóng', 70] };
export default {
  dungCu: ['Hai bình cầu hàn kín chứa hỗn hợp «NO2» và «N2O4»', 'Cốc nước đá, cốc nước nóng 70 °C', 'Cảm biến màu, nhiệt kế', 'Xi lanh kín có pít-tông chứa cùng hỗn hợp khí'],
  buoc: [
    { t: 'Nhúng bình vào nước đá, chờ màu ổn định rồi ghi', vat: 'binh', ok: (s, r) => r.some(a => a.T < 5) },
    { t: 'Nhúng bình vào nước nóng, chờ màu ổn định rồi ghi', ok: (s, r) => r.some(a => a.T > 65) },
    { t: 'Để bình ngoài không khí, so với bình đối chứng', ok: (s, r) => r.some(a => a.T > 20 && a.T < 30) },
    { t: 'Nén nhanh pít-tông, xem màu đậm lên rồi nhạt dần', ok: s => s.nen },
  ],
  bang: { cot: [{ k: 'be', ten: 'Đặt bình trong' }, { k: 'T', ten: 'Nhiệt độ', dv: '°C', so: 0 }, { k: 'x', ten: '% «NO2»', so: 0 }, { k: 'mau', ten: 'Màu khí' }, { k: 'ch', ten: 'Cân bằng dịch' }] },
  doThi: [{ ten: 'Phần trăm NO₂ theo nhiệt độ', x: 'T', y: 'x', xl: 't (°C)', yl: '% NO₂', x0: -5, x1: 80, y1: 100 }],
  ketLuan: [
    { thay: 'Nhúng nước đá, màu nâu nhạt đi. Nhúng nước nóng, màu nâu đậm lên.', biet: '«2NO2(g) ⇌ N2O4(g)», nâu đỏ sang không màu, Δ_rH < 0. Tăng nhiệt độ, cân bằng dịch theo chiều thu nhiệt (nghịch). Giảm nhiệt độ, cân bằng dịch theo chiều toả nhiệt (thuận).', cau: [[1, 'suy ra dấu của ΔH'], [4, 'ý b và ý d']] },
    { thay: 'Nén nhanh, màu đậm lên ngay, rồi nhạt dần từng chút.', biet: 'Vừa nén, thể tích giảm nên nồng độ «NO2» tăng tức thì. Sau đó cân bằng dịch theo chiều làm giảm số mol khí, tạo thêm «N2O4» không màu.', cau: [[2, 'chọn điều kiện tổng hợp ammonia'], [3, 'cân bằng không chịu ảnh hưởng áp suất']] },
    { thay: 'Để bình về nhiệt độ phòng, màu trở lại giống bình đối chứng.', biet: 'Cân bằng hoá học là cân bằng động, đi được cả hai chiều. Nguyên lí Le Chatelier: cân bằng dịch theo chiều chống lại sự thay đổi từ bên ngoài.', cau: [[4, 'ý a, bản chất cân bằng động']] },
  ],
  cau: [
    { q: 'Ngâm bình kín chứa «NO2» và «N2O4» vào nước đá, màu nâu nhạt dần. Phản ứng thuận «2NO2(g) ⇌ N2O4(g)»', a: ['toả nhiệt, Δ_rH < 0', 'thu nhiệt, Δ_rH > 0', 'không kèm hiệu ứng nhiệt', 'chỉ xảy ra ở nhiệt độ cao'], d: 0, v: ['Trong nước đá, khí nhạt màu: «NO2» nâu đã chuyển bớt thành «N2O4» không màu.', 'Giảm nhiệt độ thì cân bằng dịch theo chiều toả nhiệt.', 'Chiều thuận là chiều toả nhiệt. Chọn A.'] },
    { q: 'Cho cân bằng «N2(g) + 3H2(g) ⇌ 2NH3(g)», Δ_rH < 0. Để cân bằng dịch theo chiều tạo thêm «NH3» cần', a: ['tăng nhiệt độ, tăng áp suất', 'tăng nhiệt độ, giảm áp suất', 'giảm nhiệt độ, giảm áp suất', 'giảm nhiệt độ, tăng áp suất'], d: 3, v: ['Làm lạnh đẩy cân bằng theo chiều toả nhiệt; nén đẩy cân bằng theo chiều giảm số mol khí.', 'Chiều thuận toả nhiệt và giảm số mol khí từ 4 xuống 2.', 'Giảm nhiệt độ, tăng áp suất. Chọn D.'] },
    { q: 'Cân bằng nào không bị dịch chuyển khi thay đổi áp suất?', a: ['«H2(g) + I2(g) ⇌ 2HI(g)»', '«N2(g) + 3H2(g) ⇌ 2NH3(g)»', '«2NO2(g) ⇌ N2O4(g)»', '«2SO2(g) + O2(g) ⇌ 2SO3(g)»'], d: 0, v: ['Khi nén pít-tông, màu nhạt dần vì phía «N2O4» có ít mol khí hơn.', 'Áp suất chỉ làm dịch chuyển cân bằng khi số mol khí hai vế khác nhau.', '«H2 + I2 ⇌ 2HI» có 2 mol khí ở cả hai vế. Chọn A.'] },
    { q: 'Xét bình kín chứa cân bằng «2NO2(g) ⇌ N2O4(g)», Δ_rH < 0:', y: [
      ['Khi đạt cân bằng, phản ứng thuận và phản ứng nghịch đều dừng lại.', false, 'Cân bằng hoá học là cân bằng động: hai phản ứng vẫn xảy ra với tốc độ bằng nhau.'],
      ['Nhúng bình vào nước nóng thì nồng độ «NO2» tăng.', true, 'Tăng nhiệt độ, cân bằng dịch theo chiều nghịch (thu nhiệt), tạo thêm «NO2».'],
      ['Thêm chất xúc tác thì màu nâu đậm hơn.', false, 'Chất xúc tác chỉ giúp đạt cân bằng nhanh hơn, không làm dịch chuyển cân bằng.'],
      ['Hằng số cân bằng K_C của phản ứng thuận giảm khi tăng nhiệt độ.', true, 'Phản ứng thuận toả nhiệt nên K_C giảm khi nhiệt độ tăng.']] },
  ],
  dung(L) {
    const st = { be: 'phong', T: 25, nen: false, V: 100, x: x_(298), P: 1, bay: false, phan: 'nhiet' };
    L.look({ c: [-.15, 1.8, 0], w: 9.9, h: 5.6, az: .16, el: .2 });
    L.room.board([{ t: '«2NO2 ⇌ N2O4»', s: 116 }, { t: 'nâu đỏ          không màu', s: 56, c: '#f6e27a' }]);
    const X = { da: -2.5, phong: 0, nong: 2.5 };
    const da = K.beaker(1, 1.65, { ticks: 0 }), nong = K.beaker(1, 1.65, { ticks: 0 }); K.at(da, X.da, 0, .2); K.at(nong, X.nong, 0, .2); for (const b of [da, nong]) { b.liq.level = 1.15; b.liq.set('#dfeef2', .24); L.add(b); }
    const mDa = new K.THREE.MeshStandardMaterial({ color: '#f2fbff', transparent: true, opacity: .55, roughness: .15 }); for (let i = 0; i < 15; i++) { const a = i * 2.4, c = K.box(.3, .26, .28, mDa, X.da + Math.cos(a) * (.35 + (i % 3) * .2), 1.02 + (i % 4) * .09, .2 + Math.sin(a) * (.35 + (i % 3) * .2), .05); c.rotation.set(i, i * 2, i * .7); c.renderOrder = 3; L.add(c); }
    khoi(L, { p: [X.nong, 1.2, .2], r: .8, a: .16, co: .8, v: .7, life: 2.6, rate: 9 });
    for (const [k, t, c] of [['da', '0 °C', '#0077ad'], ['nong', '70 °C', '#c2261a']]) { const p = K.plate(t, .8, .32, { bg: c, c: '#fff' }); p.position.set(X[k], .2, 1.35); p.rotation.x = -.35; L.add(p); }
    const tao = () => { const v = K.roundFlask(.62, .55, { n: .11 }); v.liq.level = 1.75; v.liq.set(NAU, .5); const kin = K.ball(.13, K.glass('#c7dbd7', .3, .6), 0, 1.78, 0); v.g.add(kin); return v; };
    const binh = tao(), dc = tao(); L.add(binh, dc); L.vat.binh = binh.g; const gd = K.group(K.cyl(.05, 4, K.M.steel(), 0, 2, 0), K.box(.9, .12, .9, K.M.iron(), 0, .06, 0), K.lie(K.cyl(.035, .75, K.M.steel(), .4, 2.35, 0)), K.blob(.8)); K.at(gd, .35, 0, -2.4); L.add(gd); K.at(dc, 1.15, .62, -2.4); const nd = K.plate('Bình đối chứng 25 °C', 1.7, .3); nd.position.set(1.15, .16, -1.7); nd.rotation.x = -.35; L.add(nd, K.mesh(new K.THREE.TorusGeometry(.3, .05, 8, 30).rotateX(Math.PI / 2), K.M.cork(), 1.15, .66, -2.4));
    const de = K.mesh(new K.THREE.TorusGeometry(.34, .06, 8, 30).rotateX(Math.PI / 2), K.M.cork(), 0, .06, .2); L.add(de);
    const nk = K.at(K.digi('NHIỆT ĐỘ BÌNH', ' °C', { w: 1.9, h: 1.1, d: .8, led: '#7dc8ff' }), -3.6, 0, 1.7); nk.g.rotation.y = .25; L.add(nk.g);
    // xi lanh nén
    const xl = new K.THREE.Group(), khi = K.lie(K.cyl(.42, 3, new K.THREE.MeshStandardMaterial({ color: NAU, transparent: true, opacity: .4, roughness: .3, depthWrite: false }))), pit = K.group(K.lie(K.cyl(.42, .2, K.M.rubber(), .1, 0, 0)), K.lie(K.cyl(.09, 2.6, K.M.steel(), 1.4, 0, 0)), K.lie(K.cyl(.35, .16, K.plastic('#0077ad'), 2.75, 0, 0))); khi.geometry.translate(0, -1.5, 0); khi.renderOrder = 3; xl.add(khi, pit, K.lie(K.cyl(.46, 3.3, K.glass('#c7dbd7', .05, .6), 1.65, 0, 0)), K.lie(K.cyl(.47, .16, K.M.iron(), -.05, 0, 0)), K.box(.3, .7, .8, K.M.iron(), .4, -.7, 0), K.box(.3, .7, .8, K.M.iron(), 2.9, -.7, 0)); K.at(xl, -1.9, 1.05, 2.5); xl.visible = false; L.add(xl);
    const mauKhi = () => { const c = st.x * (st.phan === 'nen' ? 100 / st.V : 1); binh.liq.U.uA.value = Math.min(.96, .06 + st.x * 1.02); dc.liq.U.uA.value = .06 + x_(298) * 1.02; khi.material.opacity = Math.min(.96, .06 + c * .85); khi.scale.y = st.V / 100; pit.position.x = 3 * st.V / 100; };
    mauKhi(); nk.show('25');
    const cho = { p: 0 };
    L.each.push(dt => {
      const T0 = BE[st.be][1], d = T0 - st.T; let ch = false;
      if (st.phan === 'nhiet') { if (Math.abs(d) > .05) { st.T += d * Math.min(1, dt * .9); ch = true; } const x = x_(273 + st.T); if (Math.abs(x - st.x) > .0005) { st.x += (x - st.x) * Math.min(1, dt * 2.2); ch = true; } if (ch) nk.show(String(Math.round(st.T))); }
      else { const x = x_(298, 100 / st.V); if (Math.abs(x - st.x) > .0004) { st.x += (x - st.x) * Math.min(1, dt * .75); ch = true; } }
      if (ch) { mauKhi(); L.ui(); } return ch;
    });
    async function nhung(k) { if (st.bay || k === st.be) return; st.bay = true; L.ui(); const a = binh.g.position.clone(), y1 = k === 'phong' ? .06 : .32; await L.tw(.5, u => { binh.g.position.y = a.y + (2.1 - a.y) * u; }); await L.tw(.6, u => { binh.g.position.x = a.x + (X[k] - a.x) * u; }); await L.tw(.5, u => { binh.g.position.y = 2.1 + (y1 - 2.1) * u; }); st.be = k; st.bay = false; L.ui(); }
    K.at(binh, 0, .06, .2);
    L.on(binh, { off: () => st.bay || st.phan !== 'nhiet', drag(p) { binh.g.position.x = Math.max(-2.7, Math.min(2.7, p.x)); binh.g.position.y = Math.max(1.75, p.y); }, end() { const x = binh.g.position.x, k = Object.keys(X).reduce((a, b) => Math.abs(X[a] - x) < Math.abs(X[b] - x) ? a : b); st.be = null; nhung(k); }, start() { st.be0 = st.be; } }, .1);
    const nen = async v => { if (st.bay) return; st.bay = true; const a = st.V; await L.tw(.35, u => { st.V = a + (v - a) * u; mauKhi(); }); st.V = v; if (v < 100) await L.wait(2.6).then(() => { st.nen = true; }); st.bay = false; L.ui(); };
    const doiPhan = p => { st.phan = p; const n = p === 'nhiet'; xl.visible = !n; [binh, da, nong].forEach(b => { b.g.visible = n || b !== binh; }); st.V = 100; st.x = x_(298); st.be = 'phong'; st.T = 25; K.at(binh, 0, .06, .2); L.look(n ? { c: [-.15, 1.8, 0], w: 9.9, h: 5.6, az: .16, el: .2 } : { c: [-.3, 1.75, 1.2], w: 9.4, h: 5.4, az: .1, el: .2 }, .6); mauKhi(); L.ui(); };
    return {
      st, doc: () => st.phan === 'nhiet' ? [['t', Math.round(st.T) + ' °C'], ['% «NO2»', so(st.x * 100, 0)]] : [['V', Math.round(st.V) + ' mL'], ['% «NO2»', so(st.x * 100, 0)]],
      dk: () => st.phan === 'nhiet' ? [
        { loai: 'chon', ten: 'Đặt bình vào', v: st.be, ds: Object.entries(BE).map(([k, b]) => [k, b[0]]), dat: nhung, tat: st.bay },
        { loai: 'nut', ten: 'Ghi màu và nhiệt độ', tat: st.bay || !st.be || Math.abs(st.T - BE[st.be][1]) > 1.2 || Math.abs(st.x - x_(273 + st.T)) > .015, lam: () => L.ghi({ be: BE[st.be][0], T: Math.round(st.T), x: Math.round(st.x * 100), mau: { da: 'Vàng nhạt', phong: 'Nâu nhạt', nong: 'Nâu đỏ đậm' }[st.be], ch: { da: 'Chiều thuận', phong: 'Trở về ban đầu', nong: 'Chiều nghịch' }[st.be] }) },
        { loai: 'nut', phu: 1, ten: 'Sang phần nén khí', lam: () => doiPhan('nen'), tat: st.bay },
      ] : [
        { loai: 'hang', ds: [{ loai: 'nut', ten: 'Nén nhanh còn 40 mL', lam: () => nen(40), tat: st.bay || st.V < 100 }, { loai: 'nut', phu: 1, ten: 'Kéo ra 100 mL', lam: () => nen(100), tat: st.bay || st.V === 100 }] },
        { loai: 'nut', phu: 1, ten: 'Về phần nhiệt độ', lam: () => doiPhan('nhiet'), tat: st.bay },
      ],
    };
  },
};
