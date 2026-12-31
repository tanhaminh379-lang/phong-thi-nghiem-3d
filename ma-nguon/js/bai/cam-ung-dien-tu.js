import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const { THREE } = K, Y = 2.3, XA = 5, R = .85;
const phi = x => (R * R + 1.1) ** 1.5 / (R * R + 1.1 + x * x) ** 1.5; // từ thông qua một vòng, bằng 1 khi nam châm ở giữa
export default {
  dungCu: ['Ống dây 100, 200, 400 vòng', 'Nam châm thẳng', 'Điện kế có vạch 0 ở giữa', 'Dây nối, thanh trượt'],
  buoc: [
    { t: 'Đặt nam châm nằm yên trong ống dây, nhìn kim điện kế', vat: 'nc', ok: s => s.yen },
    { t: 'Đưa cực N vào ống dây, xem kim lệch bên nào', vat: 'nc', ok: (s, r) => r.some(a => a.dt === 'Đưa vào' && a.cuc === 'N') },
    { t: 'Kéo nam châm ra, so chiều lệch của kim', ok: (s, r) => r.some(a => a.dt === 'Kéo ra') },
    { t: 'Làm lại động tác đó với tốc độ khác', ok: (s, r) => r.some(a => r.some(b => a.dt === b.dt && a.cuc === b.cuc && a.N === b.N && a.v !== b.v)) },
    { t: 'Đổi cực nam châm và đổi số vòng dây', ok: (s, r) => r.some(a => a.cuc === 'S') && new Set(r.map(a => a.N)).size > 1 },
  ],
  bang: { cot: [{ k: 'cuc', ten: 'Cực đi trước' }, { k: 'dt', ten: 'Động tác' }, { k: 'v', ten: 'Tốc độ' }, { k: 'N', ten: 'Số vòng', so: 0 }, { k: 'ch', ten: 'Kim lệch' }, { k: 'm', ten: 'Lệch nhất', dv: 'µA', so: 0 }] },
  ketLuan: [
    { thay: 'Nam châm nằm yên, dù ở ngay giữa ống dây, kim vẫn chỉ 0. Kim chỉ lệch lúc nam châm đang chuyển động.', biet: 'Dòng điện cảm ứng chỉ xuất hiện trong thời gian từ thông qua mạch kín biến thiên. Từ thông lớn mà không đổi thì không có dòng điện.', cau: [[1, 'trường hợp không có dòng điện cảm ứng'], [4, 'ý d']] },
    { thay: 'Đưa vào và kéo ra làm kim lệch hai phía ngược nhau. Đổi cực nam châm, chiều lệch cũng đảo.', biet: 'Định luật Lenz: dòng điện cảm ứng có chiều sao cho từ trường của nó chống lại sự biến thiên từ thông đã sinh ra nó.', cau: [[3, 'đầu ống dây trở thành cực gì'], [4, 'ý a và ý c']] },
    { thay: 'Đưa nam châm nhanh hơn, hoặc dùng ống dây nhiều vòng hơn, kim lệch mạnh hơn.', biet: 'Định luật Faraday: độ lớn suất điện động cảm ứng |e| = N|ΔΦ/Δt|.', cau: [[2, 'tính suất điện động cảm ứng'], [4, 'ý b']] },
  ],
  cau: [
    { q: 'Trường hợp nào trong ống dây kín không có dòng điện cảm ứng?', a: ['Đưa nam châm lại gần ống dây', 'Kéo ống dây ra xa nam châm', 'Nam châm và ống dây chuyển động cùng vận tốc', 'Quay nam châm trước miệng ống dây'], d: 2, v: ['Nam châm nằm yên so với ống dây thì kim điện kế chỉ 0.', 'Phải có từ thông biến thiên mới có dòng điện cảm ứng.', 'Cùng vận tốc thì khoảng cách không đổi, từ thông không đổi. Chọn C.'] },
    { q: 'Ống dây 200 vòng, từ thông qua mỗi vòng tăng đều từ 0 đến 4.10^{-4} Wb trong 0,1 s. Độ lớn suất điện động cảm ứng là', a: ['0,004 V', '0,08 V', '0,8 V', '8 V'], d: 2, v: ['Nhiều vòng hơn hoặc từ thông đổi nhanh hơn thì kim lệch nhiều hơn.', '|e| = N|ΔΦ/Δt|.', '|e| = 200 × 4.10^{-4}/0,1 = 0,8 V. Chọn C.'] },
    { q: 'Đưa cực N của nam châm lại gần một đầu ống dây kín. Theo định luật Lenz, đầu đó của ống dây trở thành', a: ['cực S, hút nam châm', 'cực N, đẩy nam châm', 'cực N, hút nam châm', 'không có cực từ'], d: 1, v: ['Khi cực N đi vào, dòng điện cảm ứng xuất hiện và kim lệch.', 'Từ trường cảm ứng chống lại sự tăng từ thông, tức cản nam châm lại gần.', 'Muốn cản thì đầu ống phải là cực N, đẩy nam châm. Chọn B.'] },
    { q: 'Đưa cực N của nam châm vào ống dây, kim điện kế lệch sang phải 40 µA. Xét từng ý:', y: [
      ['Kéo nam châm ra với cùng tốc độ thì kim lệch sang trái.', true, 'Từ thông chuyển từ tăng sang giảm nên dòng điện cảm ứng đổi chiều.'],
      ['Đưa nam châm vào nhanh gấp đôi thì kim lệch ít hơn 40 µA.', false, 'ΔΦ/Δt lớn hơn nên suất điện động và dòng điện lớn hơn.'],
      ['Đổi cực nam châm rồi đưa vào thì kim lệch sang trái.', true, 'Từ thông đổi dấu nên dòng điện cảm ứng đổi chiều.'],
      ['Để nam châm nằm yên trong ống dây thì kim giữ ở 40 µA.', false, 'Từ thông không biến thiên thì dòng điện cảm ứng bằng 0.']] },
  ],
  dung(L) {
    const st = { x: XA, N: 200, cuc: 'N', v: 'Chậm', dl: [], yen: false, i: 0, chay: false, duong: true };
    L.look({ c: [.8, 2, 0], w: 12.6, h: 6.6, az: .22, el: .2 });
    L.room.board([{ t: '|e| = N |ΔΦ / Δt|', s: 110 }]);
    const ode = new THREE.Group(); L.add(ode); let cuon;
    L.add(K.box(3, .16, 1.9, K.M.wood(), -1.2, .5, 0, .04), K.blob(2, -1.2, 0), K.box(.24, .5, 1.6, K.M.wood(), -2.3, .25, 0), K.box(.24, .5, 1.6, K.M.wood(), -.1, .25, 0));
    for (const x of [-2.35, -.05]) L.add(K.box(.14, 1.4, .3, K.M.wood(), x, 1.1, 0), K.mesh(new THREE.TorusGeometry(R + .14, .07, 10, 48).rotateY(Math.PI / 2), K.plastic('#22303a'), x, Y, 0));
    const loi = K.lie(K.cyl(R - .03, 2.4, K.glass('#dfe8e6', .06, .4), -1.2, Y, 0)); L.add(loi);
    const nc = new THREE.Group(), tn = K.magnet(2.2, .5); nc.add(tn); L.add(nc); L.vat.nc = tn;
    const tay = K.group(K.lie(K.cyl(.06, 1.5, K.M.steel(), 1.8, 0, 0)), K.ball(.17, K.plastic('#c2261a'), 2.6, 0, 0)); nc.add(tay);
    // đường sức từ gắn theo nam châm
    const sucG = new THREE.Group(), mS = new THREE.MeshBasicMaterial({ color: '#17693f', transparent: true, opacity: .55, depthWrite: false }); for (const q of [0, 1, 2, 3, 4, 5]) for (const s of [1.5, 2.5]) { const pts = []; for (let i = 3; i <= 45; i++) { const a = i / 48 * Math.PI, r = s * Math.sin(a) ** 2; pts.push([-Math.cos(a) * r * 1.1 - Math.cos(a) * .75, Math.sin(a) * r * .8 * Math.cos(q * Math.PI / 3), Math.sin(a) * r * .8 * Math.sin(q * Math.PI / 3)]); } const t = K.tube(pts, .012, mS, 44); t.castShadow = false; sucG.add(t); } nc.add(sucG);
    const dk = K.at(K.dial('ĐIỆN KẾ', -100, 100, 'µA', { w: 2.4, h: 2.1, n: 20, v: 0 }), 1.9, 0, 2.2); L.add(dk.g);
    L.add(K.wire([[-2.3, Y - .95, .1], [-2.5, .7, 1.1], [-1, .1, 2.6], [1.1, .4, 2.4]], '#c2261a'), K.wire([[-.1, Y - .95, .1], [.2, .7, 1], [.8, .15, 1.7], [1.5, .4, 1.9]], '#1f2f3a'));
    const chieu = K.arrow('#ffb21a', .06); L.add(chieu);
    let ph = phi(XA + 1.2), kim = 0, vk = 0, dinh = 0, yen = 0, t0 = 0, dem = 0;
    const dungCuon = () => { if (cuon) { cuon.geometry.dispose(); cuon.removeFromParent(); } cuon = K.coil(R + .06, 2.1, { 100: 9, 200: 16, 400: 28 }[st.N], { 100: .05, 200: .045, 400: .034 }[st.N]); K.at(cuon, -1.2, Y, 0); L.add(cuon); };
    dungCuon();
    const xep = () => { nc.position.set(st.x, Y, 0); tn.rotation.y = st.cuc === 'N' ? 0 : Math.PI; sucG.visible = st.duong; L.touch(); };
    xep();
    L.each.push(dt => {
      const p = phi(st.x + 1.2), e = -(p - ph) / Math.max(dt, .001) * (st.cuc === 'N' ? 1 : -1); ph = p;
      st.i += (e * st.N * .16 - st.i) * Math.min(1, dt * 22); vk += ((-st.i - kim) * 190 - vk * 19) * dt; kim += vk * dt; dk.set(kim);
      if (Math.abs(st.i) > Math.abs(dinh)) dinh = st.i;
      const s = Math.abs(st.i) > 2.5; chieu.visible = s; if (s) { const d = Math.sign(st.i); chieu.set(K.vec(-1.2, Y - d * .7, R + .2), K.vec(-1.2, Y + d * .7, R + .2)); }
      if (Math.abs(st.x + 1.2) < .8 && Math.abs(kim) < 1) { yen += dt; if (yen > .8 && !st.yen) { st.yen = true; L.ui(); } } else yen = 0;
      t0 += dt; dem += dt; if (dem > .04) { dem = 0; st.dl.push([t0, p * (st.cuc === 'N' ? 1 : -1), -st.i / 100]); if (st.dl.length > 130) st.dl.shift(); if (Math.abs(kim) > .5 || st.chay) L.ui(); }
      return Math.abs(kim) > .05 || Math.abs(vk) > .05 || s;
    });
    async function di(toi, ten) { if (st.chay) return; st.chay = true; L.ui(); dinh = 0; const a = st.x, T = (st.v === 'Nhanh' ? .55 : 1.3) * Math.abs(toi - a) / 6.2; snd.click(); await L.tw(T, k => { st.x = a + (toi - a) * k; xep(); }); await L.wait(.5); L.ghi({ cuc: st.cuc, dt: ten, v: st.v, N: st.N, ch: dinh < 0 ? 'Sang phải' : 'Sang trái', m: Math.round(Math.abs(dinh)) }); st.chay = false; L.ui(); }
    L.on(nc, { off: () => st.chay, drag: p => { st.x = Math.max(-1.2, Math.min(XA, p.x)); xep(); L.ui(); } }, .2);
    return {
      st, doc: () => [['i', so(-st.i, 0) + ' µA'], ['Từ thông', so(ph * 100, 0) + '%']],
      get song() { const t = Math.max(5, t0); return { c: { xl: 'thời gian (s)', yl: 'Từ thông (xanh), dòng điện (cam)', x0: t - 5, x1: t, y0: -1.1, y1: 1.1 }, lay: () => [{ pts: st.dl.map(d => [d[0], d[1]]), line: 1, color: '#17693f' }, { pts: st.dl.map(d => [d[0], d[2]]), line: 1, color: '#d9641c' }] }; },
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', ten: 'Đưa vào', tat: st.chay || st.x < 0, lam: () => di(-1.2, 'Đưa vào') }, { loai: 'nut', ten: 'Kéo ra', tat: st.chay || st.x > 3, lam: () => di(XA, 'Kéo ra') }] },
        { loai: 'chon', ten: 'Tốc độ', v: st.v, ds: [['Chậm', 'Chậm'], ['Nhanh', 'Nhanh']], dat: v => { st.v = v; L.ui(); } },
        { loai: 'chon', ten: 'Cực đi trước', v: st.cuc, ds: [['N', 'Cực N', '#c62f22'], ['S', 'Cực S', '#1f5fae']], dat: v => { st.cuc = v; xep(); L.ui(); }, tat: st.chay || st.x < 3 },
        { loai: 'chon', ten: 'Số vòng dây', v: st.N, ds: [[100, '100'], [200, '200'], [400, '400']], dat: v => { st.N = v; dungCuon(); L.touch(); L.ui(); }, tat: st.chay },
        { loai: 'bat', ten: 'Hiện đường sức từ', v: st.duong, dat: v => { st.duong = v; xep(); L.ui(); } },
      ],
    };
  },
};
