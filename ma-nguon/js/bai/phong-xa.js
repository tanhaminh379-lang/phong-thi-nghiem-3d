import * as K from '../lab/kit.js';
import { Puff } from '../lab/fx.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const { THREE } = K, TS = 5; // một chu kì bán rã diễn ra trong 5 giây xem
const tg = (m, t) => { const x = t * MAU[m][0]; return `${so(x, x > 99 ? 0 : x > 9 ? 1 : 2)} ${MAU[m][1]}`; };
const MAU = { 'Ba-137m': [2.55, 'phút'], 'I-131': [8.02, 'ngày'], 'C-14': [5730, 'năm'] };
const TIA = { 'Tia α': { m: '#d9641c', d: [420, 0, 0, 0] }, 'Tia β': { m: '#0077ad', d: [380, 352, 4, 0] }, 'Tia γ': { m: '#17693f', d: [300, 299, 284, 11] } };
const CHAN = ['Không chắn', 'Tờ giấy', 'Nhôm 5 mm', 'Chì 5 cm'];
export default {
  dungCu: ['Mô hình 1 000 hạt nhân phóng xạ', 'Nguồn phát tia α, β, γ trong hộp chì', 'Ống đếm Geiger - Müller', 'Tờ giấy, tấm nhôm 5 mm, khối chì 5 cm'],
  buoc: [
    { t: 'Chọn một mẫu, chờ lần lượt 1T, 2T, 3T, 4T và xem số hạt còn lại', ok: (s, r) => Object.keys(MAU).some(m => r.filter(a => a.ng === m).length > 4) },
    { t: 'Đổi sang mẫu khác, chờ 2T rồi so hai bảng số', ok: (s, r) => Object.keys(MAU).filter(m => r.filter(a => a.ng === m).length > 2).length > 1 },
    { t: 'Sang phần đâm xuyên: đo tia α khi không chắn và khi chắn tờ giấy', ok: (s, r) => ['Không chắn', 'Tờ giấy'].every(c => r.some(a => a.ng === 'Tia α' && a.dk === c)) },
    { t: 'Đo tia β với tấm nhôm, tia γ với khối chì', ok: (s, r) => r.some(a => a.ng === 'Tia β' && a.dk === CHAN[2]) && r.some(a => a.ng === 'Tia γ' && a.dk === CHAN[3]) },
  ],
  bang: { cot: [{ k: 'ng', ten: 'Mẫu, tia' }, { k: 'dk', ten: 'Thời gian, tấm chắn' }, { k: 'n', ten: 'Số hạt còn, số đếm', so: 0 }] },
  doThi: [{ ten: 'Số hạt nhân còn lại theo thời gian', x: 'tT', y: 'n', xl: 't (tính theo chu kì T)', yl: 'N', x0: 0, x1: 6.2, y1: 1080, cong: { hs: q => q[1] * 2 ** q[0], f: (x, k) => k * 2 ** -x }, loc: r => { const c = r.filter(a => a.tT != null); return c.filter(a => a.lan === c.at(-1).lan); } }],
  ketLuan: [
    { thay: 'Cứ sau mỗi khoảng T, số hạt nhân còn lại giảm còn khoảng một nửa: 1 000, 500, 250, 125…', biet: 'N = N_0.2^{−t/T}. Chu kì bán rã T là hằng số riêng của từng chất, không phụ thuộc lượng chất, nhiệt độ hay áp suất.', cau: [[1, 'số hạt còn lại sau nhiều chu kì'], [2, 'tính tuổi cổ vật'], [4, 'cả bốn ý']] },
    { thay: 'Không đoán được hạt nào phân rã trước. Làm lại từ đầu, con số lệch đi đôi chút.', biet: 'Phóng xạ là quá trình tự phát và ngẫu nhiên. Quy luật giảm một nửa chỉ đúng chính xác khi số hạt rất lớn.', cau: [[4, 'ý c, có thay đổi được T không']] },
    { thay: 'Tờ giấy chặn hết tia α. Tấm nhôm chặn gần hết tia β. Tia γ phải dùng chì dày mới giảm mạnh.', biet: 'Tia α là hạt nhân ^4He, ion hoá mạnh, đâm xuyên yếu. Tia β là electron hoặc positron, đâm xuyên khá. Tia γ là sóng điện từ bước sóng rất ngắn, đâm xuyên mạnh nhất.', cau: [[3, 'tia nào bị giấy chặn']] },
  ],
  cau: [
    { q: 'Iodine-131 có chu kì bán rã khoảng 8 ngày. Lúc đầu mẫu có 1 000 mg iodine-131, sau 24 ngày còn khoảng', a: ['500 mg', '333 mg', '250 mg', '125 mg'], d: 3, v: ['Qua mỗi chu kì, số hạt trong khối mô hình còn một nửa.', 'm = m_0.2^{−t/T} với t/T = 24/8 = 3.', 'm = 1 000/2^3 = 125 mg. Chọn D.'] },
    { q: 'Một mẫu gỗ cổ có lượng carbon-14 bằng 1/4 so với mẫu gỗ mới cùng loại, cùng khối lượng. Chu kì bán rã của carbon-14 là 5 730 năm. Tuổi mẫu gỗ khoảng', a: ['2 865 năm', '5 730 năm', '11 460 năm', '22 920 năm'], d: 2, v: ['Còn 1/4 số hạt đúng lúc đã qua 2T.', '2^{−t/T} = 1/4 = 2^{−2} nên t = 2T.', 't = 2 × 5 730 = 11 460 năm. Chọn C.'] },
    { q: 'Tia phóng xạ nào bị một tờ giấy chặn lại gần như hoàn toàn?', a: ['Tia α', 'Tia β', 'Tia γ', 'Cả ba tia'], d: 0, v: ['Chắn tờ giấy, số đếm của nguồn α tụt về gần 0, của nguồn β và γ gần như không đổi.', 'Hạt α nặng, điện tích +2e, ion hoá mạnh nên mất năng lượng rất nhanh.', 'Tờ giấy chặn được tia α. Chọn A.'] },
    { q: 'Theo dõi một mẫu phóng xạ: lúc đầu có 1 000 hạt nhân, sau 6 giờ còn khoảng 250 hạt nhân. Xét từng ý:', y: [
      ['Chu kì bán rã của chất này là 3 giờ.', true, 'Còn 1/4 nghĩa là đã qua 2T = 6 giờ, T = 3 giờ.'],
      ['Sau 9 giờ còn khoảng 125 hạt nhân.', true, '9 giờ = 3T, còn 1 000/8 = 125 hạt nhân.'],
      ['Đun nóng mẫu thì chu kì bán rã giảm.', false, 'Phóng xạ xảy ra trong hạt nhân, không phụ thuộc nhiệt độ hay áp suất.'],
      ['Trong 3 giờ đầu, khoảng 500 hạt nhân đã phân rã.', true, 'Sau 1T còn 500 nên số đã phân rã cũng là 500.']] },
  ],
  dung(L) {
    const st = { phan: 'T', mau: 'Ba-137m', N: 1000, t: 0, chay: false, tia: 'Tia α', ch: 0, dem: 0, dl: [[0, 1000]], lan: Date.now() };
    const G1 = new THREE.Group(), G2 = new THREE.Group(); L.add(G1, G2);
    // Phần 1: khối 10 × 10 × 10 hạt nhân
    const n = 10, d = .38, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.13, 1), K.plastic('#ffffff', .4), n ** 3), m4 = new THREE.Matrix4(), cs = new THREE.Color('#e0641a'), cp = new THREE.Color('#b9c6c9');
    const vt = i => K.vec((i % n - 4.5) * d, .62 + (Math.floor(i / n) % n) * d, (Math.floor(i / n / n) - 4.5) * d); for (let i = 0; i < n ** 3; i++) im.setMatrixAt(i, m4.setPosition(vt(i))); im.castShadow = true; im.frustumCulled = false;
    const con = new Uint8Array(n ** 3), hop = K.box(4.3, 4.2, 4.3, K.glass('#cfe0dc', .03, .4), 0, 2.4, 0, 0); G1.add(im, hop, K.box(4.6, .26, 4.6, K.M.dark(), 0, .13, 0, .05), K.blob(3.2));
    const dh = K.at(K.digi('SỐ HẠT NHÂN CÒN LẠI', '', { w: 2.4, h: 1.3, d: .8 }), 3.9, 0, 1.3), dt_ = K.at(K.digi('THỜI GIAN', ' T', { w: 2.4, h: 1.3, d: .8, led: '#7df0a0' }), 3.9, 1.3, 1.3); dh.g.rotation.y = dt_.g.rotation.y = -.3; dt_.g.children.at(-1).visible = false; G1.add(dh.g, dt_.g);
    const chop = new Puff('tia', 60); G1.add(chop.mesh);
    // Phần 2: nguồn, tấm chắn, ống đếm
    const chi = K.group(K.box(1.7, 1.9, 1.9, K.plastic('#5d666b', .7), 0, .95, 0, .06)), lo = K.lie(K.cyl(.2, .1, new THREE.MeshBasicMaterial({ color: '#15191b' }), .86, 1.1, 0)), nhan = K.plate((c, W, H) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, W, H); c.fillStyle = '#1b1b1b'; const x = W / 2, y = H / 2, r = W * .42; c.beginPath(); c.arc(x, y, r * .18, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + Math.PI + i * 2.0944; c.beginPath(); c.arc(x, y, r, a - .52, a + .52); c.arc(x, y, r * .3, a + .52, a - .52, true); c.fill(); } }, .8, .8); nhan.position.set(0, 1, .961); chi.add(lo, nhan, K.blob(1.6)); K.at(chi, -3.6, 0, 0); G2.add(chi);
    const ong = K.group(K.lie(K.cyl(.3, 2, K.M.alu(), 1, 0, 0)), K.lie(K.cyl(.33, .1, K.M.dark(), 0, 0, 0))); K.at(ong, 1.4, 1.1, 0); const may = K.at(K.digi('ỐNG ĐẾM GEIGER', '/s', { w: 2.3, h: 1.3, d: .9 }), 3.6, 0, 1.7); may.g.rotation.y = -.25; G2.add(ong, K.box(.3, .8, .5, K.M.iron(), 2.4, .4, 0), K.blob(.7, 2.4, 0), may.g, K.wire([[3.4, 1.1, 0], [3.9, 1, .3], [3.8, .6, 1.2]], '#22303a'));
    const tam = [null, K.box(.02, 1.7, 1.5, K.plastic('#fbfaf2', .95), 0, .95, 0, 0), K.box(.1, 1.7, 1.5, K.M.alu(), 0, .95, 0, .02), K.box(.75, 1.7, 1.5, K.plastic('#6c757a', .6), 0, .95, 0, .04)]; tam.forEach(t => { if (t) { t.position.x = -.75; G2.add(t); } }); G2.add(K.box(1.1, .12, 1.7, K.M.dark(), -.75, .06, 0));
    const hat = new Puff('hat', 90); G2.add(hat.mesh);
    const phanXep = () => { const a = st.phan === 'T'; G1.visible = a; G2.visible = !a; L.look(a ? { c: [1.1, 2.2, 0], w: 9.4, h: 6, az: .5, el: .26 } : { c: [.2, 1.3, .3], w: 11.2, h: 5, az: .2, el: .26 }, .7); L.room.board(a ? [{ t: 'N = N_0 . 2^{−t/T}', s: 72, x: .82 }] : [{ t: 'α   β   γ', s: 120 }]); tam.forEach((t, i) => { if (t) t.visible = i === st.ch; }); L.ui(); };
    const mauHat = () => { for (let i = 0; i < n ** 3; i++) im.setColorAt(i, con[i] ? cs : cp); im.instanceColor.needsUpdate = true; };
    const hien = () => { dh.show(String(st.N)); dt_.show(so(st.t, 1)); };
    const lai = () => { con.fill(1); st.N = 1000; st.t = 0; st.dl = [[0, 1000]]; st.lan = Date.now(); mauHat(); hien(); L.touch(); L.ui(); };
    lai(); L.look({ c: [1.1, 2.2, 0], w: 9.4, h: 6, az: .5, el: .26 }); phanXep();
    const ghiN = () => L.ghi({ ng: st.mau, dk: `${so(st.t, 1)}T = ${tg(st.mau, st.t)}`, n: st.N, tT: st.t, lan: st.lan });
    async function cho(k) {
      if (st.chay) return; if (st.t >= 6) lai(); if (!st.t) ghiN(); st.chay = true; L.ui(); const t0 = st.t; let truoc = 0;
      await L.tw(k * TS, u => { const dT = (u - truoc) * k; truoc = u; const p = 1 - 2 ** -dT; let doi = false; for (let i = 0; i < n ** 3; i++) if (con[i] && Math.random() < p) { con[i] = 0; st.N--; im.setColorAt(i, cp); doi = true; if (Math.random() < .3) { const v = vt(i), w = new THREE.Vector3().randomDirection().multiplyScalar(4); chop.spawn({ p: v.toArray(), v: w.toArray(), life: .5, size: .3, color: '#ffb35c', a: .9 }); } } if (doi) { im.instanceColor.needsUpdate = true; if (Math.random() < .5) snd.tick(); } st.t = t0 + u * k; st.dl.push([st.t, st.N]); hien(); L.ui(); }, q => q);
      st.t = +(t0 + k).toFixed(1); hien(); ghiN(); st.chay = false; L.ui();
    }
    let bu = 0, tic = 0;
    L.each.push(dt => {
      if (st.phan === 'T') return chop.tick(dt);
      const T = TIA[st.tia], di = T.d[st.ch] / T.d[0]; bu += dt * 34; while (bu > 1) { bu--; const lot = Math.random() < di, xa = lot ? 1.35 : -.75 - (st.ch === 3 ? .38 : .05); const g = (Math.random() - .5) * .16; hat.spawn({ p: [-2.7, 1.1, 0], v: [7, g, (Math.random() - .5) * .16], life: (xa + 2.7) / 7, size: st.tia === 'Tia α' ? .17 : .1, color: T.m, a: 1 }); }
      hat.tick(dt); tic += dt * T.d[st.ch] / 22; while (tic > 1) { tic--; snd.tick(); }
      st.dem += dt; if (st.dem > .35) { st.dem = 0; const x = T.d[st.ch]; st.so = Math.max(0, Math.round(x + (Math.random() - .5) * 2.4 * Math.sqrt(x) + (Math.random() < .3 ? 1 : 0))); may.show(String(st.so)); L.ui(); }
      return true;
    });
    return {
      st, doc: () => st.phan === 'T' ? [['t', tg(st.mau, st.t)], ['Còn', st.N], ['Đã phân rã', 1000 - st.N]] : [['Số đếm', (st.so ?? 0) + '/s']],
      get song() { return st.phan === 'T' ? { c: { xl: 't (tính theo T)', yl: 'N', x1: 6, y1: 1050 }, lay: () => [{ pts: st.dl, line: 1, color: '#cf3c10' }] } : null; },
      dk: () => st.phan === 'T' ? [
        { loai: 'hang', ds: [{ loai: 'nut', ten: 'Chờ 1T', lam: () => cho(1), tat: st.chay }, { loai: 'nut', phu: 1, ten: 'Chờ T/2', lam: () => cho(.5), tat: st.chay }, { loai: 'nut', phu: 1, ten: 'Mẫu mới', lam: lai, tat: st.chay || !st.t }] },
        { loai: 'chon', ten: 'Mẫu phóng xạ', v: st.mau, ds: [['Ba-137m', 'Barium-137m, 2,55 phút'], ['I-131', 'Iodine-131, 8,02 ngày'], ['C-14', 'Carbon-14, 5 730 năm']], dat: v => { st.mau = v; lai(); }, tat: st.chay },
        { loai: 'nut', phu: 1, ten: 'Sang phần khả năng đâm xuyên', lam: () => { st.phan = 'X'; phanXep(); }, tat: st.chay },
      ] : [
        { loai: 'nut', ten: 'Ghi số đếm', lam: () => L.ghi({ ng: st.tia, dk: CHAN[st.ch], n: st.so ?? 0 }) },
        { loai: 'chon', ten: 'Nguồn phát', v: st.tia, ds: Object.entries(TIA).map(([k, t]) => [k, k, t.m]), dat: v => { st.tia = v; L.ui(); } },
        { loai: 'chon', ten: 'Tấm chắn', v: st.ch, ds: CHAN.map((c, i) => [i, c]), dat: v => { st.ch = v; tam.forEach((t, i) => { if (t) t.visible = i === v; }); L.touch(); L.ui(); } },
        { loai: 'nut', phu: 1, ten: 'Về phần chu kì bán rã', lam: () => { st.phan = 'T'; phanXep(); } },
      ],
    };
  },
};
