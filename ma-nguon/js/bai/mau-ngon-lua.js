import * as K from '../lab/kit.js';
import { Puff } from '../lab/fx.js';
import { rnd } from '../lab/hoa.js';
import { snd } from '../sound.js';
import { Vai } from '../lab/room.js';

const M = {
  Li: { t: 'LiCl', i: '«Li^+»', c: '#e3143c', l: '#ff9aa6', mau: 'Đỏ tía', v: [[671, 1], [610, .35]] }, Na: { t: 'NaCl', i: '«Na^+»', c: '#ffa800', l: '#fff0a8', mau: 'Vàng', v: [[589, 1]] }, K: { t: 'KCl', i: '«K^+»', c: '#a45be0', l: '#ecd2ff', mau: 'Tím nhạt', v: [[767, .8], [404, .5]] },
  Ca: { t: '«CaCl2»', i: '«Ca^2+»', c: '#f4551e', l: '#ffc48a', mau: 'Đỏ cam', v: [[622, 1], [554, .6], [423, .3]] }, Sr: { t: '«SrCl2»', i: '«Sr^2+»', c: '#d80f1e', l: '#ff8a80', mau: 'Đỏ son', v: [[606, .7], [650, .9], [675, .8], [461, .6]] }, Ba: { t: '«BaCl2»', i: '«Ba^2+»', c: '#6fc32c', l: '#e6ffb0', mau: 'Lục nhạt', v: [[554, .7], [524, 1], [514, .8], [487, .4]] },
}, DS = Object.keys(M);
const nm = w => { let r = 0, g = 0, b = 0; if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1; const f = w < 420 ? .45 + .55 * (w - 380) / 40 : w > 700 ? .45 + .55 * (780 - w) / 80 : 1; return `rgb(${[r, g, b].map(x => Math.round(255 * Math.max(0, x * f) ** .8)).join()})`; };
export default {
  dungCu: ['Đèn khí ngọn lửa gần như không màu', 'Dây platinum gắn đũa thủy tinh', 'Muối chloride của Li, Na, K, Ca, Sr, Ba', 'Dung dịch HCl đặc để rửa dây', 'Quang phổ kế cầm tay'],
  buoc: [
    { t: 'Nhúng dây vào NaCl rồi đưa vào lửa', vat: 'day', ok: (s, r) => r.some(a => a.k === 'Na') },
    { t: 'Đốt LiCl và KCl, so ba màu của nhóm IA', ok: (s, r) => ['Li', 'K'].every(k => r.some(a => a.k === k)) },
    { t: 'Đốt muối của Ca, Sr, Ba', ok: (s, r) => ['Ca', 'Sr', 'Ba'].every(k => r.some(a => a.k === k)) },
    { t: 'Đốt mẫu bí mật và đoán ion kim loại', ok: s => s.dung },
  ],
  bang: { cot: [{ k: 'muoi', ten: 'Muối' }, { k: 'ion', ten: 'Ion' }, { k: 'mau', ten: 'Màu ngọn lửa' }, { k: 'vach', ten: 'Vạch sáng nhất', dv: 'nm', so: 0 }] },
  ketLuan: [
    { thay: 'Mỗi muối cho một màu lửa riêng; vạch trên quang phổ kế luôn ở đúng một chỗ.', biet: 'Nhiệt của lửa đưa electron lên mức năng lượng cao. Khi trở về mức thấp, electron phát ra ánh sáng có bước sóng xác định, đặc trưng cho từng nguyên tố.', cau: [[3, 'nguồn gốc của màu ngọn lửa'], [4, 'ý b']] },
    { thay: 'LiCl đỏ tía, NaCl vàng, KCl tím nhạt.', biet: 'Thử màu ngọn lửa là cách nhanh nhất để nhận ra ion kim loại nhóm IA, vì muối của chúng hầu hết đều tan và không màu, khó nhận bằng kết tủa.', cau: [[1, 'nhận ra ion từ màu lửa'], [2, 'phân biệt ba lọ muối']] },
    { thay: '«CaCl2» đỏ cam, «SrCl2» đỏ son, «BaCl2» lục nhạt.', biet: 'Các ion nhóm IIA như «Ca^2+», «Sr^2+», «Ba^2+» cũng có màu riêng. Pháo hoa dùng chính các muối này để tạo màu.', cau: [[4, 'ý a và ý d']] },
  ],
  cau: [
    { q: 'Đốt muối X thấy ngọn lửa màu tím nhạt, đốt muối Y thấy màu vàng. X và Y lần lượt là muối của', a: ['Li và Na', 'K và Na', 'Na và K', 'K và Li'], d: 1, v: ['KCl cho lửa tím nhạt, NaCl cho lửa vàng.', 'Màu ngọn lửa đặc trưng cho ion kim loại: «Li^+» đỏ tía, «Na^+» vàng, «K^+» tím nhạt.', 'Chọn B.'] },
    { q: 'Có ba lọ mất nhãn đựng LiCl, NaCl, KCl rắn. Cách nhanh nhất để phân biệt là', a: ['hòa tan vào nước', 'cho tác dụng với «AgNO3»', 'thử màu ngọn lửa', 'cho tác dụng với NaOH'], d: 2, v: ['Ba muối cho ba màu lửa khác hẳn nhau.', 'Cả ba đều tan, đều cho kết tủa AgCl trắng, đều không phản ứng với NaOH nên các cách khác không phân biệt được.', 'Chọn C.'] },
    { q: 'Màu của ngọn lửa khi đốt muối kim loại kiềm sinh ra do', a: ['muối cháy trong oxygen', 'electron chuyển từ mức năng lượng cao về mức thấp phát ra ánh sáng', 'kim loại kiềm có ánh kim', 'anion trong muối bị khử'], d: 1, v: ['Quang phổ kế chỉ thấy vài vạch sáng ở bước sóng cố định.', 'Electron bị kích thích bởi nhiệt rồi trở về trạng thái cơ bản, phát photon có năng lượng xác định.', 'Chọn B.'] },
    { q: 'Xét phép thử màu ngọn lửa:', y: [
      ['«BaCl2» cho ngọn lửa màu lục nhạt.', true, '«Ba^2+» phát mạnh ở vùng 500 đến 550 nm.'],
      ['NaCl và «Na2CO3» cho màu ngọn lửa khác nhau vì anion khác nhau.', false, 'Màu do nguyên tố kim loại quyết định, cả hai đều cho màu vàng của sodium.'],
      ['Cần nhúng dây vào HCl đặc và đốt sạch trước mỗi lần thử.', true, 'Để muối cũ không lẫn màu; vết sodium rất dễ lấn át màu khác.'],
      ['«Ca^2+» cho ngọn lửa màu đỏ cam.', true, 'Màu đỏ cam đặc trưng của calcium, vạch mạnh ở khoảng 622 nm.']] },
  ],
  dung(L) {
    const st = { k: 'Na', bay: false, chay: false, kin: null, doan: null, dung: false };
    L.look({ c: [-.2, 1.9, 0], w: 8.1, h: 5.2, az: .1, el: .14 }); L.room.dim(.3);
    const den = K.group(K.cyl(.62, .16, K.M.iron(), 0, .08, 0), K.cyl(.17, 1.5, K.M.brass(), 0, .9, 0), K.cyl(.22, .26, K.M.iron(), 0, .42, 0), K.cyl(.21, .14, K.M.brass(), 0, 1.62, 0), K.tube([[.2, .3, 0], [1, .25, -.4], [2, .1, -1.4], [3.4, .1, -2]], .08, K.plastic('#c8622d', .7)), K.blob(.9)); L.add(den);
    const lua = K.flame(1.05, 2.1); lua.mesh.position.y = 1.66; lua.set('#3f6fe0', '#bcd6ff', '#2f58ff'); lua.U.uK.value = .75; L.add(lua.mesh); L.each.push(dt => lua.tick(dt));
    const quang = K.mesh(new K.THREE.PlaneGeometry(7, 7), new K.THREE.MeshBasicMaterial({ map: (() => { const p = K.plate((g, W, H) => { const s = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); s.addColorStop(0, 'rgba(255,255,255,.75)'); s.addColorStop(.35, 'rgba(255,255,255,.22)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.clearRect(0, 0, W, H); g.fillStyle = s; g.fillRect(0, 0, W, H); }, 2, 2, { k: 128 }); return p.material.map; })(), transparent: true, blending: K.THREE.AdditiveBlending, depthWrite: false, opacity: .25, color: '#3f6fe0' })); quang.position.set(0, 2.6, -.4); quang.castShadow = false; quang.renderOrder = 6; L.add(quang);
    const day = K.group(K.cyl(.045, 1.6, K.glass('#dfe8e6', .3, .5), 0, 1.25, 0), K.cyl(.013, .5, K.M.steel(), 0, .22, 0), K.mesh(new K.THREE.TorusGeometry(.07, .013, 8, 24), K.M.steel(), 0, -.06, 0)), hatM = K.ball(.06, K.plastic('#ffffff', .8), 0, -.06, 0); day.add(hatM); hatM.visible = false; const P0 = K.vec(1.7, 1.15, 1.2); day.position.copy(P0); day.rotation.z = -.5; L.add(day); L.vat.day = day.children[2];
    const dia = {}; DS.forEach((k, i) => { const g = K.group(K.lathe([[0, .02], [.26, .02], [.36, .14], [.37, .15]], K.M.white()), K.mesh(new K.THREE.SphereGeometry(.26, 20, 10, 0, 6.3, 0, 1.2), K.plastic('#fbfbf8', 1), 0, -.1, 0), K.blob(.5)); K.at(g, -2.6 + (i % 3) * .95 + (i > 2 ? -.2 : 0), 0, i > 2 ? 2 : .95); const p = K.plate(M[k].t, .62, .24); p.rotation.x = -.7; p.position.set(0, .06, .48); g.add(p); L.add(g); dia[k] = g; L.on(g, { off: () => st.bay, tap: () => dot(k) }); });
    // quang phổ kế: màn tối có thang bước sóng
    const cv = document.createElement('canvas'); cv.width = 720; cv.height = 220; const g = cv.getContext('2d'), tx = new Vai(cv);
    const veP = (v, a = 1) => { g.fillStyle = '#0b0e10'; g.fillRect(0, 0, 720, 220); const X = w => 30 + (w - 380) / 420 * 660; if (v) for (const [w, i] of v) { const s = g.createLinearGradient(X(w) - 11, 0, X(w) + 11, 0), c = nm(w); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(.5, c); s.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = i * a; g.fillStyle = s; g.fillRect(X(w) - 11, 14, 22, 146); g.globalAlpha = 1; } g.fillStyle = '#cfd8d6'; g.font = '600 24px Saira'; g.textAlign = 'center'; for (let w = 400; w <= 800; w += 100) { g.fillRect(X(w) - 1, 164, 2, 12); g.fillText(w + '', X(w), 204); } tx.needsUpdate = true; }; veP(null);
    const pk = K.group(K.box(3.3, 1.35, .6, K.plastic('#dfe4e2'), 0, .7, 0, .08), K.mesh(new K.THREE.PlaneGeometry(2.95, .9), new K.THREE.MeshBasicMaterial({ map: tx }), 0, .82, .31), K.plate('QUANG PHỔ KẾ (nm)', 1.6, .2, { bg: '#dfe4e2' })); pk.children[2].position.set(0, .2, .311); pk.children.forEach(c => { c.castShadow = false; }); K.at(pk, 2.2, 0, -1.3); pk.rotation.y = -.2; L.add(pk);
    const tia = new Puff('tia', 80); L.add(tia.mesh); L.each.push(dt => tia.tick(dt));
    const nen = new K.THREE.Color('#3f6fe0'), nI = new K.THREE.Color('#bcd6ff'), a = new K.THREE.Color(), b = new K.THREE.Color();
    const pha = k => { const m = M[st.mau]; lua.U.uC.value.copy(a.copy(nen).lerp(b.set(m.c), k)); lua.U.uI.value.copy(a.copy(nI).lerp(b.set(m.l), k)); lua.U.uB.value.copy(a.set('#2f58ff').lerp(b.set(m.c), k * .7)); lua.U.uK.value = .75 + .25 * k; quang.material.color.copy(a.copy(nen).lerp(b.set(m.c), k)); quang.material.opacity = .25 + .55 * k; L.room.fire.position.set(0, 3, .6); L.room.fire.color.copy(a); L.room.fire.intensity = 4 + 26 * k; veP(m.v, k); };
    st.mau = 'Na'; pha(0);
    async function dot(k, kin) {
      if (st.bay) return; st.bay = true; st.k = kin ? st.k : k; L.ui(); if (!kin) L.room.board([{ t: `${M[k].i}`, s: 130 }]); else L.room.board([{ t: '?', s: 200 }]);
      const d = dia[k].position, r0 = day.rotation.z; const di = async (p, q, rz0, rz1, t = .7) => L.tw(t, u => { day.position.lerpVectors(p, q, u); day.position.y += Math.sin(u * Math.PI) * .5; day.rotation.z = rz0 + (rz1 - rz0) * u; });
      const pD = kin ? K.vec(1.9, .3, 1.9) : K.vec(d.x, .28, d.z), pL = K.vec(.12, 2.5, .12); if (!kin) await di(P0, pD, r0, 0); hatM.visible = true; snd.glass(); await L.wait(.25); await di(kin ? P0 : pD, pL, kin ? r0 : 0, -.55, .8);
      st.mau = k; const xi = snd.fizz(1500); xi.set(.6); await L.tw(3.4, (_, u) => { const q = u < .18 ? u / .18 : u > .82 ? (1 - u) / .18 : 1; pha(q); if (Math.random() < .5 * q) tia.spawn({ p: [rnd(-.12, .12), 2.5, rnd(-.1, .1)], v: [rnd(-.3, .3), rnd(1.4, 2.8), rnd(-.2, .2)], life: .8, size: rnd(.05, .12), color: M[k].c, a: .9 }); }, x => x); xi.stop(); hatM.visible = false; pha(0); veP(M[k].v, .85);
      if (!kin) L.ghi({ muoi: M[k].t, ion: M[k].i, mau: M[k].mau, vach: M[k].v.reduce((p, q) => q[1] > p[1] ? q : p)[0], k }); await di(pL, P0, -.55, r0); st.bay = false; L.ui();
    }
    const biMat = () => { st.kin = DS[Math.floor(Math.random() * DS.length)]; st.doan = null; dot(st.kin, true); };
    return {
      st, doc: () => st.doan ? [['Mẫu bí mật', st.doan === st.kin ? `Đúng, ${M[st.kin].i}` : 'Chưa đúng, nhìn lại vạch phổ']] : [],
      dk: () => [
        { loai: 'chon', ten: 'Đốt muối', v: st.k, ds: DS.map(k => [k, M[k].t]), dat: k => { st.kin = null; st.doan = null; dot(k); }, tat: st.bay },
        { loai: 'nut', phu: 1, ten: st.kin ? 'Đốt lại mẫu bí mật' : 'Đốt mẫu bí mật', lam: () => st.kin && st.doan !== st.kin ? dot(st.kin, true) : biMat(), tat: st.bay },
        ...(st.kin && !st.bay ? [{ loai: 'chon', ten: 'Mẫu bí mật chứa ion nào?', v: st.doan, ds: DS.map(k => [k, M[k].i]), dat: k => { st.doan = k; if (k === st.kin) st.dung = true; snd.note(k === st.kin ? 1040 : 260, .25, .07); L.ui(); } }] : []),
      ],
    };
  },
};
