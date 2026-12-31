import * as K from '../lab/kit.js';
import { sui, khoi, rnd } from '../lab/hoa.js';
import { flame, Puff } from '../lab/fx.js';
import { snd } from '../sound.js';

const { THREE } = K, HONG = '#e0287a';
// sec: thời gian phản ứng (giây xem); muc 0..5
const KL = {
  Li: { ten: 'Lithium', m: '#c9ccd0', noi: 1, sec: 7, muc: 3, ht: 'Nổi, sủi bọt đều, tan dần', mau: 'Hồng', pt: '«2Li + 2H2O → 2LiOH + H2↑»' },
  Na: { ten: 'Sodium', m: '#d9d6cf', noi: 1, sec: 5, muc: 4, chay: 1, ht: 'Nóng chảy thành giọt tròn, chạy trên mặt nước', mau: 'Hồng đậm', pt: '«2Na + 2H2O → 2NaOH + H2↑»' },
  K: { ten: 'Potassium', m: '#cfcfd8', noi: 1, sec: 3.4, muc: 5, chay: 1, lua: 1, ht: 'Bốc cháy lửa tím, chạy rất nhanh, nổ lách tách', mau: 'Hồng đậm', pt: '«2K + 2H2O → 2KOH + H2↑»' },
  Mg: { ten: 'Magnesium', m: '#b9bfc3', sec: 6, muc: 1, ht: 'Gần như không thấy gì', mau: 'Không đổi', htN: 'Sủi bọt nhỏ, chậm', mauN: 'Hồng rất nhạt', pt: '«Mg + 2H2O → Mg(OH)2 + H2↑»' },
  Al: { ten: 'Aluminium', m: '#dfe3e6', sec: 4, muc: 0, ht: 'Không thấy hiện tượng', mau: 'Không đổi', pt: 'Al có lớp «Al2O3» bền bảo vệ' },
};
const co = (r, k, n) => r.some(a => a.k === k && (!n || a.nc === n));
export default {
  dungCu: ['Chậu thủy tinh đựng nước có vài giọt phenolphthalein', 'Kẹp gắp, kính chắn', 'Mẩu Li, Na, K bằng hạt đậu xanh', 'Dải Mg, lá Al', 'Nước lạnh, nước nóng'],
  buoc: [
    { t: 'Thả mẩu sodium vào nước lạnh', vat: 'kep', ok: (s, r) => co(r, 'Na') },
    { t: 'Thả dải magnesium vào nước lạnh, rồi thử lại với nước nóng', ok: (s, r) => co(r, 'Mg', 'Lạnh') && co(r, 'Mg', 'Nóng') },
    { t: 'Thả lá aluminium, so với sodium và magnesium', ok: (s, r) => co(r, 'Al') },
    { t: 'Thử lithium và potassium, xếp thứ tự mức độ mãnh liệt', ok: (s, r) => co(r, 'Li') && co(r, 'K') },
  ],
  bang: { cot: [{ k: 'kl', ten: 'Kim loại' }, { k: 'nc', ten: 'Nước' }, { k: 'ht', ten: 'Hiện tượng' }, { k: 'mau', ten: 'Màu dung dịch' }] },
  ketLuan: [
    { thay: 'Sodium chạy trên mặt nước và tan rất nhanh. Magnesium chỉ sủi chậm trong nước nóng. Aluminium không thấy phản ứng.', biet: 'Trong một chu kì, từ trái sang phải, điện tích hạt nhân tăng, bán kính nguyên tử giảm, nguyên tử khó nhường electron hơn: tính kim loại giảm dần Na > Mg > Al.', cau: [[1, 'xếp thứ tự tính kim loại']] },
    { thay: 'Lithium sủi đều, sodium nóng chảy và chạy, potassium bốc cháy.', biet: 'Trong một nhóm A, từ trên xuống, số lớp electron và bán kính tăng, electron hoá trị dễ tách ra hơn: tính kim loại tăng dần Li < Na < K.', cau: [[2, 'giải thích vì sao K mạnh hơn Na']] },
    { thay: 'Nước có phenolphthalein chuyển hồng, có khí bay ra.', biet: 'Kim loại nhường electron cho nước, sinh ra base và khí hydrogen: «2M + 2H2O → 2MOH + H2↑» (M là kim loại nhóm IA).', cau: [[3, 'tính thể tích khí hydrogen'], [4, 'cả bốn ý']] },
  ],
  cau: [
    { q: 'Dãy nào xếp các kim loại theo chiều tính kim loại giảm dần?', a: ['Mg, Al, Na', 'Na, Al, Mg', 'Al, Mg, Na', 'Na, Mg, Al'], d: 3, v: ['Na phản ứng mãnh liệt với nước lạnh, Mg chỉ phản ứng chậm với nước nóng, Al không thấy phản ứng.', 'Na, Mg, Al cùng chu kì 3. Trong một chu kì, tính kim loại giảm dần từ trái sang phải.', 'Na > Mg > Al. Chọn D.'] },
    { q: 'Potassium phản ứng với nước mãnh liệt hơn sodium vì nguyên tử K', a: ['có bán kính lớn hơn, dễ nhường electron hoá trị hơn', 'có nhiều electron hoá trị hơn', 'có độ âm điện lớn hơn', 'có ít lớp electron hơn'], d: 0, v: ['K bốc cháy trên mặt nước còn Na chỉ nóng chảy và chạy.', 'K ở dưới Na trong nhóm IA, có nhiều hơn một lớp electron nên bán kính lớn hơn, hạt nhân giữ electron ngoài cùng yếu hơn.', 'K dễ nhường electron hơn nên tính kim loại mạnh hơn. Chọn A.'] },
    { q: 'Cho 0,46 g Na vào nước dư. Thể tích khí «H2» thu được ở 25 °C, 1 bar (24,79 L/mol) là', a: ['123,95 mL', '224 mL', '247,9 mL', '495,8 mL'], d: 2, v: ['Mẩu Na tan hết, sủi khí không màu.', '«2Na + 2H2O → 2NaOH + H2»: 2 mol Na cho 1 mol «H2».', 'n_{Na} = 0,02 mol nên n = 0,01 mol khí, V = 0,01 × 24,79 = 0,2479 L. Chọn C.'] },
    { q: 'Thả một mẩu Na vào cốc nước có phenolphthalein. Xét từng ý:', y: [
      ['Mẩu Na nổi vì có khối lượng riêng nhỏ hơn nước.', true, 'Khối lượng riêng của Na khoảng 0,97 g/cm^3. Khí hydrogen thoát ra còn đẩy mẩu Na chạy trên mặt nước.'],
      ['Dung dịch chuyển sang màu xanh.', false, 'Phenolphthalein chuyển hồng trong dung dịch base. Quỳ tím mới chuyển xanh.'],
      ['Số oxi hoá của Na tăng từ 0 lên +1.', true, 'Na nhường 1 electron: Na → «Na^+» + 1e. Na là chất khử.'],
      ['Có thể bảo quản Na bằng cách ngâm trong nước.', false, 'Na phản ứng với nước nên phải ngâm trong dầu hoả.']] },
  ],
  dung(L) {
    const st = { kl: 'Na', nc: 'Lạnh', bay: false, hong: 0, ban: false };
    L.look({ c: [0, 1.9, .2], w: 7.2, h: 5.6, az: .22, el: .33 });
    L.room.board([{ t: KL.Na.pt, s: 84 }]);
    const chau = K.beaker(1.45, 1.9, { ticks: 0 }); chau.liq.set('#dcecef', .3); chau.liq.level = 1.35; L.add(chau); const Y = 1.35;
    const lo = {}; Object.entries(KL).forEach(([k, m], i) => { const b = K.bottle(k, { r: .34, h: .85, powder: 1, brown: m.noi, color: m.m, fill: .5, band: '#0077ad' }); K.at(b, -2.7 + (i > 2 ? 4.6 : 0) + (i % 3) * (i > 2 ? .85 : .0), 0, i > 2 ? -1.5 : -1.7 + i * .95); L.add(b); lo[k] = b; L.on(b, { tap: () => chon(k) }); });
    const kep = K.group(K.box(.05, 1.9, .1, K.M.steel(), -.09, 1, 0, .02), K.box(.05, 1.9, .1, K.M.steel(), .09, 1, 0, .02), K.box(.24, .16, .12, K.M.steel(), 0, 1.95, 0, .03)); kep.children[0].rotation.z = -.05; kep.children[1].rotation.z = .05;
    const vien = new THREE.Group(), khoiV = K.box(.26, .22, .24, K.metal('#d9d6cf', .5), 0, 0, 0, .05), cau = K.ball(.16, K.metal('#dfe1e6', .16)); vien.add(khoiV, cau); const cam = new THREE.Group(); cam.add(kep, vien); cam.rotation.z = -.35; cam.position.set(1.4, 3.1, .5); L.add(cam); L.vat.kep = vien;
    const lua = flame(.75, 1.2); lua.set('#a060e8', '#f0dcff', '#7a4cff'); lua.on = false; L.add(lua.mesh); L.each.push(dt => lua.tick(dt));
    const bot = sui(L, chau, { y0: 1.2, r: .12, co: .06, n: 110 }), hoi = khoi(L, { p: [0, Y, 0], r: .1, a: .28, co: .42, v: 1 }), vet = new Puff('khoi', 120); L.add(vet.mesh); vet.mesh.renderOrder = 3; const tia = new Puff('hat', 60); L.add(tia.mesh); L.each.push(dt => vet.tick(dt) | tia.tick(dt));
    const nuocNong = khoi(L, { p: [0, Y + .1, 0], r: 1.1, a: .16, co: .8, v: .6, life: 2.6 });
    const xepVien = () => { const m = KL[st.kl]; khoiV.visible = true; cau.visible = false; khoiV.scale.set(...(m.noi ? [1, 1, 1] : [1.9, .22, 1])); khoiV.material.color.set(m.m); cam.add(vien); vien.position.set(0, 0, 0); vien.rotation.set(0, 0, 0); vien.scale.setScalar(1); vien.visible = true; };
    const mauNuoc = h => { st.hong = h; chau.liq.set(new THREE.Color('#dcecef').lerp(new THREE.Color(HONG), Math.min(1, h * 1.25)), .3 + h * .5); };
    const thay = () => { mauNuoc(0); chau.liq.top(0); st.ban = false; nuocNong.rate = st.nc === 'Nóng' ? 9 : 0; xepVien(); L.touch(); L.ui(); };
    const chon = k => { if (st.bay) return; st.kl = k; L.room.board([{ t: KL[k].pt, s: 84 }]); thay(); };
    thay();
    async function tha() {
      if (st.bay) return; if (st.ban) thay(); st.bay = true; L.ui(); const k = st.kl, m = KL[k], nong = st.nc === 'Nóng', p0 = cam.position.clone();
      await L.tw(.7, u => { cam.position.lerpVectors(p0, K.vec(.15, Y + .35, .2), u); cam.rotation.z = -.35 * (1 - u); });
      L.root.attach(vien); const q0 = vien.position.clone(); L.tw(.7, u => { cam.position.lerpVectors(K.vec(.15, Y + .35, .2), p0, u); cam.rotation.z = -.35 * u; });
      const day = m.noi ? Y : .14; await L.tw(m.noi ? .15 : .7, u => { vien.position.set(q0.x, q0.y + (day - q0.y) * u, q0.z); vien.rotation.z = m.noi ? 0 : u * 2; }); snd.note(500, .12, .06);
      const hieu = k === 'Al' ? 0 : k === 'Mg' ? (nong ? .22 : .02) : m.muc / 5, xi = snd.fizz(k === 'K' ? 2500 : 4200); xi.set(hieu * 1.4);
      if (m.chay) { cau.visible = true; khoiV.visible = false; } if (m.lua) lua.on = true;
      bot.rate = m.noi ? 26 + m.muc * 12 : k === 'Mg' ? (nong ? 34 : 1.2) : 0; bot.y0 = m.noi ? Y - .28 : .2; bot.r = m.noi ? .12 : .25; hoi.rate = m.noi ? 6 + m.muc * 4 : 0; let v = 0;
      await L.tw(m.sec, (_, u) => {
        if (m.noi) { const a = u * m.sec * (m.lua ? 3.6 : m.chay ? 2.3 : .5), r = m.chay ? .95 : .3, x = Math.sin(a * 1.31 + .4) * r * Math.cos(a * .37), z = Math.cos(a) * r; vien.position.set(x, Y + .03, z); const s = Math.max(.04, 1 - u * .97); vien.scale.setScalar(s); bot.x = x; bot.z = z; hoi.p[0] = x; hoi.p[2] = z; lua.mesh.position.set(x, Y + .04, z); lua.U.uK.value = .5 + s * .5;
          if ((v += 1) % 2 === 0) vet.spawn({ p: [x, Y - .06, z], v: [rnd(-.1, .1), -rnd(.12, .4), rnd(-.1, .1)], life: 2.2, size: .5, color: HONG, a: .5, grow: 1.4, bot: .1 });
          if (m.lua && Math.random() < .12) { tia.spawn({ p: [x, Y + .1, z], v: [rnd(-1.4, 1.4), rnd(1, 2.6), rnd(-1.4, 1.4)], life: .6, size: .06, color: '#ffd9a0', a: 1, g: -6 }); snd.hit(2600, .15, .02); } }
        else { vien.position.y = day; if (hieu > .1 && (v += 1) % 9 === 0) vet.spawn({ p: [vien.position.x + rnd(-.2, .2), .25, vien.position.z + rnd(-.2, .2)], v: [0, .12, 0], life: 2.4, size: .4, color: HONG, a: .22, grow: 1.2, top: Y - .1 }); }
        mauNuoc(hieu * (m.noi ? .3 + .7 * u : u * .55)); xi.set(hieu * 1.4 * (1 - u * .5));
      }, q => q);
      if (m.lua) { snd.boom(); for (let i = 0; i < 26; i++) tia.spawn({ p: [vien.position.x, Y + .1, vien.position.z], v: [rnd(-2.6, 2.6), rnd(1.5, 4), rnd(-2.6, 2.6)], life: .8, size: .08, color: '#e6c8ff', a: 1, g: -8 }); }
      xi.stop(); bot.rate = hoi.rate = 0; lua.on = false; if (m.noi) vien.visible = false; st.ban = true;
      const mg = k === 'Mg' && nong; L.ghi({ kl: `${m.ten} (${k})`, nc: st.nc, ht: mg ? m.htN : m.ht, mau: mg ? m.mauN : m.mau, k }); st.bay = false; L.ui();
    }
    L.on(vien, { off: () => st.bay || st.ban, tap: tha }, .4);
    return {
      st, dk: () => [
        { loai: 'nut', ten: `Thả ${KL[st.kl].ten.toLowerCase()} vào nước`, lam: tha, tat: st.bay },
        { loai: 'chon', ten: 'Kim loại', v: st.kl, ds: Object.keys(KL).map(k => [k, k]), dat: chon, tat: st.bay },
        { loai: 'chon', ten: 'Nước', v: st.nc, ds: [['Lạnh', 'Nước lạnh'], ['Nóng', 'Nước nóng']], dat: v => { st.nc = v; thay(); }, tat: st.bay },
      ],
    };
  },
};
