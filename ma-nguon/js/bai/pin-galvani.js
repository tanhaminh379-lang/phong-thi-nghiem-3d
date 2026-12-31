import * as K from '../lab/kit.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';
import { SANG } from '../lab/room.js';

// E°(V), màu kim loại, màu dung dịch muối 1 M
const KL = { Mg: [-2.356, '#c9ced0', '#e3f0f2', .25, 2], Zn: [-.763, '#8f9ba1', '#e3f0f2', .25, 2], Fe: [-.44, '#5c6266', '#cfe6c4', .5, 2], Ni: [-.257, '#b3ab98', '#5fc58a', .6, 2], Sn: [-.137, '#c8cbc9', '#e3f0f2', .25, 2], Pb: [-.126, '#565d66', '#e3f0f2', .25, 2], Cu: [.34, '#c56b34', '#2b86e0', .68, 2], Ag: [.799, '#e6e8e9', '#e3f0f2', .25, 1] };
const DS = Object.keys(KL), ion = k => `«${k}^${KL[k][4] > 1 ? '2' : ''}+»`, cap = k => `«${k}^${KL[k][4] > 1 ? '2' : ''}+/${k}»`;
export default {
  dungCu: ['Hai cốc thủy tinh', 'Các thanh Mg, Zn, Fe, Ni, Sn, Pb, Cu, Ag', 'Dung dịch muối 1 M của từng kim loại', 'Cầu muối «KNO3»', 'Vôn kế hiện số, dây nối'],
  buoc: [
    { t: 'Lắp thanh Zn và thanh Cu, đặt cầu muối, đọc vôn kế rồi ghi', vat: 'cau', ok: (s, r) => r.some(a => a.am === 'Zn' && a.duong === 'Cu') },
    { t: 'Nhấc cầu muối ra, xem số chỉ vôn kế', ok: s => s.nhac },
    { t: 'Thay kim loại, ghi ít nhất 4 pin khác nhau', ok: (s, r) => new Set(r.map(a => a.am + a.duong)).size > 3 },
  ],
  bang: { cot: [{ k: 'am', ten: 'Cực âm (anode)' }, { k: 'duong', ten: 'Cực dương (cathode)' }, { k: 'ec', ten: 'E° cathode', dv: 'V', so: 3 }, { k: 'ea', ten: 'E° anode', dv: 'V', so: 3 }, { k: 'E', ten: 'Vôn kế chỉ', dv: 'V', so: 2 }] },
  doThi: [{ ten: 'Số chỉ vôn kế và hiệu hai thế điện cực chuẩn', x: 'hieu', y: 'E', xl: 'E° cathode − E° anode (V)', yl: 'Vôn kế (V)', fit: 'goc', kq: f => `Hệ số góc ${so(f.a, 2)}, gần bằng 1` }],
  ketLuan: [
    { thay: 'Thanh kim loại có E° nhỏ hơn mòn dần, thanh kia dày lên. Electron chạy từ thanh mòn sang thanh dày qua dây dẫn.', biet: 'Cực âm là anode, xảy ra sự oxi hoá: «Zn → Zn^2+ + 2e». Cực dương là cathode, xảy ra sự khử: «Cu^2+ + 2e → Cu».', cau: [[2, 'chiều electron ở mạch ngoài'], [4, 'ý a, c, d']] },
    { thay: 'Số chỉ vôn kế gần bằng hiệu của hai giá trị E° trong bảng.', biet: 'E°_{pin} = E°_{cathode} − E°_{anode}, luôn lấy số lớn trừ số nhỏ nên sức điện động chuẩn của pin luôn dương.', cau: [[1, 'tính sức điện động chuẩn'], [4, 'ý b']] },
    { thay: 'Nhấc cầu muối ra, vôn kế về 0 ngay.', biet: 'Cầu muối cho ion di chuyển giữa hai cốc, giữ hai dung dịch trung hòa về điện. Thiếu nó mạch hở, không có dòng điện.', cau: [[3, 'vai trò của cầu muối']] },
  ],
  cau: [
    { q: 'Cho E°(«Zn^2+/Zn») = −0,763 V; E°(«Cu^2+/Cu») = +0,340 V. Sức điện động chuẩn của pin Zn - Cu là', a: ['−1,103 V', '0,423 V', '1,103 V', '1,526 V'], d: 2, v: ['Pin Zn - Cu trên bàn cho vôn kế chỉ khoảng 1,10 V.', 'E°_{pin} = E°_{cathode} − E°_{anode}, Cu là cathode vì có E° lớn hơn.', '0,340 − (−0,763) = 1,103 V. Chọn C.'] },
    { q: 'Khi pin Zn - Cu hoạt động, ở mạch ngoài electron di chuyển', a: ['từ thanh Cu sang thanh Zn', 'từ thanh Zn sang thanh Cu', 'qua cầu muối từ Zn sang Cu', 'từ dung dịch «CuSO4» sang thanh Zn'], d: 1, v: ['Các hạt vàng chạy trên dây từ thanh Zn sang thanh Cu.', 'Zn nhường electron ở anode, electron theo dây dẫn tới cathode. Cầu muối chỉ có ion di chuyển.', 'Chọn B.'] },
    { q: 'Vai trò của cầu muối trong pin Galvani là', a: ['cung cấp electron cho mạch ngoài', 'cho ion di chuyển, giữ hai dung dịch trung hòa điện', 'làm tăng khối lượng cathode', 'ngăn không cho phản ứng xảy ra'], d: 1, v: ['Nhấc cầu muối, vôn kế về 0.', 'Ion trong cầu muối bù điện tích sinh ra ở hai cốc để dòng điện được duy trì.', 'Chọn B.'] },
    { q: 'Xét pin Fe - Ag, biết E°(«Fe^2+/Fe») = −0,440 V; E°(«Ag^+/Ag») = +0,799 V:', y: [
      ['Fe là anode, cực âm của pin.', true, 'Fe có E° nhỏ hơn nên dễ bị oxi hoá hơn, đóng vai trò anode.'],
      ['Sức điện động chuẩn của pin là 1,239 V.', true, '0,799 − (−0,440) = 1,239 V.'],
      ['Khối lượng thanh Ag giảm dần khi pin hoạt động.', false, 'Ở cathode, «Ag^+ + 1e → Ag» bám lên thanh, khối lượng thanh Ag tăng.'],
      ['Phản ứng trong pin là «Fe + 2Ag^+ → Fe^2+ + 2Ag».', true, 'Fe khử «Ag^+» vì E°(«Ag^+/Ag») lớn hơn.']] },
  ],
  dung(L) {
    const st = { a: 'Zn', b: 'Cu', cau: false, nhac: false, bay: false, t: 0 };
    L.look({ c: [0, 2.6, 0], w: 8.2, h: 6.2, az: .16, el: .2 });
    const X = [-1.75, 1.75], coc = X.map(x => { const c = K.beaker(.95, 1.65, { ticks: 0 }); K.at(c, x, 0, 0); c.liq.level = 1.2; L.add(c); return c; }), thanh = X.map((x, i) => { const g = new K.THREE.Group(), m = K.box(.42, 2.1, .09, K.metal('#999', .45), 0, .15, 0, .02), v = K.box(.46, 1.05, .13, K.metal('#999', .7), 0, -.38, 0, .03), k = K.box(.26, .2, .22, K.plastic(i ? '#c2261a' : '#1f2f3a'), 0, 1.22, 0, .04); g.add(m, v, k); K.at(g, x + (i ? .38 : -.38), 1.05, 0); L.add(g); return { g, m, v }; }), nhan = [null, null];
    const cg = K.glass('#e8d9a8', .3, .5), cau = K.tube([[-1.1, .55, 0], [-1.1, 1.5, 0], [-.85, 2, 0], [0, 2.12, 0], [.85, 2, 0], [1.1, 1.5, 0], [1.1, .55, 0]], .13, cg, 60); cau.renderOrder = 6; const cg2 = new K.THREE.Group(); cg2.add(cau); const nc = K.plate('Cầu muối «KNO3»', 1.4, .28); nc.position.set(0, 2.42, .12); nc.castShadow = false; cg2.add(nc); L.add(cg2); L.vat.cau = nc;
    const vk = K.at(K.digi('VÔN KẾ', ' V', { w: 2.1, h: 1.25, d: .8, led: '#7dc8ff' }), 0, 3.35, -1.1); L.add(vk.g, K.box(2.4, .12, 1, K.M.wood(), 0, 3.29, -1.1), K.box(.16, 3.25, .3, K.M.iron(), 0, 1.62, -1.5), K.box(1.2, .1, .9, K.M.iron(), 0, .05, -1.5)); vk.g.children.at(-1).visible = false;
    const dd = [K.wire([[-2.13, 2.38, 0], [-2.2, 3.6, -.3], [-1.6, 4, -.7], [-.7, 3.75, -.66]], '#1f2f3a'), K.wire([[2.13, 2.38, 0], [2.2, 3.6, -.3], [1.6, 4, -.7], [.7, 3.75, -.66]], '#c2261a')]; L.add(...dd);
    const duong = new K.THREE.CatmullRomCurve3([[-2.13, 2.4, .08], [-2.2, 3.62, -.24], [-1.6, 4.05, -.62], [-.7, 3.8, -.55], [.7, 3.8, -.55], [1.6, 4.05, -.62], [2.2, 3.62, -.24], [2.13, 2.4, .08]].map(p => K.vec(...p))), e = Array.from({ length: 12 }, () => { const b = K.ball(.065, new K.THREE.MeshBasicMaterial({ color: '#ffd21f' })); b.castShadow = false; b.visible = false; L.add(b); return b; });
    const cauD = new K.THREE.CatmullRomCurve3([[-1.1, .6, 0], [-1.1, 1.5, 0], [-.85, 2, 0], [0, 2.12, 0], [.85, 2, 0], [1.1, 1.5, 0], [1.1, .6, 0]].map(p => K.vec(...p))), io = Array.from({ length: 10 }, (_, i) => { const b = K.ball(.05, new K.THREE.MeshBasicMaterial({ color: i % 2 ? '#c2261a' : '#0077ad' })); b.castShadow = false; b.visible = false; b.renderOrder = 5; L.add(b); return b; });
    const E = () => KL[st.b][0] - KL[st.a][0]; let pha = 0;
    const xep = () => {
      [st.a, st.b].forEach((k, i) => { const [, m, d, al] = KL[k]; thanh[i].m.material.color.set(m); thanh[i].v.material.color.set(m); coc[i].liq.set(d, al); nhan[i]?.removeFromParent(); const n = K.plate(`${k}  ${ion(k)}`, 1.15, .34); n.position.set(X[i], .3, .98); n.castShadow = false; L.add(n); nhan[i] = n; thanh[i].g.scale.setScalar(1); thanh[i].v.scale.set(1, 1, 1); }); st.t = 0;
      cg2.position.y = st.cau ? 0 : 1.15; const x = st.cau ? E() : 0; st.so = Math.abs(x) < .002 ? 0 : x + (Math.random() - .5) * .016; vk.show(so(st.so, 2));
      const am = x >= 0 ? st.a : st.b, du = x >= 0 ? st.b : st.a; L.room.board(st.cau && st.a !== st.b ? [{ ve(g, W, H, font, R, o) { const r = o[1] - o[0]; [[st.a, 0], [st.b, 1]].forEach(([k, i]) => { const ion = `${k}^${KL[k][4] > 1 ? '2+ + 2e' : '+ + 1e'}`, t = k === am ? `«${k} → ${ion}»` : `«${ion} → ${k}»`; let s = 84; s *= Math.min(1, r * .45 / R(g, t, 0, 0, s, font, 'left', false)); g.fillStyle = k === am ? '#eef9ff' : SANG.hoa; g.shadowColor = '#59c8ff'; g.shadowBlur = 16; R(g, t, o[0] + r * (.25 + i * .5), o[2] + s * 1.05, s, font, 'center'); }); } }] : [{ t: 'E°_{pin} = E°_{cathode} − E°_{anode}', s: 80 }]);
      L.touch(); L.ui();
    };
    xep();
    L.each.push(dt => { const x = st.cau ? E() : 0, on = Math.abs(x) > .002; [...e, ...io].forEach(b => { b.visible = on; }); if (!on) return false; const s = Math.sign(x); pha = (pha + dt * .09 * (.6 + Math.min(2, Math.abs(x)) * .7)) % 1; e.forEach((b, i) => { const u = (pha + i / 12) % 1; duong.getPointAt(s > 0 ? u : 1 - u, b.position); }); io.forEach((b, i) => { const u = (pha * .6 + i / 10) % 1; cauD.getPointAt((i % 2 ? 1 : -1) * s > 0 ? u : 1 - u, b.position); }); st.t = Math.min(1, st.t + dt * .035); const [am, du] = s > 0 ? thanh : [thanh[1], thanh[0]], kd = KL[s > 0 ? st.b : st.a][1]; am.v.scale.set(1 - .3 * st.t, 1, 1 - .4 * st.t); am.m.scale.x = 1; du.v.scale.set(1 + .12 * st.t, 1, 1 + 1.3 * st.t); du.v.material.color.set(kd); return true; });
    const doiCau = () => { if (st.cau) st.nhac = true; st.cau = !st.cau; snd.glass(); xep(); };
    L.on(cg2, { tap: doiCau }, .1);
    const ghi = () => { const x = st.so, am = x >= 0 ? st.a : st.b, du = x >= 0 ? st.b : st.a; L.ghi({ am, duong: du, ec: KL[du][0], ea: KL[am][0], E: +Math.abs(x).toFixed(2), hieu: +(KL[du][0] - KL[am][0]).toFixed(3) }); };
    const cb = k => v => { st[k] = v; xep(); };
    return {
      st, doc: () => [['Vôn kế', so(st.so, 2) + ' V'], ['E° ' + cap(st.a), so(KL[st.a][0], 3)], ['E° ' + cap(st.b), so(KL[st.b][0], 3)]],
      dk: () => [
        { loai: 'hang', ds: [{ loai: 'nut', phu: st.cau, ten: st.cau ? 'Nhấc cầu muối' : 'Đặt cầu muối', lam: doiCau }, { loai: 'nut', ten: 'Ghi pin này', lam: ghi, tat: !st.cau || st.a === st.b }] },
        { loai: 'chon', ten: 'Thanh bên trái', v: st.a, ds: DS.map(k => [k, k, KL[k][1]]), dat: cb('a') },
        { loai: 'chon', ten: 'Thanh bên phải', v: st.b, ds: DS.map(k => [k, k, KL[k][1]]), dat: cb('b') },
      ],
    };
  },
};
