import * as K from '../lab/kit.js';
import { mang, xe, cong } from './dem-khi.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const G = 9.8, Y = 4.9, X0 = -3.2, S = .4;
const nhieu = (r, k, g) => { const n = {}; for (const a of r) (n[a[k]] ||= new Set()).add(a[g]); return Math.max(0, ...Object.values(n).map(s => s.size)); };
export default {
  dungCu: ['Máng đệm khí và bơm khí', 'Xe trượt 200 g có tấm chắn sáng', '5 quả nặng, mỗi quả 10 g', 'Gia trọng 50 g', 'Ròng rọc nhẹ, dây nối', 'Hai cổng quang cách nhau 0,40 m', 'Đồng hồ đo thời gian hiện số'],
  buoc: [
    { t: 'Treo 1 quả nặng rồi thả xe', vat: 'xe', ok: (s, r) => r.length > 0 },
    { t: 'Chuyển dần quả nặng từ xe sang móc treo: 2, 3, 4, 5 quả', vat: 'moc', ok: (s, r) => nhieu(r, 'M', 'F') > 3 },
    { t: 'Giữ nguyên số quả treo, đặt thêm gia trọng lên xe rồi thả', ok: (s, r) => nhieu(r, 'F', 'M') > 2 },
  ],
  bang: { cot: [{ k: 'F', ten: 'F', dv: 'N', so: 3 }, { k: 'M', ten: 'm hệ', dv: 'kg', so: 2 }, { k: 't', ten: 't', dv: 's', so: 3 }, { k: 'a', ten: 'a', dv: 'm/s^2', so: 2 }, { k: 'FM', ten: 'F/m', dv: 'm/s^2', so: 2 }] },
  doThi: [
    { ten: 'Gia tốc theo lực kéo (cùng khối lượng)', x: 'F', y: 'a', xl: 'F (N)', yl: 'a (m/s²)', fit: 'goc', loc: r => r.filter(a => a.M === r.at(-1).M), kq: f => `Hệ số góc ${so(f.a, 2)} kg^{-1}, nghịch đảo của khối lượng ${so(1 / f.a, 3)} kg` },
    { ten: 'Gia tốc theo nghịch đảo khối lượng (cùng lực kéo)', x: 'nM', y: 'a', xl: '1/m (kg⁻¹)', yl: 'a (m/s²)', fit: 'goc', loc: r => r.filter(a => a.F === r.at(-1).F), kq: f => `Hệ số góc ${so(f.a, 3)} N, đúng bằng lực kéo` },
  ],
  ketLuan: [
    { thay: 'Khối lượng cả hệ giữ nguyên, lực kéo gấp 2, gấp 3 thì gia tốc cũng gấp 2, gấp 3. Đồ thị a theo F là đường thẳng qua gốc.', biet: 'Gia tốc tỉ lệ thuận với lực tác dụng: a ~ F.', cau: [[1, 'tính gia tốc khi đổi lực'], [2, 'ý nghĩa của hệ số góc']] },
    { thay: 'Lực kéo giữ nguyên, đặt thêm gia trọng thì xe tăng tốc chậm hơn. Đồ thị a theo 1/m cũng là đường thẳng qua gốc.', biet: 'Gia tốc tỉ lệ nghịch với khối lượng: a ~ 1/m. Khối lượng càng lớn, mức quán tính càng lớn, vật càng khó đổi vận tốc.', cau: [[4, 'ý c, tăng khối lượng gấp đôi']] },
    { thay: 'Cột a và cột F/m trong bảng gần như bằng nhau ở mọi lần đo.', biet: 'Định luật 2 Newton: a = F/m. Lực kéo cả hệ là trọng lượng của quả nặng treo, nên m phải là khối lượng của cả xe và quả nặng.', cau: [[3, 'vì sao chuyển quả nặng từ xe sang móc'], [4, 'ý a, tính gia tốc cả hệ']] },
  ],
  cau: [
    { q: 'Lực kéo 0,2 N làm hệ xe có gia tốc 0,8 m/s^2. Giữ khối lượng hệ, tăng lực kéo lên 0,5 N thì gia tốc là', a: ['0,32 m/s^2', '1,25 m/s^2', '2,0 m/s^2', '4,0 m/s^2'], d: 2, v: ['Treo thêm quả nặng thì gia tốc tăng đúng theo số quả.', 'Khối lượng không đổi thì a tỉ lệ thuận với F.', 'F tăng 2,5 lần nên a = 2,5 × 0,8 = 2,0 m/s^2. Chọn C.'] },
    { q: 'Đồ thị gia tốc a theo lực F của một vật là đường thẳng qua gốc. Hệ số góc của đường này bằng', a: ['khối lượng m của vật', 'lực ma sát tác dụng lên vật', 'gia tốc rơi tự do g', 'nghịch đảo 1/m của khối lượng'], d: 3, v: ['Các điểm đo a theo F nằm trên một đường thẳng qua gốc.', 'a = F/m = (1/m)·F, có dạng y = kx với k = 1/m.', 'Hệ số góc là 1/m. Đường càng dốc, vật càng nhẹ. Chọn D.'] },
    { q: 'Khi tăng lực kéo, vì sao phải chuyển quả nặng từ xe sang móc treo mà không lấy quả nặng mới ở ngoài?', a: ['Để giữ nguyên khối lượng cả hệ', 'Để giảm ma sát giữa xe và máng', 'Để dây luôn nằm ngang', 'Để xe chạy đều'], d: 0, v: ['Khi chuyển quả nặng, tổng khối lượng xe và quả nặng ở cột m không đổi.', 'Muốn biết a phụ thuộc F thế nào thì phải giữ m không đổi, chỉ thay đổi một đại lượng mỗi lần.', 'Chuyển quả nặng trong hệ làm F đổi mà m giữ nguyên. Chọn A.'] },
    { q: 'Hệ xe và quả nặng có khối lượng 0,25 kg, trong đó quả nặng treo 0,02 kg. Lấy g = 10 m/s^2, bỏ qua ma sát. Xét từng ý:', y: [
      ['Gia tốc của hệ là 0,8 m/s^2.', true, 'F = 0,02 × 10 = 0,2 N; a = F/m = 0,2/0,25 = 0,8 m/s^2.'],
      ['Tắt đệm khí thì gia tốc đo được sẽ lớn hơn.', false, 'Tắt đệm khí thì ma sát tăng, hợp lực nhỏ đi nên gia tốc giảm.'],
      ['Đặt thêm 0,25 kg lên xe thì gia tốc còn 0,4 m/s^2.', true, 'Khối lượng gấp đôi, lực kéo không đổi nên gia tốc còn một nửa.'],
      ['Khi hệ đang chuyển động, lực căng dây bằng đúng trọng lượng 0,2 N của quả nặng.', false, 'Quả nặng đang đi xuống nhanh dần nên P − T = m_{q}a. T = 0,2 − 0,02 × 0,8 = 0,184 N, nhỏ hơn 0,2 N.']] },
  ],
  dung(L) {
    const st = { q: 1, gt: 0, bay: false, a: null, t: null };
    L.look({ c: [.3, 3.3, 0], w: 15.8, h: 8.6, az: .2, el: .13 });
    L.room.board([{ t: 'a = F / m', s: 130 }]);
    L.add(mang(Y));
    const x1 = xe('#c8622d'); x1.position.set(X0 - .62, Y + .06, 0); L.add(x1); L.vat.xe = x1;
    const c1 = cong(X0, Y), c2 = cong(X0 + S * 10, Y); L.add(c1, c2);
    const rr = K.cyl(.32, .1, K.M.alu(), 7.1, Y + .42, 0); rr.rotation.x = Math.PI / 2; L.add(rr, K.box(.5, .1, .1, K.M.iron(), 6.85, Y + .42, -.12), K.box(.1, .1, .3, K.M.iron(), 7.1, Y + .42, 0));
    const moc = new K.THREE.Group(), qua = Array.from({ length: 5 }, (_, i) => { const w = K.cyl(.24, .16, K.M.brass(), 0, -.5 - i * .18, 0); moc.add(w); return w; }); moc.add(K.cyl(.02, .5, K.M.steel(), 0, -.22, 0)); L.add(moc); L.vat.moc = moc;
    const mDay = K.plastic('#3b4a4e'), dn = K.cyl(.014, 1, mDay), dd = K.cyl(.014, 1, mDay); dn.geometry.rotateZ(Math.PI / 2); L.add(dn, dd);
    const dh = K.at(K.digi('THỜI GIAN GIỮA HAI CỔNG', ' s', { w: 2.5, h: 1.3, d: .9, v: '0,000' }), -4.4, 0, 2); dh.g.rotation.y = .16; L.add(dh.g, K.wire([[-4.4, .4, 1.6], [-4, .1, 1], [-3.4, 2, .9], [X0, Y - .1, .8]], '#22303a'), K.wire([[-4, .4, 1.6], [-1, .1, 1.4], [.3, 2, 1], [X0 + 4, Y - .1, .8]], '#22303a'));
    const may = K.group(K.box(1.5, 1.1, 1.1, K.plastic('#3f6f8f'), 0, .55, 0, .1), K.plate('BƠM KHÍ', 1.1, .3, { bg: '#3f6f8f', c: '#fff' })); may.children[1].position.set(0, .7, .56); K.at(may, -8.2, 0, -.6); L.add(may, K.tube([[-8.2, 1.1, -.6], [-8.2, 2.8, -.6], [-7.6, Y + .2, -.2], [-6.75, Y + .3, 0]], .13, K.plastic('#dfe6e4')));
    const Mh = () => .25 + st.gt * .05;
    const noi = d => { const y0 = Y + .74, x = x1.position.x + .62; dn.position.set((x + 7.1) / 2, y0, 0); dn.scale.x = 7.1 - x; moc.position.set(7.42, 3.95 - d, 0); dd.position.set(7.42, (Y + .42 + moc.position.y) / 2, 0); dd.scale.y = Y + .42 - moc.position.y; rr.rotation.y = -d / .32; };
    const xep = () => { qua.forEach((w, i) => w.visible = i < st.q); x1.dat(5 - st.q + st.gt); x1.qua.forEach((w, i) => w.scale.setScalar(i < st.gt ? 1.5 : 1)); x1.position.x = X0 - .62; noi(0); L.touch(); L.ui(); };
    xep();
    async function tha() {
      if (st.bay) return; st.bay = true; L.ui(); c2.den(0);
      const F = st.q * .01 * G, M = Mh(), a = F / M, T = Math.sqrt(2 * S / a), Td = Math.min(T * 1.25, Math.sqrt(2 * .36 / a) * 1.05), am = snd.fizz(1200); am.set(.5); let ok = false; c1.den(1);
      const Tm = T * (1 + (Math.random() - .5) * .012);
      await L.tw(Math.max(T + .02, Td), (k, u) => { const t = u * Math.max(T + .02, Td), d = Math.min(3.62, a * t * t * 5); x1.position.x = X0 - .62 + Math.min(4.6, a * t * t * 5); noi(d); if (!ok) dh.show(so(Math.min(t, Tm), 3)); if (!ok && t >= T) { ok = true; dh.show(so(Tm, 3)); c2.den(1); snd.note(1760, .07, .06); } }, k => k);
      snd.hit(300, .35, .1, 1); am.stop();
      const t = +Tm.toFixed(3); st.t = t; st.a = 2 * S / t / t;
      L.ghi({ F: +F.toFixed(3), M: +M.toFixed(2), t, a: +st.a.toFixed(2), FM: +(F / M).toFixed(2), nM: 1 / M });
      await L.wait(.7); const x = x1.position.x; await L.tw(.9, k => { x1.position.x = x + (X0 - .62 - x) * k; noi((x1.position.x - X0 + .62) * .787); }); xep(); c1.den(0); c2.den(0); st.bay = false; L.ui();
    }
    L.on(x1, { off: () => st.bay, tap: tha });
    L.on(moc, { off: () => st.bay, tap: () => { st.q = st.q % 5 + 1; snd.glass(); xep(); } }, .3);
    return {
      st, doc: () => [['F', so(st.q * .01 * G, 3) + ' N'], ['m', so(Mh(), 2) + ' kg'], ...(st.a ? [['a', so(st.a, 2) + ' m/s^2']] : [])],
      dk: () => [
        { loai: 'nut', ten: 'Thả xe', lam: tha, tat: st.bay },
        { loai: 'keo', ten: 'Số quả nặng treo ở móc', v: st.q, min: 1, max: 5, buoc: 1, dv: 'quả', dat: v => { st.q = v; xep(); }, tat: st.bay },
        { loai: 'keo', ten: 'Gia trọng 50 g đặt thêm trên xe', v: st.gt, min: 0, max: 3, buoc: 1, dv: 'quả', dat: v => { st.gt = v; xep(); }, tat: st.bay },
      ],
    };
  },
};
