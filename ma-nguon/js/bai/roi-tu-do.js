import * as K from '../lab/kit.js';
import { fall } from '../lab/stage.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const G = 9.79, TOP = 8.9;
export default {
  dungCu: ['Giá đỡ thẳng đứng, thước 80 cm', 'Nam châm điện, trụ thép', 'Cổng quang điện', 'Đồng hồ đo thời gian hiện số', 'Đệm đỡ'],
  buoc: [
    { t: 'Dời cổng quang điện tới s = 0,40 m', vat: 'cong', ok: s => Math.abs(s.s - .4) < .001 || s.da },
    { t: 'Ngắt nam châm cho trụ thép rơi, đọc thời gian t', vat: 'tru', ok: (s, r) => r.length > 0 },
    { t: 'Giữ nguyên s, đo thêm hai lần nữa', ok: (s, r) => r.some(a => r.filter(b => b.s === a.s).length > 2) },
    { t: 'Đổi s sang 0,20 m, 0,60 m, 0,80 m và đo tiếp', vat: 'cong', ok: (s, r) => new Set(r.map(a => a.s)).size > 3 },
  ],
  bang: { cot: [{ k: 's', ten: 's', dv: 'm', so: 2 }, { k: 't', ten: 't', dv: 's', so: 3 }, { k: 't2', ten: 't^2', dv: 's^2', so: 4 }, { k: 'g', ten: 'g', dv: 'm/s^2', so: 2 }], tb: [{ k: 'g', ten: 'g', dv: 'm/s^2', so: 2, chuan: 9.8 }] },
  doThi: [{ ten: 'Quãng đường theo bình phương thời gian', x: 't2', y: 's', xl: 't² (s²)', yl: 's (m)', fit: 'goc', kq: f => `Hệ số góc ${so(f.a, 2)} m/s^2, suy ra g = 2 × ${so(f.a, 2)} = ${so(2 * f.a, 2)} m/s^2` }],
  ketLuan: [
    { thay: 'Rơi 0,20 m mất khoảng 0,20 s, rơi 0,80 m mất khoảng 0,40 s. Quãng đường gấp 4 mà thời gian chỉ gấp 2.', biet: 'Rơi tự do là chuyển động thẳng nhanh dần đều không vận tốc đầu: s = ½gt^2, nên s tỉ lệ với t^2 chứ không tỉ lệ với t.', cau: [[1, 'tìm thời gian rơi khi quãng đường tăng 4 lần']] },
    { thay: 'Trên đồ thị s theo t^2, các điểm nằm sát một đường thẳng đi qua gốc tọa độ.', biet: 'Đường thẳng qua gốc có hệ số góc bằng g/2. Đó là lí do ta tính g = 2s/t^2.', cau: [[2, 'đọc g từ hệ số góc'], [4, 'ý b, tính g từ một lần đo']] },
    { thay: 'Cùng một s mà mỗi lần đo t vẫn lệch vài phần nghìn giây.', biet: 'Phép đo nào cũng có sai số ngẫu nhiên. Đo nhiều lần, lấy trung bình rồi ghi kết quả dạng g = g_{tb} ± Δg.', cau: [[3, 'viết kết quả kèm sai số']] },
  ],
  cau: [
    { q: 'Vật rơi tự do quãng đường s mất thời gian t. Rơi quãng đường 4s, vật mất thời gian', a: ['t√2', '2t', '4t', '16t'], d: 1, v: ['Rơi 0,20 m mất khoảng 0,20 s; rơi 0,80 m (gấp 4) mất khoảng 0,40 s.', 's = ½gt^2 nên t = √(2s/g), tức t tỉ lệ với căn bậc hai của s.', 's tăng 4 lần thì t tăng √4 = 2 lần. Chọn B.'] },
    { q: 'Một nhóm vẽ đồ thị s theo t^2 và được đường thẳng qua gốc có hệ số góc 4,9 m/s^2. Gia tốc rơi tự do đo được là', a: ['2,45 m/s^2', '4,9 m/s^2', '9,8 m/s^2', '19,6 m/s^2'], d: 2, v: ['Các điểm trên đồ thị s theo t^2 thẳng hàng với gốc tọa độ.', 'So s = ½gt^2 với y = ax, trong đó x = t^2, ta có a = g/2.', 'g = 2a = 2 × 4,9 = 9,8 m/s^2. Chọn C.'] },
    { q: 'Ba lần đo cho g bằng 9,75; 9,82 và 9,80 (m/s^2). Kết quả phép đo (chỉ xét sai số ngẫu nhiên) là', a: ['(9,79 ± 0,03) m/s^2', '(9,80 ± 0,07) m/s^2', '(9,82 ± 0,03) m/s^2', '(9,79 ± 0,08) m/s^2'], d: 0, v: ['Đo lại nhiều lần, các giá trị g dao động quanh một số trung bình.', 'Giá trị trung bình là trung bình cộng; sai số ngẫu nhiên là trung bình của các độ lệch |g_{tb} − g_i|.', 'g_{tb} = 9,79; các độ lệch 0,04; 0,03; 0,01 có trung bình khoảng 0,03. Chọn A.'] },
    { q: 'Cổng quang điện đặt cách vị trí thả 0,50 m, đồng hồ chỉ 0,319 s. Xét từng ý:', y: [
      ['Vận tốc ban đầu của trụ thép bằng 0.', true, 'Ngắt điện thì nam châm nhả trụ thép đang đứng yên, nên v_0 = 0.'],
      ['Gia tốc rơi tự do tính được xấp xỉ 9,8 m/s^2.', true, 'g = 2s/t^2 = 2 × 0,50/0,319^2 ≈ 9,8 m/s^2.'],
      ['Vận tốc của trụ thép khi tới cổng quang điện xấp xỉ 1,6 m/s.', false, 'v = gt ≈ 9,8 × 0,319 ≈ 3,1 m/s. Con số 1,6 m/s là tốc độ trung bình s/t.'],
      ['Dùng trụ thép nặng gấp đôi, cùng kích thước thì thời gian rơi giảm một nửa.', false, 'Khi lực cản không đáng kể, mọi vật rơi với cùng gia tốc g, thời gian rơi không phụ thuộc khối lượng.']] },
  ],
  dung(L) {
    const st = { s: .5, bay: false, cham: false, da: false, t: null };
    L.look({ c: [.2, 4.75, 0], w: 7.8, h: 10.6, az: .34, el: .1 });
    L.room.board([{ t: 's = ½ g t^2', s: 116, x: .78 }, { t: 'g = 2s / t^2', s: 94, c: 1, x: .78 }]);
    const gia = K.stand(9.9, { w: 2, d: 1.5 }); L.add(gia);
    const th = K.ruler(8, 0, 80, { vertical: true, w: .42 }); th.rotation.z = -Math.PI / 2; K.at(th, .42, TOP - 4, -.3); L.add(th);
    // nam châm điện
    const nc = K.group(K.cyl(.26, .5, K.M.copper(), 0, .32, 0), K.cyl(.3, .08, K.M.dark(), 0, .58, 0), K.cyl(.3, .08, K.M.dark(), 0, .06, 0), K.cyl(.12, .1, K.M.steel(), 0, 0, 0), K.box(.16, .16, .7, K.M.iron(), 0, .7, -.12)); K.at(nc, 0, TOP + .18, .18); L.add(nc);
    const tru = K.cyl(.13, .34, K.M.steel(), 0, TOP - .04, .18); L.add(tru); L.vat.tru = tru;
    const cong = K.group(K.gate()); const kep = K.box(.24, .24, .5, K.M.iron(), 0, 0, -.45); cong.add(kep); cong.children[0].rotation.y = 0; cong.position.set(0, 0, .18); L.add(cong); L.vat.cong = cong;
    const den = cong.children[0].led;
    L.add(K.box(1.1, .3, 1, K.plastic('#3f6f8f', .95), 0, .29, .35, .1));
    const dh = K.at(K.digi('ĐỒNG HỒ ĐO THỜI GIAN HIỆN SỐ', ' s', { w: 2.3, h: 1.25, d: .9, v: '0,000' }), -2.5, 0, 1.1); dh.g.rotation.y = .3; L.add(dh.g);
    const day1 = K.wire([[-1.6, .5, .8], [-1.1, .1, .4], [-.7, 3, -.4], [-.35, TOP, -.2], [-.18, TOP + .5, .1]], '#c2261a'); L.add(day1);
    let day2; const noi = y => { if (day2) { day2.geometry.dispose(); day2.removeFromParent(); } day2 = K.wire([[-1.6, .4, .9], [-1, .12, .6], [-.7, y * .5, .1], [-.12, y - .3, .1]], '#22303a'); L.add(day2); };
    const datS = v => { st.s = Math.round(v * 20) / 20; cong.position.y = TOP - .21 - st.s * 10 + .0; noi(cong.position.y); if (st.s === .4) st.da = true; L.touch(); L.ui(); };
    datS(.5);
    L.on(cong, { off: () => st.bay, drag: p => datS(Math.min(.8, Math.max(.2, (TOP - .21 - p.y) / 10))) }, .3);
    const bong = Array.from({ length: 9 }, () => { const b = K.mesh(new K.THREE.TorusGeometry(.15, .018, 6, 28), K.plastic('#cf3c10')); b.rotation.x = Math.PI / 2; b.visible = false; b.castShadow = false; L.add(b); return b; });
    async function tha() {
      if (st.bay) return; st.bay = true; bong.forEach(b => b.visible = false); snd.click(); L.ui();
      const S = st.s, T = Math.sqrt(2 * S / G), day = TOP - .04, sanY = .62, Td = Math.sqrt(2 * (day - sanY) / 10 / G), doc = T * (1 + (Math.random() - .5) * .009);
      L.speed = st.cham ? .1 : 1; let n = 1, qua = false;
      await L.tw(Td, (k, u) => {
        const t = u * Td, d = .5 * G * t * t * 10; tru.position.y = day - d;
        if (st.cham && n < 9 && t >= n * .045) { bong[n - 1].position.set(0, day - .5 * G * (n * .045) ** 2 * 10, .18); bong[n - 1].visible = n * .045 < Td; n++; }
        if (!qua) dh.show(so(Math.min(t, doc), 3));
        if (!qua && t >= T) { qua = true; dh.show(so(doc, 3)); st.t = doc; den.material.color.set('#38d06a'); snd.note(1760, .07, .06); }
      }, k => k);
      L.speed = 1; tru.position.y = sanY; snd.hit(240, .5, .12, 1);
      L.ghi({ s: S, t: +doc.toFixed(3), t2: +(doc.toFixed(3) ** 2).toFixed(4), g: +(2 * S / doc.toFixed(3) ** 2).toFixed(2) });
      await L.wait(.9); den.material.color.set('#ff3b30');
      await L.tw(.8, k => { tru.position.y = sanY + (day - sanY) * k; tru.position.z = .18 + Math.sin(k * Math.PI) * .9; });
      st.bay = false; snd.click(); L.ui();
    }
    L.on(tru, { off: () => st.bay, tap: tha }, .25);
    return {
      st, doc: () => [['s', so(st.s, 2) + ' m'], ...(st.t ? [['t', so(st.t, 3) + ' s']] : [])],
      dk: () => [
        { loai: 'keo', ten: 'Quãng đường rơi s', v: st.s, min: .2, max: .8, buoc: .05, so: 2, dv: 'm', dat: datS, tat: st.bay },
        { loai: 'nut', ten: 'Ngắt nam châm', lam: tha, tat: st.bay },
        { loai: 'bat', ten: 'Quay chậm 10 lần', v: st.cham, dat: v => { st.cham = v; L.ui(); } },
      ],
    };
  },
};
