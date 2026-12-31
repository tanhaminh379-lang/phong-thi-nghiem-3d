import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const Y0 = 8.7, L0 = 2.2, G = 9.8;
const khac = (r, f, g, n) => { const m = {}; for (const a of r) (m[f(a)] ||= new Set()).add(a[g]); return Object.values(m).some(s => s.size >= n); };
export default {
  dungCu: ['Giá treo, thước thẳng', 'Ba lò xo 10, 20, 40 N/m', 'Các quả nặng 50 g', 'Cảm biến khoảng cách nối máy vẽ đồ thị', 'Đồng hồ đo thời gian'],
  buoc: [
    { t: 'Kéo quả nặng xuống rồi thả nhẹ', vat: 'nang', ok: s => s.chay },
    { t: 'Đo thời gian 10 dao động', ok: (s, r) => r.length > 0 },
    { t: 'Đổi biên độ A, giữ m và k, đo lại', ok: (s, r) => khac(r, a => a.m + '/' + a.k, 'A', 2) },
    { t: 'Giữ lò xo, đo với ba khối lượng khác nhau', ok: (s, r) => khac(r, a => a.k, 'm', 3) },
    { t: 'Xem cả ba đường x, v, a trên một đồ thị', ok: s => s.xem === 'ba' },
  ],
  bang: { cot: [{ k: 'm', ten: 'm', dv: 'kg', so: 2 }, { k: 'k', ten: 'k', dv: 'N/m', so: 0 }, { k: 'A', ten: 'A', dv: 'cm', so: 0 }, { k: 't', ten: '10T', dv: 's', so: 2 }, { k: 'T', ten: 'T', dv: 's', so: 3 }, { k: 'T2', ten: 'T^2', dv: 's^2', so: 3 }] },
  doThi: [{ ten: 'Bình phương chu kì theo khối lượng (cùng lò xo)', x: 'm', y: 'T2', xl: 'm (kg)', yl: 'T² (s²)', fit: 'goc', loc: r => r.filter(a => a.k === r.at(-1).k), kq: f => `Hệ số góc ${so(f.a, 2)} s^2/kg, suy ra k = 4π^2/${so(f.a, 2)} = ${so(39.478 / f.a, 1)} N/m` }],
  ketLuan: [
    { thay: 'Kéo quả nặng xa hay gần, 10 dao động vẫn mất chừng ấy thời gian. Quả nặng hơn thì dao động chậm hơn, T^2 theo m là đường thẳng qua gốc.', biet: 'Chu kì con lắc lò xo T = 2π√(m/k) phụ thuộc m và k, không phụ thuộc biên độ.', cau: [[3, 'chu kì khi khối lượng tăng 4 lần'], [4, 'ý d, đổi biên độ']] },
    { thay: 'Lúc đường x cắt trục hoành (vật qua vị trí cân bằng) thì đường v ở đỉnh. Lúc x ở đỉnh (vị trí biên) thì v bằng 0.', biet: 'v = −ωA sin(ωt + φ) sớm pha π/2 so với li độ; tốc độ lớn nhất bằng ωA, đạt được ở vị trí cân bằng.', cau: [[1, 'vận tốc và gia tốc ở vị trí cân bằng'], [4, 'ý b, tốc độ cực đại']] },
    { thay: 'Đường a luôn lộn ngược so với đường x: x ở đỉnh thì a ở đáy.', biet: 'a = −ω^2x: gia tốc ngược pha với li độ và luôn hướng về vị trí cân bằng.', cau: [[2, 'so pha của gia tốc và li độ'], [4, 'ý c, gia tốc cực đại']] },
  ],
  cau: [
    { q: 'Khi vật dao động điều hoà đi qua vị trí cân bằng thì', a: ['tốc độ cực đại, gia tốc bằng 0', 'vận tốc bằng 0, độ lớn gia tốc cực đại', 'tốc độ và độ lớn gia tốc đều cực đại', 'vận tốc và gia tốc đều bằng 0'], d: 0, v: ['Lúc đường x cắt trục hoành, đường v ở đỉnh hoặc đáy còn đường a cũng cắt trục.', 'a = −ω^2x nên x = 0 thì a = 0; |v| lớn nhất bằng ωA tại x = 0.', 'Tốc độ cực đại, gia tốc bằng 0. Chọn A.'] },
    { q: 'Trong dao động điều hoà, gia tốc biến thiên', a: ['cùng pha với li độ', 'trễ pha π/2 so với li độ', 'sớm pha π/2 so với li độ', 'ngược pha với li độ'], d: 3, v: ['Trên đồ thị ba đường, đường a lộn ngược so với đường x.', 'a = −ω^2x, dấu trừ ứng với lệch pha π.', 'Gia tốc ngược pha với li độ. Chọn D.'] },
    { q: 'Giữ nguyên lò xo, tăng khối lượng quả nặng lên 4 lần thì chu kì dao động', a: ['tăng 2 lần', 'không đổi', 'giảm 2 lần', 'tăng 4 lần'], d: 0, v: ['T^2 theo m là đường thẳng qua gốc.', 'T = 2π√(m/k), tức T tỉ lệ với √m.', 'm tăng 4 lần thì T tăng √4 = 2 lần. Chọn A.'] },
    { q: 'Quả nặng 200 g treo vào lò xo 20 N/m, kéo xuống 5 cm rồi thả nhẹ. Xét từng ý:', y: [
      ['Tần số góc của dao động là 10 rad/s.', true, 'ω = √(k/m) = √(20/0,2) = 10 rad/s.'],
      ['Tốc độ lớn nhất của vật là 0,5 m/s.', true, 'v_{max} = ωA = 10 × 0,05 = 0,5 m/s.'],
      ['Gia tốc lớn nhất của vật là 0,5 m/s^2.', false, 'a_{max} = ω^2A = 100 × 0,05 = 5 m/s^2.'],
      ['Kéo xuống 10 cm rồi thả thì chu kì tăng gấp đôi.', false, 'Chu kì không phụ thuộc biên độ, vẫn là 2π/ω ≈ 0,63 s.']] },
  ],
  dung(L) {
    const st = { m: .2, k: 20, A: 5, x: 0, v: 0, chay: false, giu: false, do_: false, xem: 'x', c: 0, T: null }, dao = [];
    let t0 = 0;
    L.look({ c: [.5, 4.6, 0], w: 7.6, h: 10.2, az: .3, el: .08 });
    L.room.board([{ t: 'x = A cos(ωt + φ)', s: 45, x: .18, r: 400 }, { t: 'v = −ωA sin(ωt + φ)', s: 45, x: .18 }, { t: 'a = −ω^2 x', s: 58, c: 1, x: .18 }]);
    L.add(K.stand(9.4, { w: 2, d: 1.6 })); const tay = K.lie(K.cyl(.06, 1.7, K.M.steel(), .7, Y0 + .25, -.3)); L.add(tay, K.box(.22, .26, .26, K.M.iron(), 0, Y0 + .25, -.3), K.cyl(.025, .3, K.M.steel(), 1.35, Y0 + .1, -.3));
    const g = new K.THREE.Group(); g.position.set(1.35, Y0, -.3); L.add(g);
    let lx = null; const nang = new K.THREE.Group(), dia = Array.from({ length: 6 }, (_, i) => { const d = K.cyl(.36, .17, K.M.brass(), 0, -.36 - i * .185, 0); nang.add(d); return d; }); nang.add(K.cyl(.02, .5, K.M.steel(), 0, -.2, 0)); g.add(nang); L.vat.nang = nang;
    const th = K.ruler(6, 0, 60, { w: .4 }); th.rotation.z = -Math.PI / 2; K.at(th, 2.25, Y0 - 4, -.45); L.add(th);
    const kim = K.box(.62, .035, .035, K.plastic('#c2261a'), .5, -.28, .1, 0); nang.add(kim);
    const cb = K.group(K.box(1.1, .5, 1.1, K.plastic('#e9ebe6'), 0, .25, 0), K.cyl(.32, .06, K.M.iron(), 0, .52, 0)); K.at(cb, 1.35, .02, -.1); L.add(cb);
    const vtcb = K.box(1.5, .02, .02, K.plastic('#17693f'), 1.35, 0, .1, 0); L.add(vtcb);
    const dl = () => st.m * G / st.k * 10;
    const doiLx = () => { if (lx) { lx.geometry.dispose(); lx.removeFromParent(); } lx = K.spring(18, .2, st.k === 40 ? .034 : st.k === 20 ? .025 : .018); g.add(lx); };
    const xep = () => { const y = L0 + dl() + st.x * 10; lx.set(y); nang.position.y = -y; dia.forEach((d, i) => { d.visible = i < Math.round(st.m / .05); }); vtcb.position.y = Y0 - L0 - dl() - .28; };
    const lai = () => { st.x = st.v = 0; st.chay = false; dao.length = 0; xep(); L.touch(); L.ui(); };
    doiLx(); xep();
    const tha = A => { st.x = A / 100; st.v = 0; st.chay = true; dao.length = 0; t0 = 0; snd.click(); L.ui(); };
    let luu_ = 0;
    L.each.push(dt => {
      if (!st.chay || st.giu) return false;
      for (let i = 0, h = dt / 8; i < 8; i++) { const a = -st.k / st.m * st.x - st.c * st.v; st.v += a * h; st.x += st.v * h; }
      t0 += dt; luu_ += dt; if (luu_ > .012) { luu_ = 0; dao.push([t0, st.x, st.v, -st.k / st.m * st.x - st.c * st.v]); if (dao.length > 400) dao.shift(); if (dao.length % 4 === 0) L.ui(); }
      xep(); return true;
    });
    async function doT() {
      if (st.do_) return; if (!st.chay) tha(st.A); st.do_ = true; L.ui(); const T = 2 * Math.PI * Math.sqrt(st.m / st.k), t = 10 * T + (Math.random() - .5) * .08; L.speed = Math.max(1, 10 * T / 3.2);
      await L.tw(10 * T, k => { st.dem = Math.min(10, Math.floor(k * 10)); st.tg = t * k; }, k => k); L.speed = 1; st.do_ = false; st.T = t / 10; snd.note(1760, .1, .05);
      L.ghi({ m: st.m, k: st.k, A: st.A, t: +t.toFixed(2), T: +(t / 10).toFixed(3), T2: +((t / 10) ** 2).toFixed(4) });
    }
    L.on(nang, { off: () => st.do_, start() { st.giu = true; st.chay = false; }, drag(p) { const y = Y0 - .65 - p.y - L0 - dl(); st.x = Math.max(-.06, Math.min(.08, y / 10)); st.A = Math.max(1, Math.round(Math.abs(st.x) * 100)); xep(); L.ui(); }, end(e, tap) { st.giu = false; if (tap || Math.abs(st.x) < .004) return tha(st.A); tha(Math.sign(st.x) * st.A); } }, .3);
    const mau = { x: '#cf3c10', v: '#0077ad', a: '#17693f' }, i = { x: 1, v: 2, a: 3 };
    return {
      st, doc: () => [['x', so(st.x * 100, 1) + ' cm'], ['v', so(st.v, 2) + ' m/s'], ...(st.do_ ? [['Đếm', st.dem || 0], ['t', so(st.tg, 2) + ' s']] : st.T ? [['T', so(st.T, 3) + ' s']] : [])],
      get song() { const w = Math.sqrt(st.k / st.m), A = Math.max(.01, st.A / 100), ba = st.xem === 'ba', n = { x: ba ? A : .01, v: ba ? w * A : 1, a: ba ? w * w * A : 1 }, t1 = Math.max(2.4, t0), lay = q => ({ pts: dao.map(d => [d[0], d[i[q]] / n[q]]), line: 1, color: mau[q] }), lim = ba ? 1.15 : { x: 9, v: w * A * 1.2, a: w * w * A * 1.2 }[st.xem];
        return { c: { xl: 't (s)', yl: ba ? 'x (nâu), v (xanh dương), a (xanh lá), chia cho biên độ' : { x: 'x (cm)', v: 'v (m/s)', a: 'a (m/s²)' }[st.xem], x0: Math.max(0, t1 - 4.4), x1: t1, y0: -lim, y1: lim }, lay: () => ba ? ['x', 'v', 'a'].map(lay) : [lay(st.xem)] }; },
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', ten: 'Kéo và thả', lam: () => tha(st.A), tat: st.do_ }, { loai: 'nut', phu: 1, ten: 'Đo 10 dao động', lam: doT, tat: st.do_ }] },
        { loai: 'chon', ten: 'Đồ thị', v: st.xem, ds: [['x', 'Li độ x'], ['v', 'Vận tốc v'], ['a', 'Gia tốc a'], ['ba', 'Cả ba']], dat: v => { st.xem = v; L.ui(); } },
        { loai: 'keo', ten: 'Biên độ A', v: st.A, min: 1, max: 8, buoc: 1, dv: 'cm', dat: v => { st.A = v; tha(v); }, tat: st.do_ },
        { loai: 'keo', ten: 'Khối lượng m', v: st.m, min: .1, max: .3, buoc: .05, so: 2, dv: 'kg', dat: v => { st.m = +v.toFixed(2); lai(); }, tat: st.do_ },
        { loai: 'chon', ten: 'Độ cứng lò xo k', v: st.k, ds: [[10, '10 N/m'], [20, '20 N/m'], [40, '40 N/m']], dat: v => { st.k = v; doiLx(); lai(); }, tat: st.do_ },
      ],
    };
  },
};
