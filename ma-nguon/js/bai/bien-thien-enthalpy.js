import * as K from '../lab/kit.js';
import { khoi, tron, ketTua } from '../lab/hoa.js';
import { so } from '../rich.js';

// n (mol), m (g dung dịch), H (kJ/mol)
const PU = {
  tr: { ten: 'HCl + NaOH', pt: '«HCl + NaOH → NaCl + H2O»', n: .05, m: 100, H: -57.3, a: '50 mL HCl 1 M', b: 'NaOH', nut: 'Rót 50 mL NaOH 1 M' },
  zn: { ten: 'Zn + CuSO4', pt: '«Zn + CuSO4 → ZnSO4 + Cu↓»', n: .02, m: 100, H: -218.7, a: '100 mL CuSO4 0,2 M', b: 'Zn', nut: 'Đổ bột Zn dư', mau: '#1f7fe0', ha: .62, bot: '#7d868a' },
  am: { ten: 'Hòa tan NH4NO3', pt: '«NH4NO3(s) → NH4^+(aq) + NO3^-(aq)»', n: .1, m: 108, H: 25.7, a: '100 mL nước', b: 'NH4NO3', nut: 'Đổ 8,0 g «NH4NO3»', bot: '#f4f6f6' },
};
// Giản đồ năng lượng, vẽ vừa phần màn hình trông thấy o = [trái, phải, trên, dưới, điểm ảnh/đơn vị]
const bac = (g, font, R, am, o) => {
  const s = Math.max(30, Math.min(56, 17 / o[4])), k = Math.min(1, (o[1] - o[0]) / 940), d = Math.min(230, o[3] - o[2] - s * 1.1), y0 = (o[2] + o[3]) / 2 - d / 2, x = (o[0] + o[1]) / 2, y1 = am ? y0 : y0 + d, y2 = am ? y0 + d : y0, mx = x + 40 * k, h = am ? -1 : 1, mt = Math.min(26, d / 3); if (d < s) return;
  const ke = (a, b, y) => { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); };
  g.strokeStyle = g.fillStyle = '#f4f3ea'; g.lineWidth = 6; ke(x - 230 * k, x - 20 * k, y1); ke(x + 80 * k, x + 250 * k, y2); R(g, 'Chất đầu', x - 250 * k, y1 + s * .34, s, font, 'right'); R(g, 'Sản phẩm', x + 268 * k, y2 + s * .34, s, font, 'left');
  g.strokeStyle = g.fillStyle = '#ffd257'; g.setLineDash([14, 12]); ke(x - 20 * k, x + 80 * k, y1); g.setLineDash([]); g.beginPath(); g.moveTo(mx, y1); g.lineTo(mx, y2 + h * mt); g.stroke(); g.beginPath(); g.moveTo(mx, y2 + h * 5); g.lineTo(mx - mt * .6, y2 + h * mt); g.lineTo(mx + mt * .6, y2 + h * mt); g.fill();
  R(g, `ΔH ${am ? '< 0' : '> 0'}`, x - 125 * k, y1 - h * (d / 2) + s * (am ? .42 : .2), s, font, 'center');
};
export default {
  dungCu: ['Cốc xốp làm nhiệt lượng kế, có nắp', 'Nhiệt kế điện tử', 'Ống đong 50 mL và 100 mL', 'Dung dịch HCl 1 M, NaOH 1 M, «CuSO4» 0,2 M', 'Bột Zn, tinh thể «NH4NO3»'],
  buoc: [
    { t: 'Rót dung dịch NaOH vào dung dịch HCl, xem nhiệt độ', vat: 'lo', ok: (s, r) => r.some(a => a.k === 'tr') },
    { t: 'Đổ bột zinc vào dung dịch «CuSO4»', ok: (s, r) => r.some(a => a.k === 'zn') },
    { t: 'Hòa tan «NH4NO3» vào nước', ok: (s, r) => r.some(a => a.k === 'am') },
  ],
  bang: { cot: [{ k: 'pu', ten: 'Quá trình' }, { k: 'n', ten: 'n', dv: 'mol', so: 3 }, { k: 't1', ten: 't đầu', dv: '°C', so: 1 }, { k: 't2', ten: 't cuối', dv: '°C', so: 1 }, { k: 'Q', ten: 'Q = mcΔt', dv: 'kJ', so: 2 }, { k: 'H', ten: 'ΔH = −Q/n', dv: 'kJ/mol', so: 1 }] },
  ketLuan: [
    { thay: 'Trộn acid với base, hoặc cho zinc vào «CuSO4»: nhiệt độ tăng, ΔH tính ra mang dấu âm.', biet: 'Phản ứng toả nhiệt: hệ giải phóng nhiệt ra ngoài, enthalpy của sản phẩm thấp hơn chất đầu, Δ_rH < 0.', cau: [[1, 'dấu của ΔH và nhiệt độ'], [4, 'ý a']] },
    { thay: 'Hòa tan «NH4NO3», cốc lạnh hẳn đi, ΔH mang dấu dương.', biet: 'Quá trình thu nhiệt: hệ lấy nhiệt của nước xung quanh, Δ_rH > 0. Túi chườm lạnh dùng chính hiện tượng này.', cau: [[3, 'túi chườm lạnh']] },
    { thay: 'Nhiệt độ tăng bao nhiêu còn tùy lượng chất, nhưng chia cho số mol thì ra gần cùng một số.', biet: 'Q = mcΔt là nhiệt lượng dung dịch nhận. Biến thiên enthalpy tính cho 1 mol: ΔH = −Q/n. Cốc xốp vẫn mất chút nhiệt nên |ΔH| đo được hơi nhỏ hơn giá trị chuẩn.', cau: [[2, 'tính ΔH từ độ tăng nhiệt độ'], [4, 'ý b và ý d']] },
  ],
  cau: [
    { q: 'Trộn hai dung dịch thấy nhiệt độ của hỗn hợp tăng. Phản ứng xảy ra', a: ['toả nhiệt, Δ_rH < 0', 'toả nhiệt, Δ_rH > 0', 'thu nhiệt, Δ_rH < 0', 'thu nhiệt, Δ_rH > 0'], d: 0, v: ['HCl gặp NaOH, số trên nhiệt kế tăng.', 'Phản ứng truyền nhiệt cho dung dịch; enthalpy của hệ phản ứng giảm nên Δ_rH < 0.', 'Toả nhiệt, Δ_rH âm. Chọn A.'] },
    { q: 'Trộn 50 mL HCl 1 M với 50 mL NaOH 1 M, nhiệt độ tăng 6,8 °C. Lấy khối lượng dung dịch 100 g, c = 4,18 J/(g.K). Δ_rH của phản ứng là', a: ['−2,84 kJ/mol', '−28,4 kJ/mol', '−56,8 kJ/mol', '+56,8 kJ/mol'], d: 2, v: ['Nhiệt độ tăng khoảng 6 đến 7 °C.', 'Q = mcΔt = 100 × 4,18 × 6,8 ≈ 2 842 J; n = 0,05 mol; ΔH = −Q/n.', 'ΔH = −2,842/0,05 ≈ −56,8 kJ/mol, mang dấu âm vì toả nhiệt. Chọn C.'] },
    { q: 'Túi chườm lạnh chứa «NH4NO3» và nước để riêng. Bóp cho chúng trộn vào nhau thì túi lạnh đi vì quá trình hòa tan', a: ['toả nhiệt ra tay người dùng', 'làm nước đông đặc', 'không kèm theo trao đổi nhiệt', 'thu nhiệt từ nước và vùng da quanh túi'], d: 3, v: ['Hòa tan «NH4NO3», nhiệt độ tụt xuống khoảng 5 °C.', 'Quá trình có ΔH > 0 lấy nhiệt từ xung quanh.', 'Nước và da mất nhiệt nên thấy lạnh. Chọn D.'] },
    { q: 'Cho bột Zn dư vào 100 mL dung dịch «CuSO4» 0,2 M trong cốc xốp. Biết phản ứng có Δ_rH ≈ −219 kJ/mol. Xét từng ý:', y: [
      ['Nhiệt độ của dung dịch tăng.', true, 'Δ_rH < 0 nên phản ứng toả nhiệt, dung dịch nóng lên.'],
      ['Nhiệt lượng toả ra khoảng 4,4 kJ.', true, 'n = 0,1 × 0,2 = 0,02 mol; 0,02 × 219 ≈ 4,4 kJ.'],
      ['Màu xanh của dung dịch đậm dần lên.', false, '«Cu^2+» bị khử thành Cu nên màu xanh nhạt dần.'],
      ['Thay cốc xốp bằng cốc kim loại mỏng thì nhiệt độ cao nhất đo được sẽ thấp hơn.', true, 'Kim loại dẫn nhiệt tốt, nhiệt thất thoát nhanh hơn nên nhiệt độ lên không cao bằng.']] },
  ],
  dung(L) {
    const st = { k: 'tr', T: 25, bay: false, xong: false, t: 0, dl: [], T0: 25 };
    L.look({ c: [0, 1.7, 0], w: 8, h: 5, az: .2, el: .24 });
    const coc = K.beaker(.85, 1.7, { ticks: 0 }); K.at(coc, 0, .15, 0); L.add(coc);
    const xop = K.mesh(new K.THREE.CylinderGeometry(1.08, .98, 1.85, 48, 1, true, 1.9, 4), K.plastic('#f4f4ef', .95), 0, .98, 0); xop.material.side = K.THREE.DoubleSide; L.add(xop, K.cyl(1, .14, K.plastic('#e6e6df', .95), 0, .07, 0), K.blob(1.8));
    const nk = K.at(K.digi('NHIỆT KẾ', ' °C', { w: 2, h: 1.2, d: .8, led: '#7dc8ff' }), 2.5, 0, .9); nk.g.rotation.y = -.25; const dau = K.cyl(.045, 2.4, K.M.steel(), .4, 1.55, 0); dau.rotation.z = -.16; L.add(nk.g, dau, K.wire([[.6, 2.75, 0], [1.2, 3, .2], [2, 1.8, .5], [2.3, 1.1, .6]], '#22303a', .025));
    let lo, tua; const nhiet = khoi(L, { p: [0, 1.8, 0], r: .8, a: .2, co: .7, v: 1 });
    const lai = () => {
      const p = PU[st.k]; if (lo) lo.g.removeFromParent(); lo = p.bot ? K.bottle(`«${p.b}»`, { r: .42, h: 1.1, powder: 1, color: p.bot, fill: .5 }) : K.bottle(`«${p.b}»`, { r: .42, h: 1.2, fill: .72 }); K.at(lo, -2.5, 0, .6); L.add(lo); L.vat.lo = lo.g; L.on(lo, { off: () => st.bay || st.xong, tap: lam });
      coc.fill = st.k === 'tr' ? .36 : .62; coc.liq.set(p.mau || '#dff0f4', p.ha || .28); coc.liq.sed(0); coc.liq.turb(0); st.T0 = +(25 + (Math.random() - .5) * .8).toFixed(1); st.T = st.T0; st.t = 0; st.dl = [[0, st.T]]; st.xong = false; nk.show(so(st.T, 1)); L.room.board([{ t: p.pt, s: 84 }]); L.touch(); L.ui();
    };
    lai();
    async function lam() {
      if (st.bay || st.xong) return; st.bay = true; L.ui(); const p = PU[st.k], am = p.H < 0, dT = -p.H * p.n * 1000 / (p.m * 4.18) * (.94 + Math.random() * .03), T0 = st.T0;
      await K.pour(L, lo, { x: 0, y: 1.85, z: 0 }, k => { if (st.k === 'tr') coc.fill = .36 + .33 * k; }, { y1: () => .15 + coc.liq.level, color: p.bot, a: p.bot ? 1 : .8, use: lo.max * .3, sec: 1.1, refill: false });
      if (st.k === 'zn') ketTua(L, coc, { mau: '#a4502c', cao: .22, dam: .35, con: 0, sec: 6 }); if (st.k === 'am') ketTua(L, coc, { mau: '#eef3f3', cao: .1, dam: .4, con: 0, sec: 2 }).then(() => L.tw(2, k => coc.liq.sed(.1 * (1 - k))));
      nhiet.mau = am ? '#ff9a5c' : '#8fd0ff'; nhiet.v = am ? 1.1 : -.5; nhiet.p[1] = am ? 1.75 : 2.3; nhiet.rate = 10;
      await L.tw(7, (k, u) => { st.t = u * 180; st.T = T0 + dT * (1 - Math.exp(-u * 7)) * (1 - .05 * u); nk.show(so(st.T, 1)); st.dl.push([st.t, st.T]); if (st.k === 'zn') coc.liq.set(tron('#1f7fe0', '#dff0f4', Math.min(1, u * 1.5)), .62 - .36 * Math.min(1, u * 1.5)); if (u > .6) nhiet.rate = 0; L.ui(); }, q => q);
      const t2 = +Math[am ? 'max' : 'min'](...st.dl.map(d => d[1])).toFixed(1), Q = p.m * 4.18 * (t2 - T0) / 1000; L.ghi({ pu: `«${p.ten}»`, k: st.k, n: p.n, t1: T0, t2, Q: +Q.toFixed(2), H: +(-Q / p.n).toFixed(1) });
      L.room.board([{ ve: (g, W, H, c, R, o) => bac(g, c, R, am, o) }]); st.bay = false; st.xong = true; L.ui();
    }
    return {
      st, doc: () => [['Nhiệt độ', so(st.T, 1) + ' °C'], ['Thay đổi', (st.T >= st.T0 ? '+' : '') + so(st.T - st.T0, 1) + ' °C']],
      song: { c: { xl: 'thời gian (s)', yl: 't (°C)', x1: 180, y0: 16, y1: 38 }, lay: () => [{ pts: st.dl, line: 1, color: '#0077ad' }] },
      dk: () => [
        st.xong ? { loai: 'nut', phu: 1, ten: 'Rửa cốc, làm lại', lam: lai } : { loai: 'nut', ten: PU[st.k].nut, lam, tat: st.bay },
        { loai: 'chon', ten: 'Quá trình', v: st.k, ds: Object.entries(PU).map(([k, p]) => [k, `«${p.ten}»`]), dat: v => { st.k = v; lai(); }, tat: st.bay },
      ],
    };
  },
};
