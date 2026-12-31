import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const PIN = { 'Pin mới': { E: 1.55, r: .65, m: '#c56b34' }, 'Pin cũ': { E: 1.41, r: 2.4, m: '#7f8a8d' } }, R0 = 2;
const dem = (r, p) => r.filter(a => a.p === p).length;
export default {
  dungCu: ['Một pin mới, một pin đã dùng lâu', 'Biến trở con chạy 20 Ω', 'Điện trở bảo vệ R_0 = 2 Ω', 'Ampe kế, vôn kế hiện số', 'Công tắc K, dây nối'],
  buoc: [
    { t: 'Đọc vôn kế khi mạch hở, rồi đóng công tắc K', vat: 'k', ok: s => s.k },
    { t: 'Kéo con chạy tới 5 vị trí khác nhau, mỗi vị trí ghi I và U', vat: 'chay', ok: (s, r) => Object.keys(PIN).some(p => dem(r, p) > 4) },
    { t: 'Thay pin còn lại và đo thêm 5 cặp số liệu', vat: 'pin', ok: (s, r) => Object.keys(PIN).every(p => dem(r, p) > 4) },
  ],
  bang: { cot: [{ k: 'p', ten: 'Nguồn' }, { k: 'I', ten: 'I', dv: 'A', so: 3 }, { k: 'U', ten: 'U', dv: 'V', so: 2 }] },
  doThi: Object.keys(PIN).map(p => ({ ten: `Đường đặc trưng U theo I: ${p.toLowerCase()}`, x: 'I', y: 'U', xl: 'I (A)', yl: 'U (V)', y0: .6, y1: 1.6, x1: .6, fit: 'thang', loc: r => r.filter(a => a.p === p), kq: f => `Cắt trục U tại E = ${so(f.b, 2)} V; độ dốc cho r = ${so(-f.a, 2)} Ω` })),
  ketLuan: [
    { thay: 'Mạch hở, vôn kế chỉ số lớn nhất. Đóng mạch, dòng điện càng lớn thì số chỉ vôn kế càng tụt xuống.', biet: 'Hiệu điện thế hai cực nguồn U = E − Ir. Phần Ir rơi trên điện trở trong; mạch hở (I = 0) thì U = E.', cau: [[3, 'vôn kế chỉ gì khi mạch hở'], [4, 'ý b và ý c']] },
    { thay: 'Các điểm (I; U) nằm trên một đường thẳng đi xuống.', biet: 'Kéo dài đường thẳng tới trục U được suất điện động E, độ dốc (lấy giá trị dương) là điện trở trong r.', cau: [[1, 'đọc E và r từ phương trình'], [2, 'tính r từ hai cặp số liệu']] },
    { thay: 'Đường của pin cũ dốc hơn hẳn đường của pin mới.', biet: 'Pin dùng lâu có điện trở trong tăng nhiều, suất điện động chỉ giảm ít. Vì vậy pin cũ đo vẫn thấy gần 1,5 V mà lắp vào máy lại yếu.', cau: [[1, 'đọc E và r từ phương trình']] },
  ],
  cau: [
    { q: 'Đo một pin được U = 1,5 − 0,8I (U tính bằng V, I tính bằng A). Suất điện động và điện trở trong của pin là', a: ['0,8 V và 1,5 Ω', '1,5 V và 0,8 Ω', '1,5 V và 1,25 Ω', '0,7 V và 0,8 Ω'], d: 1, v: ['Các điểm (I; U) nằm trên một đường thẳng đi xuống.', 'So với U = E − Ir: số hạng tự do là E, hệ số của I là −r.', 'E = 1,5 V, r = 0,8 Ω. Chọn B.'] },
    { q: 'Khi I = 0,2 A thì U = 1,44 V; khi I = 0,5 A thì U = 1,35 V. Điện trở trong của pin là', a: ['0,3 Ω', '0,9 Ω', '2,7 Ω', '3,3 Ω'], d: 0, v: ['Dòng điện tăng thì số chỉ vôn kế giảm.', 'r = −ΔU/ΔI, chính là độ dốc của đường U theo I.', 'r = (1,44 − 1,35)/(0,5 − 0,2) = 0,3 Ω. Chọn A.'] },
    { q: 'Mắc vôn kế có điện trở rất lớn vào hai cực của một pin đang để hở mạch. Vôn kế chỉ', a: ['0 V', 'một nửa suất điện động', 'độ giảm thế trên điện trở trong', 'suất điện động của pin'], d: 3, v: ['Trước khi đóng K, vôn kế chỉ số lớn nhất trong cả buổi đo.', 'Mạch hở I = 0 nên Ir = 0 và U = E.', 'Vôn kế chỉ suất điện động. Chọn D.'] },
    { q: 'Pin có E = 1,5 V, r = 1 Ω nối với điện trở R = 4 Ω. Xét từng ý:', y: [
      ['Cường độ dòng điện trong mạch là 0,3 A.', true, 'I = E/(R + r) = 1,5/5 = 0,3 A.'],
      ['Vôn kế mắc vào hai cực pin chỉ 1,2 V.', true, 'U = E − Ir = 1,5 − 0,3 × 1 = 1,2 V.'],
      ['Giảm R thì số chỉ vôn kế tăng.', false, 'R giảm thì I tăng, Ir tăng nên U = E − Ir giảm.'],
      ['Điện trở bảo vệ mắc nối tiếp giúp mạch không bị đoản mạch khi biến trở về 0.', true, 'Khi biến trở bằng 0 vẫn còn R_0 hạn chế dòng điện.']] },
  ],
  dung(L) {
    const st = { p: 'Pin mới', k: false, R: 12 };
    L.look({ c: [0, 1.55, .4], w: 12.4, h: 6.8, az: .1, el: .4 });
    L.room.board([{ t: 'U = E − I r', s: 130 }]);
    L.add(K.box(10.6, .16, 6.4, K.M.bo(), 0, .08, .3, .07));
    const de = K.group(K.box(1.9, .3, .9, K.plastic('#2b3336'), 0, .15, 0), K.box(.08, .6, .6, K.M.brass(), -.82, .45, 0), K.box(.08, .6, .6, K.M.brass(), .82, .45, 0)); K.at(de, -2.6, .16, 2.4); L.add(de);
    const pins = Object.fromEntries(Object.entries(PIN).map(([n, p]) => { const b = K.battery('1,5 V', p.m); K.at(b, -2.62, .76, 2.4); L.add(b); return [n, b]; }));
    const kk = K.group(K.box(1.3, .18, .7, K.plastic('#e9ebe6'), 0, .09, 0), K.cyl(.08, .3, K.M.brass(), -.45, .3, 0), K.cyl(.08, .3, K.M.brass(), .45, .3, 0)), can = new K.THREE.Group(); can.add(K.box(1.05, .07, .14, K.M.copper(), .5, 0, 0), K.cyl(.09, .34, K.plastic('#c2261a'), .95, .2, 0)); can.position.set(-.45, .42, 0); kk.add(can); K.at(kk, .6, .16, 2.4); L.add(kk); L.vat.k = can;
    const bt = K.group(K.box(.16, .8, .7, K.M.dark(), -1.7, .4, 0), K.box(.16, .8, .7, K.M.dark(), 1.7, .4, 0), K.lie(K.cyl(.26, 3.3, K.plastic('#d9d4c4'), 0, .45, 0)), K.coil(.28, 3.1, 40, .022), K.lie(K.cyl(.05, 3.4, K.M.steel(), 0, .92, 0))); bt.children[3].position.y = .45; const ch = K.group(K.box(.3, .34, .4, K.plastic('#c2261a'), 0, .92, 0), K.box(.08, .24, .1, K.M.brass(), 0, .72, 0)); bt.add(ch); K.at(bt, 2.2, .16, -1.6); L.add(bt); L.vat.chay = ch;
    const r0 = K.group(K.lie(K.cyl(.16, .8, K.plastic('#cfe0e6'), 0, 0, 0)), ...['#c2261a', '#1b1b1b', '#c9a14a'].map((c, i) => K.lie(K.cyl(.165, .07, K.plastic(c), -.2 + i * .18, 0, 0)))); K.at(r0, 3.6, .5, 2.4); const n0 = K.plate('R_0 = 2 Ω', .95, .3); n0.rotation.x = -.9; K.at(n0, 3.6, .26, 2.95); L.add(r0, n0, K.box(.1, .3, .1, K.M.brass(), 3.1, .3, 2.4), K.box(.1, .3, .1, K.M.brass(), 4.1, .3, 2.4));
    const A = K.at(K.digi('AMPE KẾ', ' A', { w: 1.8, h: 1.15, d: .8, led: '#7df0a0' }), -.9, .16, -1.6), U = K.at(K.digi('VÔN KẾ', ' V', { w: 1.8, h: 1.15, d: .8, led: '#7dc8ff' }), -3.7, .16, -1.6); L.add(A.g, U.g);
    const d = '#c2261a', x = '#1f2f3a', n = '#0077ad';
    L.add(K.wire([[-1.75, .6, 2.4], [-1.2, .25, 2.7], [-.3, .22, 2.7], [.15, .55, 2.4]], d), K.wire([[1.05, .55, 2.4], [1.6, .24, 2.7], [2.6, .24, 2.7], [3.1, .4, 2.4]], d), K.wire([[4.1, .4, 2.4], [4.9, .25, 1.6], [4.9, .25, -.6], [3.95, .7, -1.5]], d), K.wire([[.45, .7, -1.5], [.2, .25, -.6], [-.5, .25, -.8], [-.6, .3, -1.18]], x), K.wire([[-1.2, .3, -1.18], [-1.9, .25, -.4], [-4.6, .25, .6], [-4.4, .25, 2.2], [-3.45, .6, 2.4]], x), K.wire([[-3.4, .3, -1.18], [-3, .25, 0], [-1.6, .25, 1.4], [-1.76, .62, 2.3]], n, .024), K.wire([[-4, .3, -1.18], [-4.2, .25, 0], [-3.9, .25, 1.4], [-3.44, .62, 2.3]], n, .024));
    const tinh = () => { const { E, r } = PIN[st.p], I = st.k ? E / (r + R0 + st.R) : 0; return { I, U: E - I * r }; };
    const hat = Array.from({ length: 14 }, () => { const b = K.ball(.05, new K.THREE.MeshBasicMaterial({ color: '#ffd23c' })); b.castShadow = false; b.visible = false; L.add(b); return b; });
    const duong = new K.THREE.CatmullRomCurve3([[-1.75, .72, 2.4], [-.8, .4, 2.75], [.15, .6, 2.4], [1.05, .6, 2.4], [2, .4, 2.75], [3.1, .55, 2.4], [4.1, .55, 2.4], [4.95, .4, 1.4], [4.95, .4, -.6], [3.9, .9, -1.4], [.5, .9, -1.4], [-.1, .4, -.7], [-1.2, .5, -1], [-2.2, .4, -.3], [-4.65, .4, .7], [-4.4, .4, 2.2], [-3.45, .72, 2.4]].map(p => K.vec(...p)));
    let pha = 0;
    const xep = () => { const o = tinh(); A.show(so(o.I, 3)); U.show(so(o.U, 2)); for (const p in pins) pins[p].visible = p === st.p; L.vat.pin = pins[st.p]; can.rotation.z = st.k ? 0 : .75; ch.position.x = -1.45 + st.R / 20 * 2.9; L.touch(); L.ui(); };
    xep();
    L.each.push(dt => { hat.forEach(h => { h.visible = st.k; }); if (!st.k) return false; pha = (pha + dt * tinh().I * .28) % 1; hat.forEach((h, i) => duong.getPointAt((pha + i / hat.length) % 1, h.position)); return true; });
    const dong = () => { st.k = !st.k; snd.click(); xep(); }, dat = v => { st.R = Math.max(0, Math.min(20, Math.round(v * 2) / 2)); xep(); }, doi = v => { st.p = v; xep(); };
    L.on(kk, { tap: dong }, .1); L.on(ch, { drag: p => dat((p.x - 2.2 + 1.45) / 2.9 * 20) }, .3);
    return {
      st, doc: () => { const o = tinh(); return [['I', so(o.I, 3) + ' A'], ['U', so(o.U, 2) + ' V']]; },
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', phu: st.k, ten: st.k ? 'Mở công tắc K' : 'Đóng công tắc K', lam: dong }, { loai: 'nut', ten: 'Ghi I và U', tat: !st.k, lam: () => { const o = tinh(); L.ghi({ p: st.p, I: +(o.I * (1 + (Math.random() - .5) * .01)).toFixed(3), U: +(o.U + (Math.random() - .5) * .012).toFixed(2) }); } }] },
        { loai: 'keo', ten: 'Biến trở R', v: st.R, min: 0, max: 20, buoc: .5, so: 1, dv: 'Ω', dat },
        { loai: 'chon', ten: 'Nguồn điện', v: st.p, ds: Object.keys(PIN).map(p => [p, p]), dat: doi },
      ],
    };
  },
};
