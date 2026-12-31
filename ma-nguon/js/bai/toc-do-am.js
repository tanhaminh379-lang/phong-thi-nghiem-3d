import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const V = 346, E = 1.2, X0 = -5.2, Y = 2.1, R = .42; // tốc độ âm ở 25 °C (m/s), bụng sóng nằm ngoài miệng ống 1,2 cm
const { THREE } = K;
export default {
  dungCu: ['Ống cộng hưởng có pít-tông di chuyển được', 'Loa nối máy phát tần số', 'Thước gắn dọc ống', 'Máy đo mức âm'],
  buoc: [
    { t: 'Bật loa', vat: 'loa', ok: s => s.on },
    { t: 'Kéo pít-tông từ sát loa ra xa tới khi âm to nhất lần đầu, ghi l_1', vat: 'pit', ok: (s, r) => s.l1 != null || r.length > 0 },
    { t: 'Kéo tiếp tới lần âm to nhất kế sau, ghi l_2', vat: 'pit', ok: (s, r) => r.length > 0 },
    { t: 'Đổi tần số, đo thêm ít nhất hai lần', ok: (s, r) => new Set(r.map(a => a.f)).size > 2 },
  ],
  bang: { cot: [{ k: 'f', ten: 'f', dv: 'Hz', so: 0 }, { k: 'l1', ten: 'l_1', dv: 'cm', so: 1 }, { k: 'l2', ten: 'l_2', dv: 'cm', so: 1 }, { k: 'lam', ten: 'λ', dv: 'cm', so: 1 }, { k: 'v', ten: 'v', dv: 'm/s', so: 0 }], tb: [{ k: 'v', ten: 'v', dv: 'm/s', so: 0, chuan: V }] },
  doThi: [{ ten: 'Bước sóng theo nghịch đảo tần số', x: 'nf', y: 'lm', xl: '1/f (ms)', yl: 'λ (m)', fit: 'goc', kq: f => `Hệ số góc ${so(f.a, 3)} m/ms, tức v = ${so(f.a * 1000, 0)} m/s` }],
  ketLuan: [
    { thay: 'Âm chỉ to hẳn lên ở vài vị trí nhất định của pít-tông, ở giữa thì nhỏ hẳn.', biet: 'Sóng âm tới và sóng phản xạ ở pít-tông giao thoa thành sóng dừng. Pít-tông là nút, miệng ống là bụng; cột khí dài đúng cỡ thì cộng hưởng.', cau: [[4, 'ý c, nút hay bụng ở pít-tông']] },
    { thay: 'Hai vị trí âm to liên tiếp luôn cách nhau một đoạn như nhau với cùng một tần số.', biet: 'Đoạn đó bằng nửa bước sóng: λ = 2(l_2 − l_1), nên v = λf = 2f(l_2 − l_1).', cau: [[1, 'tính v từ hai vị trí'], [2, 'vì sao dùng hiệu l_2 − l_1']] },
    { thay: 'Tăng f thì λ ngắn lại, nhưng cột v trong bảng gần như không đổi.', biet: 'Tốc độ truyền âm do môi trường quyết định (chất khí, nhiệt độ), không phụ thuộc tần số.', cau: [[3, 'khoảng cách hai vị trí khi tăng f'], [4, 'ý d, đổi chất khí']] },
  ],
  cau: [
    { q: 'Loa phát âm tần số 850 Hz. Hai vị trí liên tiếp của pít-tông cho âm to nhất là 9 cm và 29 cm. Tốc độ truyền âm là', a: ['170 m/s', '255 m/s', '340 m/s', '680 m/s'], d: 2, v: ['Hai vị trí âm to liên tiếp cách nhau l_2 − l_1 = 20 cm.', 'Khoảng cách đó bằng λ/2 nên λ = 40 cm = 0,40 m.', 'v = λf = 0,40 × 850 = 340 m/s. Chọn C.'] },
    { q: 'Vì sao tính λ từ hiệu l_2 − l_1 mà không lấy λ = 4l_1?', a: ['Vì bụng sóng nằm hơi lệch ra ngoài miệng ống nên l_1 không đúng bằng λ/4', 'Vì l_1 luôn bằng λ/2', 'Vì tần số đổi khi kéo pít-tông', 'Vì ở l_1 không có sóng dừng'], d: 0, v: ['4l_1 trong bảng luôn nhỏ hơn λ tính từ l_2 − l_1.', 'Phần lệch ở miệng ống có mặt trong cả l_1 và l_2, lấy hiệu thì phần đó triệt tiêu.', 'Dùng hiệu cho kết quả đúng hơn. Chọn A.'] },
    { q: 'Tăng tần số của loa thì khoảng cách giữa hai vị trí âm to liên tiếp', a: ['giảm', 'tăng', 'không đổi', 'tăng rồi giảm'], d: 0, v: ['Tần số càng cao, pít-tông chỉ cần dịch một đoạn ngắn hơn là lại nghe to.', 'l_2 − l_1 = λ/2 = v/(2f), v không đổi.', 'f tăng thì khoảng cách giảm. Chọn A.'] },
    { q: 'Loa phát âm 500 Hz, hai vị trí âm to liên tiếp của pít-tông là 16 cm và 50 cm. Xét từng ý:', y: [
      ['Bước sóng của âm trong ống là 68 cm.', true, 'λ = 2(l_2 − l_1) = 2 × 34 = 68 cm.'],
      ['Tốc độ truyền âm đo được là 340 m/s.', true, 'v = λf = 0,68 × 500 = 340 m/s.'],
      ['Tại mặt pít-tông là một bụng sóng.', false, 'Lớp khí sát pít-tông không dao động được nên đó là nút sóng.'],
      ['Thay không khí trong ống bằng khí helium thì l_2 − l_1 vẫn là 34 cm.', false, 'Tốc độ âm trong helium lớn hơn nhiều nên λ và l_2 − l_1 đều tăng.']] },
  ],
  dung(L) {
    const st = { on: false, f: 500, l: 5, l1: null, song: true, v: null };
    L.look({ c: [.3, 1.9, 0], w: 14.4, h: 6, az: .14, el: .16 });
    L.room.board([{ t: 'λ = 2 (l_2 − l_1)', s: 104 }, { t: 'v = λ f', s: 104, c: '#f6e27a' }]);
    const ong = K.lie(K.cyl(R, 10, K.glass('#bcd6d2', .06, .6), 0, Y, 0)); ong.geometry.dispose(); ong.geometry = new THREE.CylinderGeometry(R, R, 10, 40, 1, true); ong.position.x = X0 + 5; L.add(ong);
    for (const x of [X0 + 1.2, X0 + 8.6]) L.add(K.box(.3, Y - R, .5, K.M.iron(), x, (Y - R) / 2, 0), K.box(.9, .12, 1.4, K.M.iron(), x, .06, 0), K.blob(.8, x, 0), K.mesh(new THREE.TorusGeometry(R + .03, .04, 8, 36).rotateY(Math.PI / 2), K.M.iron(), x, Y, 0));
    const th = K.ruler(10, 0, 100, { w: .34, mm: false }); K.at(th, X0 + 5, Y - R - .2, .42); L.add(th);
    const pit = K.group(K.lie(K.cyl(R - .03, .22, K.plastic('#c2261a'), .11, 0, 0)), K.lie(K.cyl(.05, 7, K.M.steel(), 3.7, 0, 0)), K.lie(K.cyl(.2, .5, K.M.dark(), 7.2, 0, 0))); pit.position.set(0, Y, 0); L.add(pit); L.vat.pit = pit.children[0];
    const loa = K.group(K.box(.8, 1.5, 1.3, K.plastic('#2b3336'), -.55, 0, 0, .08), K.lie(K.mesh(new THREE.ConeGeometry(.52, .3, 32, 1, true), K.plastic('#555f63', .7), -.1, 0, 0))), mang = K.lie(K.cyl(.2, .06, K.M.alu(), -.1, 0, 0)); loa.add(mang); loa.children[1].material.side = THREE.DoubleSide; K.at(loa, X0 - .2, Y, 0); L.add(loa, K.box(.5, Y - .75, .5, K.M.iron(), X0 - .75, (Y - .75) / 2, 0), K.blob(.9, X0 - .75, 0)); L.vat.loa = loa;
    const mp = K.at(K.digi('MÁY PHÁT TẦN SỐ', ' Hz', { w: 2.3, h: 1.2, d: .8 }), -4.2, 0, 2.3), md = K.at(K.dial('MỨC ÂM', 0, 100, '%', { w: 1.6, h: 1.5, n: 10 }), 1.4, 0, 2.2); mp.g.rotation.y = .12; L.add(mp.g, md.g, K.wire([[-5.2, .4, 2], [-5.9, .1, 1.4], [X0 - .9, .8, .5]], '#22303a'));
    // Hai đường bao của sóng dừng trong ống
    const N = 90, bao = [1, -1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); const ix = []; for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#0077ad', side: THREE.DoubleSide, transparent: true, opacity: .85, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 4; L.add(m); return m; });
    const k = () => 2 * Math.PI * st.f / V / 100, A = () => st.on ? .1 / Math.sqrt(Math.cos(k() * (st.l + E)) ** 2 + .01) : 0; // 0..1
    let am = null, pha = 0;
    const veSong = () => { const a = A(), kk = k(); bao.forEach((m, j) => { m.visible = st.song && st.on; const p = m.geometry.attributes.position, s = (j ? -1 : 1) * Math.cos(pha); for (let i = 0; i < N; i++) { const x = st.l * i / (N - 1), y = Math.sin(kk * (st.l - x)) * (.05 + .3 * a) * s; p.setXYZ(i * 2, X0 + x / 10, Y + y - .014, 0); p.setXYZ(i * 2 + 1, X0 + x / 10, Y + y + .014, 0); } p.needsUpdate = true; }); };
    const xep = () => { pit.position.x = X0 + st.l / 10; const a = A(); md.set(a * 100); am?.set(st.f, .012 + a * .2); veSong(); L.touch(); L.ui(); };
    xep(); mp.show(String(st.f));
    L.each.push(dt => { if (!st.on) return false; pha += dt * 9; mang.position.x = -.1 + Math.sin(pha * 3) * .02; if (st.song) veSong(); return true; });
    const bat = () => { st.on = !st.on; am?.stop(); am = st.on ? snd.tone() : null; xep(); }, dat = v => { st.l = Math.max(2, Math.min(92, Math.round(v * 2) / 2)); xep(); };
    L.on(pit, { drag: p => dat((p.x - X0) * 10) }, .3); L.on(loa, { tap: bat });
    const ghi = () => { if (st.l1 == null) { st.l1 = st.l; snd.note(1320, .08, .04); return L.ui(); } const [a, b] = [st.l1, st.l].sort((x, y) => x - y), lam = 2 * (b - a); st.l1 = null; st.v = lam / 100 * st.f; L.ghi({ f: st.f, l1: a, l2: b, lam, v: Math.round(st.v), nf: 1000 / st.f, lm: lam / 100 }); };
    return {
      st, off: () => am?.stop(), doc: () => [['l', so(st.l, 1) + ' cm'], ...(st.l1 != null ? [['l_1', so(st.l1, 1) + ' cm']] : []), ...(st.v ? [['v', so(st.v, 0) + ' m/s']] : [])],
      dk: () => [
        { loai: 'keo', ten: 'Vị trí pít-tông l', v: st.l, min: 2, max: 92, buoc: .5, so: 1, dv: 'cm', dat },
        { loai: 'hang', ds: [{ loai: 'nut', phu: st.on, ten: st.on ? 'Tắt loa' : 'Bật loa', lam: bat }, { loai: 'nut', ten: st.l1 == null ? 'Ghi l_1' : 'Ghi l_2', lam: ghi, tat: !st.on || st.l === st.l1 }] },
        { loai: 'keo', ten: 'Tần số f', v: st.f, min: 500, max: 1000, buoc: 50, dv: 'Hz', dat: v => { st.f = v; st.l1 = null; mp.show(String(v)); xep(); } },
        { loai: 'bat', ten: 'Hiện sóng dừng trong ống', v: st.song, dat: v => { st.song = v; xep(); } },
      ],
    };
  },
};
