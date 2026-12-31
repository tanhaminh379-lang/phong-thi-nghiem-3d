import * as K from '../lab/kit.js';
import { khoi } from '../lab/hoa.js';
import { so } from '../rich.js';

const NHANH = 5, T_ = (C, T) => 4 / C * 2 ** (-(T - 25) / 10); // 0,10 M ở 25 °C: 40 s
export default {
  dungCu: ['Cốc thủy tinh đặt trên giấy trắng có dấu X', 'Dung dịch «Na2S2O3» 0,05 M; 0,10 M; 0,15 M', 'Dung dịch «H2SO4» 0,5 M', 'Bếp điều nhiệt, nhiệt kế', 'Đồng hồ bấm giây'],
  buoc: [
    { t: 'Ở 25 °C, dùng «Na2S2O3» 0,05 M: trộn, bấm dừng khi không còn thấy dấu X', vat: 'coc', ok: (s, r) => r.some(a => a.C === .05 && a.T === 25) },
    { t: 'Làm lại với 0,10 M và 0,15 M', ok: (s, r) => [.1, .15].every(c => r.some(a => a.C === c && a.T === 25)) },
    { t: 'Giữ 0,10 M, tăng lên 35 °C rồi 45 °C', ok: (s, r) => [35, 45].every(t => r.some(a => a.C === .1 && a.T === t)) },
  ],
  bang: { cot: [{ k: 'C', ten: '«Na2S2O3»', dv: 'M', so: 2 }, { k: 'T', ten: 'Nhiệt độ', dv: '°C', so: 0 }, { k: 't', ten: 't', dv: 's', so: 1 }, { k: 'v', ten: '1/t', dv: 's^{-1}', so: 4 }] },
  doThi: [
    { ten: 'Tốc độ (1/t) theo nồng độ ở 25 °C', x: 'C', y: 'v', xl: 'C (M)', yl: '1/t (s⁻¹)', x1: .17, fit: 'goc', loc: r => r.filter(a => a.T === 25) },
    { ten: 'Tốc độ (1/t) theo nhiệt độ ở 0,10 M', x: 'T', y: 'v', xl: 't (°C)', yl: '1/t (s⁻¹)', x0: 20, x1: 60, cong: { hs: q => q[1] / 2 ** ((q[0] - 25) / 10), f: (x, k) => k * 2 ** ((x - 25) / 10) }, loc: r => r.filter(a => a.C === .1) },
  ],
  ketLuan: [
    { thay: 'Dung dịch đục dần rồi che khuất dấu X.', biet: '«Na2S2O3 + H2SO4 → Na2SO4 + S↓ + SO2↑ + H2O». Lúc dấu X biến mất, lượng sulfur sinh ra lần nào cũng như nhau, nên 1/t cho biết phản ứng nhanh hay chậm.', cau: [[1, 'vì sao dùng 1/t'], [4, 'ý a']] },
    { thay: 'Nồng độ gấp đôi, dấu X biến mất nhanh gấp đôi. 1/t theo nồng độ là đường thẳng qua gốc.', biet: 'Nồng độ tăng thì số va chạm hiệu quả giữa các hạt tăng, tốc độ phản ứng tăng.', cau: [[3, 'giải thích ảnh hưởng của nồng độ'], [4, 'ý c, pha loãng']] },
    { thay: 'Nóng thêm 10 °C thì thời gian chỉ còn khoảng một nửa.', biet: "Hệ số nhiệt độ Van't Hoff: tăng 10 °C, tốc độ tăng γ lần (thường 2 đến 4). Ở đây γ ≈ 2. Hạt chuyển động nhanh hơn, nhiều hạt đủ năng lượng hoạt hoá hơn.", cau: [[2, 'tính thời gian ở nhiệt độ khác']] },
  ],
  cau: [
    { q: 'Vì sao có thể dùng 1/t (t là thời gian tới lúc không thấy dấu X) để so sánh tốc độ phản ứng?', a: ['Vì khi dấu X biến mất, lượng sulfur sinh ra ở các lần đều như nhau', 'Vì t luôn bằng tốc độ phản ứng', 'Vì nồng độ «H2SO4» bằng 0 lúc đó', 'Vì khí «SO2» đã bay hết'], d: 0, v: ['Dấu X biến mất khi dung dịch đục tới cùng một mức.', 'Tốc độ trung bình = lượng chất sinh ra/thời gian. Lượng chất như nhau thì tốc độ tỉ lệ với 1/t.', 'Chọn A.'] },
    { q: 'Ở 25 °C, dấu X biến mất sau 40 s. Phản ứng có γ = 2. Ở 45 °C, thời gian đó là', a: ['5 s', '10 s', '20 s', '80 s'], d: 1, v: ['Mỗi lần tăng 10 °C, thời gian giảm còn khoảng một nửa.', 'Tốc độ tăng γ^{(45−25)/10} = 2^2 = 4 lần.', 't = 40/4 = 10 s. Chọn B.'] },
    { q: 'Tăng nồng độ «Na2S2O3» làm phản ứng nhanh hơn vì', a: ['năng lượng hoạt hoá giảm', 'nhiệt độ của hệ tăng', 'sulfur tan nhiều hơn', 'số va chạm hiệu quả giữa các hạt tăng'], d: 3, v: ['Ở cùng nhiệt độ, dung dịch đặc hơn đục nhanh hơn.', 'Nhiều hạt hơn trong cùng thể tích thì va chạm nhiều hơn. Năng lượng hoạt hoá chỉ giảm khi có chất xúc tác.', 'Chọn D.'] },
    { q: 'Xét thí nghiệm «Na2S2O3» tác dụng với «H2SO4» loãng:', y: [
      ['Chất làm mờ dấu X là sulfur.', true, 'Sulfur không tan, tạo các hạt nhỏ lơ lửng làm dung dịch đục.'],
      ['Dùng cốc rộng hơn (lớp dung dịch mỏng hơn) không làm thay đổi thời gian đo được.', false, 'Lớp dung dịch mỏng thì phải đục hơn mới che được dấu X. Mọi lần đo phải dùng cùng một cốc, cùng thể tích.'],
      ['Thêm nước cất vào dung dịch «Na2S2O3» trước khi trộn thì phản ứng chậm lại.', true, 'Nồng độ giảm nên số va chạm hiệu quả giảm.'],
      ['Khí sinh ra không độc nên có thể ngửi trực tiếp.', false, '«SO2» là khí độc, mùi hắc. Phải làm trong tủ hút hoặc nơi thoáng gió.']] },
  ],
  dung(L) {
    const st = { C: .05, T: 25, chay: false, tron: false, t: 0, het: 80, loi: '' };
    L.look({ c: [.1, .5, .1], w: 8, h: 4.9, az: .12, el: .86 });
    L.room.board([{ t: '«Na2S2O3 + H2SO4 → Na2SO4 + S↓ + SO2↑ + H2O»', s: 60 }]);
    const bep = K.group(K.box(2.7, .4, 2.7, K.plastic('#e9ebe6'), 0, .2, 0, .08), K.cyl(1.15, .06, K.M.iron(), 0, .42, 0)); L.add(bep, K.blob(2.5));
    const giay = K.plate((g, W, H) => { g.fillStyle = '#fffefa'; g.fillRect(0, 0, W, H); g.strokeStyle = '#111'; g.lineWidth = W * .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * .32, H * .32); g.lineTo(W * .68, H * .68); g.moveTo(W * .68, H * .32); g.lineTo(W * .32, H * .68); g.stroke(); }, 2.3, 2.3); giay.rotation.x = -Math.PI / 2; giay.position.y = .46; giay.castShadow = false; L.add(giay);
    const coc = K.beaker(1, 1.5, { ticks: 0 }); K.at(coc, 0, .48, 0); L.add(coc); coc.g.children.at(-1).visible = false; L.vat.coc = coc.g;
    const lo = K.bottle('«H2SO4»', { r: .4, h: 1.15, band: '#c2261a' }), tl = K.bottle('«Na2S2O3»', { r: .4, h: 1.15 }); K.at(lo, -2.5, 0, .5); K.at(tl, -2.6, 0, -.9); L.add(lo, tl);
    const dh = K.at(K.digi('ĐỒNG HỒ', ' s', { w: 1.9, h: 1.1, d: .8 }), 2.6, 0, .7), nk = K.at(K.digi('NHIỆT ĐỘ', ' °C', { w: 1.9, h: 1.1, d: .8, led: '#7dc8ff' }), 2.6, 0, -.9); for (const d of [dh, nk]) { d.g.rotation.x = -.3; d.g.position.y = .15; L.add(d.g); }
    const hoi = khoi(L, { p: [0, 1.9, 0], r: .7, a: .1, co: .7, v: .6, mau: '#fff6c8' });
    const duc = () => { const u = st.t / st.het, k = 1 - Math.exp(-3.2 * u ** 2.4); coc.liq.turb(Math.min(.985, k), '#efe7bd'); };
    const lai = () => { st.chay = st.tron = false; st.t = 0; st.loi = ''; st.het = T_(st.C, st.T) * (.98 + Math.random() * .04); coc.fill = .42; coc.liq.set('#e4eff0', .16); coc.liq.turb(0); dh.show('0,0'); nk.show(String(st.T)); hoi.rate = st.T > 40 ? 3 : 0; L.touch(); L.ui(); };
    lai();
    L.each.push(dt => { if (!st.chay) return false; st.t += dt * NHANH; dh.show(so(st.t, 1)); duc(); if (st.t > st.het * 2.2) { st.chay = false; st.loi = 'Dấu X đã mất từ lâu. Làm lại và bấm sớm hơn.'; } L.ui(); return true; });
    async function tron() { if (st.tron) return; st.tron = true; L.ui(); await K.pour(L, lo, { x: 0, y: 2.05, z: 0 }, k => { coc.fill = .42 + .12 * k; if (k > .3 && !st.chay) st.chay = true; }, { y1: () => .48 + coc.liq.level, use: lo.max * .15 }); }
    const dung = () => { if (st.t < st.het * .72) { st.loi = 'Vẫn còn thấy dấu X, chờ thêm.'; return L.ui(); } st.chay = false; st.loi = ''; const t = +st.t.toFixed(1); L.ghi({ C: st.C, T: st.T, t, v: +(1 / t).toFixed(4) }); st.xong = true; L.ui(); };
    const dat = k => v => { st[k] = v; lai(); };
    return {
      st, doc: () => [['t', so(st.t, 1) + ' s'], ...(st.loi ? [['', st.loi]] : [])],
      dk: () => [
        st.chay ? { loai: 'nut', ten: 'Dừng đồng hồ: không còn thấy dấu X', lam: dung } : st.tron ? { loai: 'nut', phu: 1, ten: 'Rửa cốc, chuẩn bị lần mới', lam: lai } : { loai: 'nut', ten: 'Rót «H2SO4» và bấm giờ', lam: tron },
        { loai: 'chon', ten: 'Nồng độ «Na2S2O3»', v: st.C, ds: [[.05, '0,05 M'], [.1, '0,10 M'], [.15, '0,15 M']], dat: dat('C'), tat: st.chay },
        { loai: 'chon', ten: 'Nhiệt độ', v: st.T, ds: [[25, '25 °C'], [35, '35 °C'], [45, '45 °C'], [55, '55 °C']], dat: dat('T'), tat: st.chay },
      ],
    };
  },
};
