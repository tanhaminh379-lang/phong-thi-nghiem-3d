import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const G = 9.8, X0 = -6, R = .17;
export default {
  dungCu: ['Máy bắn bi có thước đo góc', 'Giá đỡ chỉnh được độ cao', 'Hai viên bi thép', 'Giấy than đánh dấu điểm rơi', 'Thước 140 cm'],
  buoc: [
    { t: 'Đặt góc α = 0° (ném ngang) rồi bắn', vat: 'sung', ok: (s, r) => r.some(a => a.a === 0) },
    { t: 'Bật bi thứ hai rồi bắn ngang, nghe hai bi chạm bàn', ok: s => s.doi },
    { t: 'Giữ nguyên h, đổi tốc độ v_0 rồi bắn ngang', ok: (s, r) => r.some(a => a.a === 0 && r.some(b => b.a === 0 && b.h === a.h && b.v !== a.v)) },
    { t: 'Hạ h về 0, giữ v_0, bắn ở 30°, 45° và 60°', ok: (s, r) => [30, 45, 60].every(g => r.some(a => a.h === 0 && a.a === g)) },
  ],
  bang: { cot: [{ k: 'h', ten: 'h', dv: 'm', so: 2 }, { k: 'a', ten: 'α', dv: '°', so: 0 }, { k: 'v', ten: 'v_0', dv: 'm/s', so: 1 }, { k: 't', ten: 't', dv: 's', so: 3 }, { k: 'L', ten: 'L', dv: 'm', so: 3 }] },
  doThi: [{ ten: 'Tầm xa theo góc bắn (cùng v₀, cùng h với lần bắn cuối)', x: 'a', y: 'L', xl: 'α (°)', yl: 'L (m)', x1: 80, loc: r => { const c = r.at(-1); return r.filter(a => a.v === c.v && a.h === c.h); } }],
  ketLuan: [
    { thay: 'Một bi bắn ngang, một bi thả rơi từ cùng độ cao: hai bi luôn chạm bàn cùng một lúc.', biet: 'Chuyển động ném ngang gồm hai phần độc lập: thẳng đều theo phương ngang và rơi tự do theo phương thẳng đứng. Thời gian rơi t = √(2h/g) chỉ phụ thuộc h.', cau: [[1, 'so thời gian rơi của hai vật'], [4, 'ý a, tính thời gian rơi']] },
    { thay: 'Cùng độ cao, bắn nhanh gấp đôi thì bi rơi xa gấp đôi, thời gian bay không đổi.', biet: 'Tầm xa của vật ném ngang: L = v_0t = v_0√(2h/g).', cau: [[2, 'tầm xa khi đổi độ cao'], [4, 'ý b, tính tầm xa']] },
    { thay: 'Bắn từ mặt bàn: góc 45° xa nhất, góc 30° và 60° rơi vào cùng một chỗ.', biet: 'Tầm xa của vật ném xiên L = v_0^2 sin2α / g, lớn nhất khi 2α = 90°; hai góc phụ nhau cho cùng tầm xa.', cau: [[3, 'tìm góc thứ hai có cùng tầm xa']] },
  ],
  cau: [
    { q: 'Từ cùng một độ cao và cùng một lúc, bi A được ném ngang, bi B được thả rơi. Bỏ qua lực cản của không khí thì', a: ['bi A chạm đất trước', 'bi B chạm đất trước', 'bi nặng hơn chạm đất trước', 'hai bi chạm đất cùng lúc'], d: 3, v: ['Bi bắn ngang và bi thả rơi chạm bàn cùng một tiếng.', 'Theo phương thẳng đứng, cả hai bi đều rơi tự do, t = √(2h/g).', 'Cùng h nên cùng t. Chọn D.'] },
    { q: 'Ném ngang một vật từ độ cao h với tốc độ v_0, tầm xa là L. Ném từ độ cao 4h, vẫn với tốc độ v_0 thì tầm xa là', a: ['L', '2L', '4L', '8L'], d: 1, v: ['Nâng máy bắn lên cao, bi bay lâu hơn nên rơi xa hơn.', 'L = v_0√(2h/g), tức L tỉ lệ với √h.', 'h tăng 4 lần thì L tăng √4 = 2 lần. Chọn B.'] },
    { q: 'Ném xiên từ mặt đất với tốc độ v_0 ở góc 35°. Với cùng v_0, góc nào cho cùng tầm xa?', a: ['45°', '55°', '65°', '70°'], d: 1, v: ['Góc 30° và 60° cho hai vết rơi trùng nhau.', 'L = v_0^2 sin2α / g và sin2α = sin(180° − 2α), nên α và 90° − α cho cùng tầm xa.', '90° − 35° = 55°. Chọn B.'] },
    { q: 'Một bi được bắn ngang từ độ cao 0,45 m với tốc độ 2 m/s, lấy g = 10 m/s^2, bỏ qua lực cản. Xét từng ý:', y: [
      ['Bi chạm bàn sau 0,3 s.', true, 't = √(2h/g) = √(2 × 0,45/10) = 0,3 s.'],
      ['Tầm xa của bi là 0,6 m.', true, 'L = v_0t = 2 × 0,3 = 0,6 m.'],
      ['Lúc chạm bàn, bi có tốc độ 2 m/s.', false, 'v_x = 2 m/s không đổi nhưng v_y = gt = 3 m/s, nên v = √(2^2 + 3^2) ≈ 3,6 m/s.'],
      ['Tăng tốc độ bắn lên 4 m/s thì thời gian rơi vẫn là 0,3 s.', true, 'Thời gian rơi chỉ phụ thuộc độ cao h.']] },
  ],
  dung(L) {
    const st = { h: .4, a: 0, v: 2, hai: false, vec: false, bay: false, doi: false, kq: null }, vet = [];
    L.look({ c: [.9, 2.7, 0], w: 16.4, h: 8.2, az: .18, el: .16 });
    L.room.board([{ t: 'x = v_0 cosα · t', s: 92 }, { t: 'y = h + v_0 sinα · t − ½gt^2', s: 84, c: '#f6e27a' }]);
    L.add(K.at(K.ruler(14, 0, 140, { mm: false, w: .5 }), X0 + 7, .03, 1.5)).rotation.x = -Math.PI / 2;
    const giay = K.box(14.4, .03, 1.7, K.plastic('#fdfdfa', .9), X0 + 7.1, .015, .2, 0); giay.castShadow = false; L.add(giay);
    const cot = K.cyl(.09, 5.6, K.M.steel(), X0 - .55, 2.8, -.25); L.add(K.box(1.3, .16, 1.3, K.M.iron(), X0 - .55, .08, -.25), cot, K.blob(1.1, X0 - .55, -.25));
    const sung = new K.THREE.Group(), nong = K.group(K.lie(K.cyl(.27, 1.5, K.plastic('#2f6d8c'), -.75, 0, 0)), K.lie(K.cyl(.3, .16, K.M.brass(), -.08, 0, 0)), K.lie(K.cyl(.1, .5, K.M.steel(), -1.7, 0, 0)));
    const doGoc = K.plate((c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.strokeStyle = c.fillStyle = '#0d1a22'; c.font = `600 ${W * .09}px Saira`; for (let i = 0; i <= 90; i += 5) { const a = i * Math.PI / 180, r = W * .92, k = i % 15 ? .9 : .84; c.beginPath(); c.moveTo(Math.cos(a) * r, H - Math.sin(a) * r); c.lineTo(Math.cos(a) * r * k, H - Math.sin(a) * r * k); c.stroke(); if (i % 30 === 0) c.fillText(i, Math.cos(a) * r * .7 - 6, H - Math.sin(a) * r * .7 + (i ? 12 : -6)); } }, .95, .95); doGoc.position.set(-.1, .47, -.36);
    sung.add(nong, doGoc, K.box(.3, .5, .5, K.M.iron(), -.55, -.1, -.25)); L.add(sung); L.vat.sung = nong;
    const bi = K.ball(R, K.M.steel()), bi2 = K.ball(R, K.metal('#c9a14a')); L.add(bi, bi2);
    const cham = Array.from({ length: 34 }, () => { const m = K.ball(.055, K.plastic('#cf3c10')); m.castShadow = false; m.visible = false; L.add(m); return m; });
    const vx = K.arrow('#0077ad'), vy = K.arrow('#17693f'); vx.visible = vy.visible = false; L.add(vx, vy);
    let quy = [], xem = 0;
    const mieng = () => K.vec(X0, st.h * 10 + R, 0);
    const xep = () => { const m = mieng(); sung.position.copy(m); nong.rotation.z = st.a * Math.PI / 180; bi.position.copy(m); bi2.visible = st.hai; bi2.position.set(X0 + .1, m.y, .62); L.touch(); L.ui(); };
    xep();
    async function ban() {
      if (st.bay) return; st.bay = true; L.ui(); xep(); cham.forEach(c => c.visible = false); quy = []; snd.hit(500, .4, .09, 1);
      const a = st.a * Math.PI / 180, vX = st.v * Math.cos(a), vY = st.v * Math.sin(a), T = Math.max(.02, (vY + Math.sqrt(vY * vY + 2 * G * st.h)) / G), T2 = Math.sqrt(2 * st.h / G), m = mieng(); let n = 0, d2 = false;
      L.speed = .35;
      await L.tw(T, (k, u) => {
        const t = u * T, x = vX * t, y = st.h + vY * t - G * t * t / 2; bi.position.set(m.x + x * 10, y * 10 + R, 0); bi.rotation.z = -x * 30;
        if (t >= n * .025 && n < 34) { cham[n].position.copy(bi.position); cham[n].visible = true; n++; }
        quy.push([x, Math.max(0, y)]);
        if (st.hai && !d2) { const y2 = Math.max(0, st.h - G * t * t / 2); bi2.position.y = y2 * 10 + R; if (t >= T2) { d2 = true; snd.hit(900, .35, .06); } }
        if (st.vec) { const p = bi.position; vx.set(p, K.vec(p.x + vX * .6, p.y, p.z)); vy.set(p, K.vec(p.x, p.y + (vY - G * t) * .6, p.z)); }
      }, k => k);
      L.speed = 1; snd.hit(1000, .4, .06); vx.visible = vy.visible = false;
      const Lx = +(vX * T * (1 + (Math.random() - .5) * .008)).toFixed(3), tm = +(T * (1 + (Math.random() - .5) * .006)).toFixed(3); st.kq = { L: Lx, t: tm };
      const dau = K.mesh(new K.THREE.CircleGeometry(.13, 20), K.plastic('#22303a')); dau.rotation.x = -Math.PI / 2; dau.position.set(m.x + Lx * 10, .04, 0); dau.castShadow = false; L.add(dau); vet.push(dau); if (vet.length > 8) vet.shift().removeFromParent();
      if (st.hai && st.a === 0) st.doi = true;
      L.ghi({ h: st.h, a: st.a, v: st.v, t: tm, L: Lx });
      await L.tw(.35, k => { bi.position.x = m.x + Lx * 10 + k * vX * .25; bi.position.y = R + Math.sin(k * Math.PI) * .25; });
      xem++; const x = xem; await L.wait(1.1); st.bay = false; if (x === xem) L.ui();
    }
    L.on(nong, { off: () => st.bay, tap: ban }, .2);
    const doi = k => v => { st[k] = v; xep(); };
    return {
      st, doc: () => st.kq ? [['L', so(st.kq.L, 3) + ' m'], ['t', so(st.kq.t, 3) + ' s']] : [],
      song: { c: { ten: 'Quỹ đạo', xl: 'x (m)', yl: 'y (m)', x1: 1.4, y1: .6 }, lay: () => [{ pts: quy, line: 1, color: '#cf3c10' }] },
      dk: () => [
        { loai: 'nut', ten: 'Bắn', lam: ban, tat: st.bay },
        { loai: 'keo', ten: 'Góc bắn α', v: st.a, min: 0, max: 75, buoc: 5, dv: '°', dat: doi('a'), tat: st.bay },
        { loai: 'keo', ten: 'Tốc độ v_0', v: st.v, min: 1, max: 3, buoc: .5, dv: 'm/s', dat: doi('v'), tat: st.bay },
        { loai: 'keo', ten: 'Độ cao h', v: st.h, min: 0, max: .5, buoc: .1, dv: 'm', so: 2, dat: v => { st.h = +v.toFixed(1); xep(); }, tat: st.bay },
        { loai: 'hang', ds: [{ loai: 'bat', ten: 'Bi thứ hai thả rơi', v: st.hai, dat: doi('hai') }, { loai: 'bat', ten: 'Hiện v_x, v_y', v: st.vec, dat: doi('vec') }] },
      ],
    };
  },
};
