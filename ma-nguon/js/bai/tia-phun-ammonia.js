import * as K from '../lab/kit.js';
import { Puff } from '../lab/fx.js';
import { rnd, tron } from '../lab/hoa.js';
import { snd } from '../sound.js';

const KHI = {
  NH3: { t: '«NH3»', tan: 1, dt: 'Khoảng 700 lít', pp: '#e61e78', qt: '#2b56d8', kq: 'base' },
  HCl: { t: 'HCl', tan: .97, dt: 'Khoảng 450 lít', qt: '#d8262c', kq: 'acid' },
  O2: { t: '«O2»', tan: .03, dt: 'Khoảng 0,03 lít' },
};
const CT = { pp: ['Phenolphthalein', '#e4eff2', .28], qt: ['Quỳ tím', '#7a4fb0', .5] };
export default {
  dungCu: ['Bình cầu khô chứa đầy khí, úp ngược', 'Nút cao su có ống thủy tinh vuốt nhọn', 'Ống nhỏ giọt chứa nước', 'Chậu nước có phenolphthalein hoặc quỳ tím', 'Giá sắt'],
  buoc: [
    { t: 'Nạp khí ammonia, bóp ống nhỏ giọt cho vài giọt nước vào bình', vat: 'bop', ok: (s, r) => r.some(a => a.k === 'NH3') },
    { t: 'Đổi sang khí oxygen, bóp lại để so sánh', ok: (s, r) => r.some(a => a.k === 'O2') },
    { t: 'Đổi chỉ thị sang quỳ tím, thử với ammonia và với HCl', ok: (s, r) => ['NH3', 'HCl'].every(k => r.some(a => a.k === k && a.c === 'qt')) },
  ],
  bang: { cot: [{ k: 'khi', ten: 'Khí trong bình' }, { k: 'dt', ten: '1 lít nước hòa tan (20 °C)' }, { k: 'ht', ten: 'Hiện tượng' }, { k: 'mau', ten: 'Màu trong bình' }] },
  ketLuan: [
    { thay: 'Chỉ vài giọt nước vào bình ammonia, nước trong chậu đã tự phun lên thành tia mạnh.', biet: '«NH3» tan rất nhiều trong nước (khoảng 700 lít trong 1 lít nước ở 20 °C). Khí tan hết làm áp suất trong bình tụt xuống, áp suất khí quyển đẩy nước từ chậu lên.', cau: [[1, 'nguyên nhân tạo tia phun'], [4, 'ý a, cách thu khí']] },
    { thay: 'Nước không màu lên tới bình thì hóa hồng. Dùng quỳ tím thì hóa xanh.', biet: '«NH3 + H2O ⇌ NH4^+ + OH^-». Phân tử «NH3» nhận proton của nước nên là base (yếu) theo thuyết Brønsted - Lowry.', cau: [[2, 'tính chất của dung dịch ammonia'], [4, 'ý c và ý d']] },
    { thay: 'Bình oxygen không phun. Bình HCl phun mạnh nhưng quỳ tím hóa đỏ.', biet: 'Tia phun chỉ có khi khí tan nhiều. HCl cũng tan rất nhiều nhưng tạo dung dịch acid; «O2» hầu như không tan.', cau: [[3, 'khí nào cũng cho tia phun']] },
  ],
  cau: [
    { q: 'Trong thí nghiệm tia phun, nước phun mạnh lên bình chứa «NH3» vì', a: ['«NH3» nặng hơn không khí', 'nước trong chậu bị đun nóng', '«NH3» phản ứng với oxygen trong bình', '«NH3» tan rất nhiều trong nước làm áp suất trong bình giảm mạnh'], d: 3, v: ['Nước chỉ phun sau khi có vài giọt nước vào bình hòa tan khí.', 'Khí tan hết thì áp suất trong bình nhỏ hơn áp suất khí quyển bên ngoài.', 'Chênh lệch áp suất đẩy nước lên. Chọn D.'] },
    { q: 'Nước chứa phenolphthalein phun vào bình «NH3» thì chuyển hồng. Điều đó chứng tỏ', a: ['dung dịch ammonia có tính base', 'dung dịch ammonia có tính acid', '«NH3» có tính khử mạnh', '«NH3» là khí không màu'], d: 0, v: ['Nước trong chậu không màu, vào tới bình thì hồng.', 'Phenolphthalein chuyển hồng trong môi trường base: «NH3 + H2O ⇌ NH4^+ + OH^-».', 'Chọn A.'] },
    { q: 'Thay «NH3» bằng khí nào thì tia phun vẫn mạnh tương tự?', a: ['«O2»', '«N2»', '«H2»', 'HCl'], d: 3, v: ['Bình «O2» gần như không phun, bình HCl phun mạnh.', 'Muốn có tia phun, khí phải tan rất nhiều trong nước.', 'Trong bốn khí chỉ HCl tan nhiều. Chọn D.'] },
    { q: 'Xét khí ammonia và thí nghiệm tia phun:', y: [
      ['Trong phòng thí nghiệm có thể thu khí «NH3» bằng cách đẩy nước.', false, '«NH3» tan rất nhiều trong nước nên không thu bằng cách đẩy nước.'],
      ['Khi thu «NH3» bằng cách đẩy không khí thì phải úp ngược bình.', true, 'M = 17 g/mol, nhẹ hơn không khí (khoảng 29 g/mol).'],
      ['Thay phenolphthalein bằng quỳ tím thì nước trong bình có màu xanh.', true, 'Dung dịch ammonia có tính base, làm quỳ tím chuyển xanh.'],
      ['Trong phản ứng với nước, «NH3» nhận proton.', true, '«NH3» nhận «H^+» từ «H2O» tạo «NH4^+», là base theo Brønsted - Lowry.']] },
  ],
  dung(L) {
    const st = { k: 'NH3', c: 'pp', bay: false, xong: false, muc: 0 };
    L.look({ c: [.1, 3.5, 0], w: 6.6, h: 7.9, az: .26, el: .1 });
    L.room.board([{ t: '«NH3 + H2O ⇌»', s: 64, x: .92 }, { t: '«NH4^+ + OH^-»', s: 64, c: 1, x: .92 }]);
    L.add(K.stand(7.6, { w: 2.6, d: 2, rz: -1 }));
    const R = 1.15, NECK = .7, binh = K.roundFlask(R, NECK, { n: .24 }), H = binh.H, yN = 3.35; binh.g.rotation.z = Math.PI; K.at(binh, 0, yN + H, 0); L.add(binh);
    const nut = K.cyl(.24, .42, K.M.rubber(), 0, yN + .08, 0, .29); L.add(nut, K.box(.2, .26, .26, K.M.iron(), 0, yN + .35, -1), K.box(.1, .1, .75, K.M.steel(), 0, yN + .35, -.62), K.mesh(new K.THREE.TorusGeometry(.31, .06, 8, 30).rotateX(Math.PI / 2), K.M.iron(), 0, yN + .35, 0));
    const ong = K.cyl(.05, 4.4, K.glass('#c7dbd7', .12, .6), 0, 2.55, 0, .05, 16), dau = K.cyl(.05, .3, K.glass('#c7dbd7', .12, .6), 0, 4.9, 0, .022, 16); L.add(ong, dau); const cot = K.cyl(.034, 1, new K.THREE.MeshStandardMaterial({ transparent: true, opacity: .75, roughness: .1 })); cot.geometry.translate(0, .5, 0); cot.position.y = .4; cot.scale.y = .001; cot.renderOrder = 4; L.add(cot);
    const chau = K.beaker(1.5, 1.35, { ticks: 0 }); chau.liq.level = 1.05; L.add(chau);
    const bop = new K.THREE.Group(), bau = K.mesh(new K.THREE.SphereGeometry(.2, 24, 16), K.plastic('#b5442e', .7)); bau.scale.set(1.3, 1, 1); bau.position.set(1.15, yN - .15, .25); bop.add(bau, K.tube([[.95, yN - .15, .25], [.5, yN - .12, .15], [.16, yN + .1, .06], [.13, yN + .55, .05]], .032, K.glass('#c7dbd7', .2, .6))); L.add(bop); L.vat.bop = bau;
    const nhan = K.plate('NH_3', .8, .4, { bg: '#fff' }); let nhK = null; const giot = new Puff('hat', 420); giot.mesh.renderOrder = 3; L.add(giot.mesh); L.each.push(dt => giot.tick(dt));
    const muc = h => { binh.liq.level = H - h; st.muc = h; binh.liq.g.visible = h > .02; };
    const mauDau = () => CT[st.c], mauCuoi = () => KHI[st.k][st.c] || mauDau()[1];
    const lai = () => { st.xong = false; muc(0); chau.liq.level = 1.05; chau.liq.set(mauDau()[1], mauDau()[2]); cot.scale.y = .001; if (nhK) nhK.removeFromParent(); nhK = K.plate(KHI[st.k].t, .7, .36, { bg: '#fff' }); nhK.position.set(-.95, 5.9, .95); nhK.rotation.y = -.2; L.add(nhK); L.touch(); L.ui(); };
    lai();
    async function lam() {
      if (st.bay || st.xong) return; st.bay = true; L.ui(); const k = KHI[st.k], cd = mauDau()[1], cc = mauCuoi();
      await L.tw(.18, u => bau.scale.set(1.3, 1 - .45 * u, 1)); snd.hit(900, .2, .08); for (let i = 0; i < 8; i++) giot.spawn({ p: [.13, yN + .62, .05], v: [rnd(-.3, .3), rnd(.8, 1.7), rnd(-.3, .3)], life: 1.2, size: .07, color: cd, a: .9, g: -6, bot: yN + .5 }); await L.tw(.3, u => bau.scale.set(1.3, .55 + .45 * u, 1));
      const day = .4 + 4.6 * (k.tan > .5 ? 1 : .16); cot.material.color.set(cd); await L.tw(k.tan > .5 ? 1.1 : 1.6, u => { cot.scale.y = Math.max(.001, (day - .4) * u); });
      if (k.tan > .5) {
        const xi = snd.fizz(1800); xi.set(1.3); let a = 0; const HF = .55 + (2 * R) * .82; binh.liq.set(cc, .72);
        await L.tw(7.5, (q, u) => { a += 1; const lucphun = u < .85 ? 1 - u * .35 : (1 - u) * 4.3; muc(.42 + (HF - .42) * u); chau.liq.level = 1.05 - .62 * u; binh.liq.set(tron(cd, cc, Math.min(1, u * 6)), .72); for (let i = 0; i < 6; i++) { const g = rnd(0, 6.28), s = rnd(.1, .75); giot.spawn({ p: [rnd(-.02, .02), 5.05, rnd(-.02, .02)], v: [Math.cos(g) * s, rnd(2.4, 3.6) * Math.sqrt(Math.max(.05, lucphun)), Math.sin(g) * s], life: 1.5, size: rnd(.05, .12), color: tron(cd, cc, Math.min(1, .35 + u * 6)), a: .92, g: -7, bot: yN + .1 + st.muc }); } xi.set(1.3 * lucphun); }, x => x);
        xi.stop();
      } else await L.wait(.8);
      const hong = { base: { pp: 'Hồng', qt: 'Xanh' }, acid: { pp: 'Không màu', qt: 'Đỏ' } }[k.kq]?.[st.c]; L.ghi({ khi: k.t, k: st.k, c: st.c, dt: k.dt, ht: k.tan > .5 ? 'Nước phun lên thành tia mạnh' : 'Nước chỉ dâng lên một đoạn ngắn', mau: hong || 'Không có nước vào' }); st.bay = false; st.xong = true; L.ui();
    }
    L.on(bau, { off: () => st.bay || st.xong, tap: lam }, .25);
    return {
      st, dk: () => [
        st.xong ? { loai: 'nut', phu: 1, ten: 'Lau khô bình, nạp khí mới', lam: lai } : { loai: 'nut', ten: 'Bóp ống nhỏ giọt', lam, tat: st.bay },
        { loai: 'chon', ten: 'Khí trong bình', v: st.k, ds: [['NH3', 'Ammonia «NH3»'], ['HCl', 'Hydrogen chloride HCl'], ['O2', 'Oxygen «O2»']], dat: v => { st.k = v; lai(); }, tat: st.bay },
        { loai: 'chon', ten: 'Chỉ thị trong chậu nước', v: st.c, ds: Object.entries(CT).map(([k, c]) => [k, c[0], c[1]]), dat: v => { st.c = v; lai(); }, tat: st.bay },
      ],
    };
  },
};
