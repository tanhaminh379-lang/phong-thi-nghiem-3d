import * as K from '../lab/kit.js';
import { Puff } from '../lab/fx.js';
import { so } from '../rich.js';

const CHAT = { 'Nước': { c: 4180, m: '#dff0f4', a: .28 }, 'Ethanol': { c: 2440, m: '#eef4e6', a: .22 }, 'Dầu ăn': { c: 1970, m: '#efc64a', a: .55 } };
const NHANH = 40; // 1 giây xem = 40 giây thí nghiệm
export default {
  dungCu: ['Nhiệt lượng kế có vỏ xốp, nắp gắn dây đun và que khuấy', 'Nguồn điện', 'Oát kế có đồng hồ đo thời gian', 'Cảm biến nhiệt độ', 'Cân điện tử', 'Nước, ethanol, dầu ăn'],
  buoc: [
    { t: 'Chọn khối lượng nước và công suất, rồi bật nguồn', vat: 'nguon', ok: (s, r) => s.on || r.length > 0 },
    { t: 'Để máy tự ghi nhiệt độ mỗi phút, đủ 5 phút', ok: (s, r) => r.some(a => a.chat === 'Nước' && a.tau >= 300) },
    { t: 'Thay nước bằng dầu ăn hoặc ethanol cùng khối lượng, đun lại', ok: (s, r) => r.some(a => a.chat !== 'Nước' && a.tau >= 300) },
  ],
  bang: { cot: [{ k: 'chat', ten: 'Chất' }, { k: 'm', ten: 'm', dv: 'kg', so: 2 }, { k: 'P', ten: 'P', dv: 'W', so: 1 }, { k: 'tau', ten: 'τ', dv: 's', so: 0 }, { k: 'T', ten: 't', dv: '°C', so: 1 }, { k: 'c', ten: 'c', dv: 'J/(kg.K)', so: 0 }],
    tb: [{ k: 'c', ten: 'c', dv: 'J/(kg.K)', so: 0, loc: r => r.filter(a => a.chat === r.at(-1).chat && a.tau >= 120), chuan: r => CHAT[r.at(-1).chat].c }] },
  doThi: [{ ten: 'Nhiệt độ theo thời gian (lần đun cuối)', x: 'tau', y: 'T', xl: 'τ (s)', yl: 't (°C)', y0: 20, fit: 'thang', loc: r => r.filter(a => a.lan === r.at(-1).lan), kq: (f, r) => { const a = r.at(-1); return `Độ dốc ${so(f.a, 4)} °C/s, suy ra c = P/(m × độ dốc) = ${so(a.P / a.m / f.a, 0)} J/(kg.K)`; } }],
  ketLuan: [
    { thay: 'Nhiệt độ tăng đều đặn, các điểm trên đồ thị t theo τ nằm trên một đường thẳng.', biet: 'Dây đun cấp nhiệt đều: Q = Pτ. Nước nhận nhiệt: Q = mcΔt. Hai vế bằng nhau nên Δt tỉ lệ với τ.', cau: [[1, 'tính c từ P, τ, m, Δt'], [4, 'ý a và ý b']] },
    { thay: 'Cùng khối lượng, cùng công suất, dầu ăn nóng lên nhanh gấp đôi nước.', biet: 'Nhiệt dung riêng c là nhiệt lượng cần để 1 kg chất nóng thêm 1 K. Chất có c lớn thì nóng chậm và nguội cũng chậm.', cau: [[2, 'so hai đường đun nóng'], [4, 'ý c, tăng khối lượng']] },
    { thay: 'Kết quả c đo được thường lớn hơn giá trị trong bảng một chút.', biet: 'Một phần nhiệt lượng Pτ làm nóng bình, dây đun và tỏa ra ngoài. Ta tính như thể nước nhận hết, nên c tính ra bị lớn hơn thật.', cau: [[3, 'nguyên nhân sai số']] },
  ],
  cau: [
    { q: 'Đun 0,20 kg nước bằng dây đun công suất 21 W trong 200 s, nhiệt độ tăng 5,0 °C. Bỏ qua hao phí, nhiệt dung riêng của nước là', a: ['840 J/(kg.K)', '2 100 J/(kg.K)', '4 200 J/(kg.K)', '21 000 J/(kg.K)'], d: 2, v: ['Đun càng lâu, nhiệt độ càng tăng đều.', 'Pτ = mcΔt, suy ra c = Pτ/(mΔt).', 'c = 21 × 200/(0,20 × 5,0) = 4 200 J/(kg.K). Chọn C.'] },
    { q: 'Đun hai chất lỏng cùng khối lượng bằng hai dây đun cùng công suất. Đường nhiệt độ theo thời gian của chất X dốc hơn chất Y. So sánh nhiệt dung riêng:', a: ['c_X > c_Y', 'c_X = c_Y', 'c_X < c_Y', 'không so sánh được'], d: 2, v: ['Đường của dầu ăn dốc hơn đường của nước.', 'Độ dốc = Δt/τ = P/(mc), tỉ lệ nghịch với c.', 'Dốc hơn nghĩa là c nhỏ hơn. Chọn C.'] },
    { q: 'Nguyên nhân nào làm giá trị c đo được lớn hơn giá trị thật?', a: ['Một phần nhiệt làm nóng bình và tỏa ra môi trường', 'Công suất ghi được nhỏ hơn công suất thật', 'Khối lượng nước ghi được lớn hơn thật', 'Nước được khuấy đều'], d: 0, v: ['Cột c trong bảng thường lớn hơn 4 180 J/(kg.K) một chút.', 'c = Pτ/(mΔt). Nhiệt bị thất thoát thì Δt nhỏ đi, c tính ra lớn lên.', 'Hao phí nhiệt là nguyên nhân. Chọn A.'] },
    { q: 'Đun 0,15 kg nước bằng dây đun 21 W, lấy c = 4 200 J/(kg.K), bỏ qua hao phí. Xét từng ý:', y: [
      ['Để nước nóng thêm 10 °C cần nhiệt lượng 6 300 J.', true, 'Q = mcΔt = 0,15 × 4 200 × 10 = 6 300 J.'],
      ['Thời gian đun là 5 phút.', true, 'τ = Q/P = 6 300/21 = 300 s = 5 phút.'],
      ['Tăng khối lượng nước gấp đôi thì sau cùng thời gian, nhiệt độ tăng gấp đôi.', false, 'Δt = Pτ/(mc), m gấp đôi thì Δt còn một nửa.'],
      ['Độ tăng nhiệt độ 10 °C ứng với 283 K.', false, 'Độ chia của hai thang bằng nhau nên độ tăng 10 °C chính là 10 K.']] },
  ],
  dung(L) {
    const st = { chat: 'Nước', m: .15, P: 20, on: false, tau: 0, T: 25, dl: [], lan: Date.now() };
    L.look({ c: [.1, 1.9, 0], w: 9.8, h: 6.2, az: .2, el: .2 });
    L.room.board([{ t: 'Q = P τ = m c Δt', s: 110 }, { t: 'c = Pτ / (mΔt)', s: 90, c: '#f6e27a' }]);
    // nhiệt lượng kế: vỏ xốp cắt một nửa để nhìn vào trong
    const xop = K.mesh(new K.THREE.CylinderGeometry(1.12, 1.02, 2.5, 48, 1, true, 1.95, 3.9), K.plastic('#f4f4ef', .95), 0, 1.35, 0); xop.material.side = K.THREE.DoubleSide; L.add(xop, K.cyl(1.05, .14, K.plastic('#e6e6df', .95), 0, .07, 0), K.blob(1.9));
    const coc = K.beaker(.82, 2.3, { ticks: 5 }); K.at(coc, 0, .16, 0); L.add(coc); coc.g.children.at(-1).visible = false;
    const nap = K.group(K.cyl(1.16, .16, K.plastic('#2f6d8c'), 0, 2.62, 0), K.cyl(.035, 2, K.M.copper(), -.3, 1.72, 0), K.cyl(.035, 2, K.M.copper(), .3, 1.72, 0), K.cyl(.1, .22, K.plastic('#c2261a'), -.3, 2.8, 0), K.cyl(.1, .22, K.plastic('#1f2f3a'), .3, 2.8, 0)); L.add(nap);
    const day = K.coil(.17, .62, 7, .03, new K.THREE.MeshStandardMaterial({ color: '#8d8378', emissive: '#ff4a12', emissiveIntensity: 0, roughness: .5, metalness: .4 })); day.position.set(0, .62, 0); L.add(day);
    const khuay = K.group(K.cyl(.025, 2.9, K.M.steel(), 0, 1.45, 0), K.mesh(new K.THREE.TorusGeometry(.42, .025, 6, 30).rotateX(Math.PI / 2), K.M.steel())); K.at(khuay, -.55, .5, .2); khuay.children[1].position.x = .5; L.add(khuay);
    const que = K.cyl(.045, 2.2, K.M.steel(), .58, 1.75, .25); L.add(que);
    const cb = K.at(K.digi('CẢM BIẾN NHIỆT ĐỘ', ' °C', { w: 1.9, h: 1.15, d: .75, led: '#7dc8ff' }), 2.9, 0, .9), ok_ = K.at(K.digi('OÁT KẾ', ' W', { w: 1.9, h: 1.15, d: .75 }), -3, 0, 1.5), tg = K.at(K.digi('THỜI GIAN', ' s', { w: 1.9, h: 1.15, d: .75, led: '#7df0a0' }), -3, 1.15, 1.5); cb.g.rotation.y = -.25; ok_.g.rotation.y = tg.g.rotation.y = .25; tg.g.children.at(-1).visible = false; L.add(cb.g, ok_.g, tg.g);
    const ng = K.group(K.box(2, 1.5, 1.2, K.plastic('#3f6f8f'), 0, .75, 0, .1), K.plate('NGUỒN ĐIỆN', 1.4, .28, { bg: '#3f6f8f', c: '#fff' }), K.cyl(.22, .12, K.M.dark(), .45, .55, .62)); ng.children[1].position.set(0, 1.15, .61); ng.children[2].rotation.x = Math.PI / 2; const den = K.ball(.08, new K.THREE.MeshBasicMaterial({ color: '#4a2220' }), -.5, .55, .62); den.castShadow = false; ng.add(den); K.at(ng, -3.3, 0, -1.6); ng.rotation.y = .3; L.add(ng); L.vat.nguon = ng;
    L.add(K.wire([[-2.6, .6, -.9], [-1.9, 1.4, -.2], [-1.2, 3.1, .2], [-.3, 2.95, 0]], '#c2261a'), K.wire([[-2.3, .5, -1], [-1.4, 1.6, -.9], [-.2, 3.3, -.5], [.3, 2.95, 0]], '#1f2f3a'), K.wire([[.58, 2.85, .25], [.9, 3.2, .4], [2, 2, .8], [2.6, 1.1, .7]], '#22303a', .025));
    const doi = new Puff('khoi', 60); L.add(doi.mesh);
    const xep = () => { const c = CHAT[st.chat]; coc.liq.set(c.m, c.a); coc.ml = coc.max * (.22 + st.m * 2.2); hien(); L.touch(); L.ui(); };
    const hien = () => { cb.show(so(st.T, 1)); ok_.show(so(st.on ? st.P : 0, 1)); tg.show(String(Math.floor(st.tau))); };
    const lai = () => { st.on = false; st.tau = 0; st.T = 25; st.dl = [[0, 25]]; st.lan = Date.now(); st.ke = 60; den.material.color.set('#4a2220'); day.material.emissiveIntensity = 0; xep(); };
    lai();
    let g = 0;
    L.each.push(dt => {
      if (!st.on) return doi.tick(dt);
      const C = st.m * CHAT[st.chat].c + 14; for (let i = 0; i < 4; i++) { const d = dt * NHANH / 4; st.tau += d; st.T += (st.P - .045 * (st.T - 25)) * d / C; }
      khuay.position.y = .5 + Math.abs(Math.sin(L.t * 2.4)) * .45; g += dt; if (g > .09) { g = 0; doi.spawn({ p: [(Math.random() - .5) * .5, .75, (Math.random() - .5) * .3], v: [(Math.random() - .5) * .15, .55, 0], life: 1.6, size: .3, color: '#ffb27a', a: .16, top: coc.liq.level + .12 }); }
      doi.tick(dt); day.material.emissiveIntensity = Math.min(1.3, st.P / 20); hien();
      if (st.dl.at(-1)[0] + 6 < st.tau) { st.dl.push([st.tau, st.T]); L.ui(); }
      if (st.tau >= st.ke) { const tau = st.ke, T = +(st.T + (Math.random() - .5) * .08).toFixed(1); st.ke += 60; L.ghi({ chat: st.chat, m: st.m, P: st.P, tau, T, c: Math.round(st.P * tau / st.m / (T - 25)), lan: st.lan }); }
      if (st.tau >= 480 || st.T > 78) bat(false); return true;
    });
    const bat = v => { if (v && (st.tau >= 480 || st.T > 78)) lai(); if (v && !st.tau) L.ghi({ chat: st.chat, m: st.m, P: st.P, tau: 0, T: 25, c: null, lan: st.lan }); st.on = v; den.material.color.set(v ? '#38d06a' : '#4a2220'); if (!v) day.material.emissiveIntensity = 0; hien(); L.touch(); L.ui(); };
    L.on(ng, { tap: () => bat(!st.on) });
    return {
      st, doc: () => [['τ', Math.floor(st.tau) + ' s'], ['t', so(st.T, 1) + ' °C']],
      song: { c: { ten: 'Nhiệt độ theo thời gian', xl: 'τ (s)', yl: 't (°C)', x1: 480, y0: 20, y1: 45 }, lay: () => [{ pts: st.dl, line: 1, color: '#cf3c10' }] },
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', phu: st.on, ten: st.on ? 'Tắt nguồn' : st.tau ? 'Đun tiếp' : 'Bật nguồn', lam: () => bat(!st.on) }, { loai: 'nut', phu: 1, ten: 'Thay mẫu mới', lam: lai, tat: !st.tau }] },
        { loai: 'chon', ten: 'Chất lỏng', v: st.chat, ds: Object.entries(CHAT).map(([k, c]) => [k, k, c.m]), dat: v => { st.chat = v; lai(); }, tat: st.on },
        { loai: 'keo', ten: 'Khối lượng m', v: st.m, min: .1, max: .3, buoc: .05, so: 2, dv: 'kg', dat: v => { st.m = +v.toFixed(2); lai(); }, tat: st.on },
        { loai: 'keo', ten: 'Công suất P', v: st.P, min: 10, max: 30, buoc: 5, dv: 'W', dat: v => { st.P = v; lai(); }, tat: st.on },
      ],
    };
  },
};
