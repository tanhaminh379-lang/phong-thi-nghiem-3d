import * as K from '../lab/kit.js';
import { mang, xe, cong } from './dem-khi.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const Y = 1.5, A0 = -5.4, B0 = .9, W = 1.25, G1 = -2.4, G2 = 4.1, HET = 5.9;
export default {
  dungCu: ['Máng đệm khí', 'Hai xe trượt có tấm chắn sáng rộng 5 cm', 'Gia trọng 100 g', 'Lò xo lá và băng gai dính', 'Hai cổng quang, đồng hồ đo thời gian hiện số'],
  buoc: [
    { t: 'Chọn va chạm đàn hồi, để hai xe bằng khối lượng, đẩy xe 1', vat: 'x1', ok: (s, r) => r.some(a => a.k === 'Đàn hồi' && a.m1 === a.m2) },
    { t: 'Cho xe 2 nặng hơn xe 1 rồi đẩy, xem xe 1 đi hướng nào', ok: (s, r) => r.some(a => a.k === 'Đàn hồi' && a.m2 > a.m1) },
    { t: 'Đổi sang va chạm mềm rồi đẩy', ok: (s, r) => r.some(a => a.k === 'Mềm') },
    { t: 'Đổi khối lượng, tốc độ và làm thêm ít nhất hai lần', ok: (s, r) => r.length > 4 },
  ],
  bang: { cot: [{ k: 'k', ten: 'Va chạm' }, { k: 'm1', ten: 'm_1', dv: 'kg', so: 1 }, { k: 'm2', ten: 'm_2', dv: 'kg', so: 1 }, { k: 'v1', ten: 'v_1', dv: 'm/s', so: 2 }, { k: 'u1', ten: "v_1'", dv: 'm/s', so: 2 }, { k: 'u2', ten: "v_2'", dv: 'm/s', so: 2 }, { k: 'p', ten: 'p trước', dv: 'kg.m/s', so: 3 }, { k: 'q', ten: 'p sau', dv: 'kg.m/s', so: 3 }] },
  doThi: [{ ten: 'Động lượng của hệ sau và trước va chạm', x: 'p', y: 'q', xl: 'p trước (kg.m/s)', yl: 'p sau (kg.m/s)', fit: 'goc', kq: f => `Hệ số góc ${so(f.a, 2)}, gần bằng 1: p sau = p trước` }],
  ketLuan: [
    { thay: 'Hai xe bằng khối lượng, va chạm đàn hồi: xe 1 dừng lại, xe 2 chạy đi với đúng tốc độ của xe 1.', biet: 'Động lượng p = mv đã truyền trọn từ xe 1 sang xe 2. Va chạm đàn hồi giữ nguyên cả động lượng lẫn động năng của hệ.', cau: [[4, 'ý b và ý c']] },
    { thay: 'Đàn hồi hay mềm, nặng hay nhẹ, cột p sau vẫn gần bằng cột p trước.', biet: 'Định luật bảo toàn động lượng: tổng động lượng của hệ kín không đổi. Đệm khí khử ma sát nên hệ hai xe gần như kín theo phương ngang.', cau: [[1, 'tính tốc độ sau va chạm mềm'], [3, 'vai trò của đệm khí']] },
    { thay: 'Va chạm mềm: hai xe dính nhau và chạy chậm hẳn so với xe 1 lúc đầu.', biet: 'Động lượng vẫn bảo toàn nhưng động năng giảm, một phần đã chuyển thành nhiệt và làm biến dạng chỗ dính.', cau: [[2, 'đại lượng nào bảo toàn trong va chạm mềm']] },
  ],
  cau: [
    { q: 'Xe 0,2 kg chạy với tốc độ 0,6 m/s tới dính vào xe 0,4 kg đang đứng yên trên đệm khí. Tốc độ hai xe sau va chạm là', a: ['0,1 m/s', '0,2 m/s', '0,3 m/s', '0,6 m/s'], d: 1, v: ['Hai xe dính nhau chạy cùng tốc độ, p sau gần bằng p trước.', 'Hệ kín: m_1v_1 = (m_1 + m_2)v.', 'v = 0,2 × 0,6/0,6 = 0,2 m/s. Chọn B.'] },
    { q: 'Trong va chạm mềm của một hệ kín, đại lượng nào của hệ được bảo toàn?', a: ['Động năng', 'Vận tốc của từng vật', 'Động năng và động lượng', 'Động lượng'], d: 3, v: ['Hai xe dính nhau chạy chậm hơn, nhưng p sau vẫn gần bằng p trước.', 'Hệ kín luôn bảo toàn động lượng. Va chạm mềm làm một phần động năng chuyển thành nhiệt.', 'Chỉ có động lượng được bảo toàn. Chọn D.'] },
    { q: 'Dùng đệm khí trong thí nghiệm này để', a: ['tăng khối lượng của hai xe', 'làm xe chạy nhanh dần đều', 'hai xe luôn va chạm đàn hồi', 'ma sát rất nhỏ, hệ hai xe gần như là hệ kín'], d: 3, v: ['Trước va chạm, xe 1 chạy gần như thẳng đều trên lớp đệm khí.', 'Động lượng chỉ bảo toàn khi hệ kín, tức ngoại lực cân bằng hoặc không đáng kể.', 'Đệm khí khử gần hết ma sát nên điều kiện hệ kín được thỏa mãn. Chọn D.'] },
    { q: 'Xe 1 (0,3 kg) chạy với tốc độ 0,8 m/s, va chạm đàn hồi trực diện với xe 2 (0,3 kg) đang đứng yên. Xét từng ý:', y: [
      ['Động lượng của hệ trước va chạm là 0,24 kg.m/s.', true, 'p = m_1v_1 = 0,3 × 0,8 = 0,24 kg.m/s, xe 2 đứng yên.'],
      ['Sau va chạm, xe 1 bật ngược lại với tốc độ 0,8 m/s.', false, 'Hai xe bằng khối lượng: xe 1 dừng lại, xe 2 chạy đi với 0,8 m/s.'],
      ['Động năng của hệ trước và sau va chạm bằng nhau.', true, 'Đó là đặc điểm của va chạm đàn hồi: 0,096 J trước và sau.'],
      ['Nếu xe 2 nặng hơn xe 1 thì sau va chạm xe 1 bật ngược lại.', true, "v_1' = (m_1 − m_2)v_1/(m_1 + m_2) mang dấu âm khi m_2 > m_1."]] },
  ],
  dung(L) {
    const st = { k: 'Đàn hồi', m1: .2, m2: .2, v: .6, bay: false, kq: null };
    L.look({ c: [0, 1.9, 0], w: 14.6, h: 6.4, az: .16, el: .2 });
    L.room.board([{ t: 'p = m v', s: 100 }, { t: "m_1v_1 = m_1v_1' + m_2v_2'", s: 90, c: '#f6e27a' }]);
    L.add(mang(Y));
    const a = xe('#c8622d'), b = xe('#2f7fbf'); L.add(a, b); L.vat.x1 = a;
    for (const [x, t, s] of [[a, '1', 1], [b, '2', 1]]) { const p = K.plate(t, .3, .3, { bg: '#fff' }); p.position.set(0, .42, .36); p.rotation.x = -.6; p.castShadow = false; x.add(p); }
    const loxo = K.mesh(new K.THREE.TorusGeometry(.24, .03, 8, 24, Math.PI), K.M.steel(), W / 2 + .02, .42, 0); loxo.rotation.z = -Math.PI / 2; a.add(loxo);
    const gai = [K.box(.06, .4, .4, K.plastic('#3a3431', 1), W / 2 + .03, .4, 0), K.box(.06, .4, .4, K.plastic('#3a3431', 1), -W / 2 - .03, .4, 0)]; a.add(gai[0]); b.add(gai[1]);
    const c1 = cong(G1, Y), c2 = cong(G2, Y); L.add(c1, c2);
    const d1 = K.at(K.digi('CỔNG 1', ' s', { w: 2, h: 1.1, d: .8, v: '0,000' }), -4.6, 0, 2.6), d2 = K.at(K.digi('CỔNG 2', ' s', { w: 2, h: 1.1, d: .8, v: '0,000' }), 3.4, 0, 2.6); L.add(d1.g, d2.g);
    const xep = () => { a.position.set(A0, Y + .06, 0); b.position.set(B0, Y + .06, 0); a.dat(Math.round(st.m1 * 10 - 2) * 2); b.dat(Math.round(st.m2 * 10 - 2) * 2); for (const x of [a, b]) x.qua.forEach(w => w.scale.setScalar(1.35)); loxo.visible = st.k === 'Đàn hồi'; gai.forEach(g => g.visible = st.k === 'Mềm'); L.touch(); L.ui(); };
    xep();
    async function day() {
      if (st.bay) return; st.bay = true; L.ui(); xep(); d1.show('0,000'); d2.show('0,000');
      const { m1, m2, v } = st, mem = st.k === 'Mềm', e = mem ? 0 : .985;
      const u1 = (m1 * v + m2 * -e * v) / (m1 + m2), u2 = (m1 * v + m1 * e * v) / (m1 + m2), am = snd.fizz(1200); am.set(.4); snd.hit(700, .3, .06);
      let xa = A0, xb = B0, va = v, vb = 0, dung = false; const qua = {}, cham = B0 - A0 - W - (mem ? .1 : .24), do_ = [];
      const xet = (g, dh, x0, x1, vv, ten) => { if ((x0 - g) * (x1 - g) < 0 && !qua[ten]) { qua[ten] = 1; g === G1 ? c1.den(1) : c2.den(1); snd.note(1760, .05, .05); dh.show(so(.05 / Math.abs(vv), 3)); L.wait(.3).then(() => { c1.den(0); c2.den(0); }); } };
      await new Promise(xong => { let t = 0; const f = dt => { t += dt; const pa = xa, pb = xb; xa += va * 10 * dt * .5; xb += vb * 10 * dt * .5;
        if (!dung && xb - xa <= W + (mem ? .1 : .24)) { dung = true; va = u1; vb = u2; if (mem) xb = xa + W + .1; snd.hit(mem ? 320 : 1500, .5, .08, 1); }
        if (xb > HET) { xb = HET; vb = 0; } if (mem && dung) xa = xb - W - .1; if (xa < A0 - .3) { xa = A0 - .3; va = 0; } if (!mem && xa > xb - W - .2) xa = xb - W - .2;
        xet(G1, d1, pa, xa, va, dung ? 'a2' : 'a1'); xet(G2, d2, pb, xb, u2, 'b'); if (!mem) xet(G2, d2, pa, xa, va, 'a3');
        a.position.x = xa; b.position.x = xb;
        if (dung && ((xb >= HET && (Math.abs(va) < .02 || xa <= A0 - .3 || xa >= HET - W - .3)) || t > 14)) { L.each.splice(L.each.indexOf(f), 1); xong(); } return true; }; L.each.push(f); });
      am.stop(); const s = () => 1 + (Math.random() - .5) * .014, r = { k: st.k, m1, m2, v1: +(v * s()).toFixed(2), u1: +((Math.abs(u1) < .02 ? 0 : u1) * s()).toFixed(2), u2: +(u2 * s()).toFixed(2) };
      r.p = +(m1 * r.v1).toFixed(3); r.q = +(m1 * r.u1 + m2 * r.u2).toFixed(3); st.kq = r; L.ghi(r);
      await L.wait(.9); st.bay = false; L.ui();
    }
    L.on(a, { off: () => st.bay, tap: day });
    const dat = k => v => { st[k] = +v.toFixed(1); xep(); };
    return {
      st, doc: () => st.kq ? [['p trước', so(st.kq.p, 3)], ['p sau', so(st.kq.q, 3)]] : [],
      dk: () => [
        { loai: 'chon', ten: 'Kiểu va chạm', v: st.k, ds: [['Đàn hồi', 'Đàn hồi (lò xo lá)'], ['Mềm', 'Mềm (băng gai dính)']], dat: v => { st.k = v; xep(); }, tat: st.bay },
        { loai: 'nut', ten: 'Đẩy xe 1', lam: day, tat: st.bay },
        { loai: 'keo', ten: 'Khối lượng xe 1, m_1', v: st.m1, min: .2, max: .5, buoc: .1, dv: 'kg', dat: dat('m1'), tat: st.bay },
        { loai: 'keo', ten: 'Khối lượng xe 2, m_2', v: st.m2, min: .2, max: .5, buoc: .1, dv: 'kg', dat: dat('m2'), tat: st.bay },
        { loai: 'keo', ten: 'Tốc độ đẩy v_1', v: st.v, min: .3, max: 1, buoc: .1, dv: 'm/s', dat: dat('v'), tat: st.bay },
      ],
    };
  },
};
