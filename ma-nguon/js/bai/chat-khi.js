import * as K from '../lab/kit.js';
import { so } from '../rich.js';

const PV = 30 / 300, R = .95, CAO = 5.2, VM = 60; // p (10^5 Pa).V (cm³)/T = 0,1; xi lanh cao 5,2 ứng với 60 cm³
const { THREE } = K, h = V => CAO * V / VM, B = 'Giữ T', C = 'Giữ p';
export default {
  dungCu: ['Xi lanh thủy tinh có pít-tông và thước đo thể tích', 'Áp kế', 'Bình nước điều nhiệt bao quanh xi lanh', 'Nhiệt kế'],
  buoc: [
    { t: 'Giữ nhiệt độ, nén khí từ từ, ghi p và V ở 5 vị trí', vat: 'pit', ok: (s, r) => r.filter(a => a.k === B).length > 4 },
    { t: 'Đổi nhiệt độ rồi ghi thêm 3 điểm cho đường đẳng nhiệt thứ hai', ok: (s, r) => { const n = {}; for (const a of r) if (a.k === B) n[a.T] = (n[a.T] || 0) + 1; return Object.values(n).filter(x => x > 2).length > 1; } },
    { t: 'Chuyển sang giữ áp suất, tăng nhiệt độ, ghi V ở 4 mức', ok: (s, r) => r.filter(a => a.k === C).length > 3 },
  ],
  bang: { cot: [{ k: 'k', ten: 'Cách làm' }, { k: 'p', ten: 'p', dv: '10^5 Pa', so: 2 }, { k: 'V', ten: 'V', dv: 'cm^3', so: 1 }, { k: 'T', ten: 'T', dv: 'K', so: 0 }, { k: 'pV', ten: 'pV', so: 1 }, { k: 'VT', ten: 'V/T', so: 3 }, { k: 'pVT', ten: 'pV/T', so: 3 }] },
  doThi: [
    { ten: 'Đường đẳng nhiệt p theo V', x: 'V', y: 'p', xl: 'V (cm³)', yl: 'p (10⁵ Pa)', x1: 64, y1: 2.6, cong: { hs: q => q[0] * q[1], f: (x, k) => k / x }, loc: r => { const c = r.filter(a => a.k === B), T = c.at(-1)?.T; return c.filter(a => a.T === T); } },
    { ten: 'Đường đẳng áp V theo T', x: 'T', y: 'V', xl: 'T (K)', yl: 'V (cm³)', x1: 380, fit: 'goc', loc: r => r.filter(a => a.k === C), kq: f => `Đường thẳng kéo dài đi qua gốc tọa độ, V/T = ${so(f.a, 3)} cm^3/K` },
  ],
  ketLuan: [
    { thay: 'Nén V còn một nửa thì p tăng gấp đôi. Cột pV gần như không đổi.', biet: 'Định luật Boyle: ở nhiệt độ không đổi, pV = hằng số. Đường đẳng nhiệt p theo V là một nhánh hypebol.', cau: [[1, 'tính p khi nén đẳng nhiệt'], [3, 'dạng đường đẳng nhiệt']] },
    { thay: 'Giữ áp suất, đun nóng thì pít-tông tự dâng lên. Cột V/T gần như không đổi.', biet: 'Định luật Charles: ở áp suất không đổi, V tỉ lệ thuận với nhiệt độ tuyệt đối T, đơn vị kelvin.', cau: [[2, 'V tăng mấy lần khi đổi °C'], [4, 'ý c, giãn đẳng áp']] },
    { thay: 'Mọi lần ghi, dù làm cách nào, cột pV/T đều cho cùng một số.', biet: 'Phương trình trạng thái: pV/T = hằng số với một lượng khí xác định. Boyle và Charles là hai trường hợp riêng.', cau: [[4, 'ý a']] },
    { thay: 'Nén lại, các phân tử chật chỗ, đập vào thành dày hơn. Đun nóng, phân tử chạy nhanh hơn.', biet: 'Áp suất khí sinh ra do phân tử va chạm vào thành bình. Động năng trung bình của phân tử tỉ lệ với T.', cau: [[4, 'ý b và ý d']] },
  ],
  cau: [
    { q: 'Nén đẳng nhiệt một lượng khí từ 30 cm^3 ở áp suất 1,0.10^5 Pa còn 12 cm^3. Áp suất khí là', a: ['0,4.10^5 Pa', '1,8.10^5 Pa', '2,5.10^5 Pa', '3,0.10^5 Pa'], d: 2, v: ['Kéo pít-tông xuống, kim áp kế quay lên; tích pV giữ nguyên.', 'T không đổi: p_1V_1 = p_2V_2.', 'p_2 = 1,0.10^5 × 30/12 = 2,5.10^5 Pa. Chọn C.'] },
    { q: 'Giữ áp suất không đổi, đun một lượng khí từ 27 °C lên 127 °C. Thể tích khí', a: ['tăng 4,7 lần', 'tăng 4/3 lần', 'tăng 100 lần', 'giảm 3/4 lần'], d: 1, v: ['Cột V/T chỉ không đổi khi T tính bằng kelvin.', 'V_2/V_1 = T_2/T_1 với T = t + 273.', 'V_2/V_1 = 400/300 = 4/3. Dùng thẳng 127/27 là mắc bẫy. Chọn B.'] },
    { q: 'Trong hệ tọa độ (V, p), đường đẳng nhiệt của một lượng khí xác định là', a: ['đường thẳng đi qua gốc tọa độ', 'đường thẳng song song trục V', 'một nhánh hypebol', 'một nhánh parabol'], d: 2, v: ['Nối các điểm đo được một đường cong đi xuống, không bao giờ chạm trục.', 'pV = hằng số nên p = hằng số/V.', 'Đó là một nhánh hypebol. Chọn C.'] },
    { q: 'Xi lanh chứa khí ở 40 cm^3; 1,0.10^5 Pa; 300 K. Xét từng ý:', y: [
      ['Nén đẳng nhiệt còn 20 cm^3 thì áp suất là 2,0.10^5 Pa.', true, 'V giảm một nửa, T không đổi nên p tăng gấp đôi.'],
      ['Khi nén đẳng nhiệt, động năng trung bình của phân tử khí tăng.', false, 'Động năng trung bình chỉ phụ thuộc T. T không đổi thì động năng trung bình không đổi.'],
      ['Giữ áp suất, tăng nhiệt độ lên 360 K thì thể tích là 48 cm^3.', true, 'V_2 = 40 × 360/300 = 48 cm^3.'],
      ['Nén đẳng nhiệt còn một nửa thể tích thì số phân tử trong mỗi cm^3 tăng gấp đôi.', true, 'Số phân tử không đổi mà thể tích còn một nửa nên mật độ gấp đôi.']] },
  ],
  dung(L) {
    const st = { k: B, V: 45, T: 300, p0: 1 }, p = () => st.k === B ? PV * st.T / st.V : st.p0, V = () => st.k === B ? st.V : PV * st.T / st.p0;
    L.look({ c: [.2, 3.5, 0], w: 9.6, h: 8.2, az: .24, el: .12 });
    L.room.board([{ t: 'pV / T = hằng số', s: 74, x: .78 }]);
    const Y0 = .75; L.add(K.cyl(1.7, .22, K.M.iron(), 0, .11, 0), K.cyl(1.15, .5, K.M.dark(), 0, .45, 0), K.blob(2.6));
    const ong = K.mesh(new THREE.CylinderGeometry(R + .04, R + .04, CAO + .5, 48, 1, true), K.glass('#c7dbd7', .05, .6), 0, Y0 + CAO / 2 + .25, 0); L.add(ong);
    const ao = K.mesh(new THREE.CylinderGeometry(1.55, 1.55, CAO + .3, 48, 1, true), K.glass('#8fc6de', .1, .35), 0, Y0 + CAO / 2 + .1, 0); ao.renderOrder = 6; L.add(ao, K.cyl(1.62, .14, K.M.iron(), 0, Y0 - .02, 0), K.mesh(new THREE.TorusGeometry(1.55, .05, 8, 48).rotateX(Math.PI / 2), K.M.iron(), 0, Y0 + CAO + .25, 0));
    const pit = K.group(K.cyl(R - .02, .26, K.plastic('#c2261a'), 0, .13, 0), K.cyl(.12, 3.2, K.M.steel(), 0, 1.8, 0), K.cyl(.55, .2, K.M.dark(), 0, 3.4, 0)); L.add(pit); L.vat.pit = pit.children[2]; const nang = K.cyl(.42, .34, K.M.brass(), 0, 3.68, 0); pit.add(nang);
    const th = K.ruler(CAO, 0, VM, { vertical: true, w: .36, mm: false }); K.at(th, 1.86, Y0 + CAO / 2, .1); L.add(th);
    const ap = K.dial('ÁP KẾ', 0, 3, '10^5 Pa', { w: 1.9, h: 1.9, n: 15 }), nk = K.digi('NHIỆT ĐỘ', ' K', { w: 1.8, h: 1.1, d: .75, led: '#7dc8ff' }); K.at(ap, -3.1, 0, 1); K.at(nk, 3.2, 0, 1.3); ap.g.rotation.y = .3; nk.g.rotation.y = -.3; L.add(ap.g, nk.g, K.tube([[-2.6, .9, .6], [-2, .6, .2], [-1.2, .5, 0]], .06, K.M.copper()));
    // phân tử khí
    const N = 130, ds = Array.from({ length: N }, () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (R - .12), d = new THREE.Vector3().randomDirection(); return { x: Math.cos(a) * r, y: Math.random(), z: Math.sin(a) * r, d, s: .7 + Math.random() * .7 }; });
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 12, 8), K.plastic('#0077ad', .35), N), m4 = new THREE.Matrix4(); im.frustumCulled = false; im.renderOrder = 1; L.add(im);
    const mau = new THREE.Color(), lanh = new THREE.Color('#0077ad'), nong = new THREE.Color('#d8432a');
    let H = h(V());
    const xep = () => { ap.set(p()); nk.show(String(st.T)); nang.visible = st.k === C; ao.material.color.copy(mau.set('#7fc0dc').lerp(new THREE.Color('#f0a07c'), (st.T - 270) / 90)); im.material.color.copy(mau.copy(lanh).lerp(nong, (st.T - 270) / 90)); L.touch(); L.ui(); };
    xep();
    L.each.push(dt => {
      const dich = h(V()); H += (dich - H) * Math.min(1, dt * 9); pit.position.y = Y0 + H; const v = 2.6 * Math.sqrt(st.T / 300);
      ds.forEach((q, i) => { q.x += q.d.x * v * q.s * dt; q.z += q.d.z * v * q.s * dt; let y = q.y * H + q.d.y * v * q.s * dt; const r = Math.hypot(q.x, q.z), rm = R - .1; if (r > rm) { const nx = q.x / r, nz = q.z / r, dn = q.d.x * nx + q.d.z * nz; if (dn > 0) { q.d.x -= 2 * dn * nx; q.d.z -= 2 * dn * nz; } q.x = nx * rm; q.z = nz * rm; } if (y < .08) { y = .08; q.d.y = Math.abs(q.d.y); } if (y > H - .08) { y = H - .08; q.d.y = -Math.abs(q.d.y); } q.y = y / H; im.setMatrixAt(i, m4.makeTranslation(q.x, Y0 + y, q.z)); });
      im.instanceMatrix.needsUpdate = true; return true;
    });
    const datV = v => { st.V = Math.max(15, Math.min(60, Math.round(v))); xep(); };
    L.on(pit, { off: () => st.k !== B, drag: q => datV((q.y - st.lech - Y0) / CAO * VM), start(q) { st.lech = q.y - Y0 - h(st.V); } }, .2);
    const ghi = () => { const e = () => 1 + (Math.random() - .5) * .012, a = +(p() * e()).toFixed(2), b = +(V() * e()).toFixed(1); L.ghi({ k: st.k, p: a, V: b, T: st.T, pV: +(a * b).toFixed(1), VT: +(b / st.T).toFixed(3), pVT: +(a * b / st.T).toFixed(3) }); };
    return {
      st, doc: () => [['p', so(p(), 2) + ' .10^5 Pa'], ['V', so(V(), 1) + ' cm^3'], ['T', st.T + ' K']],
      dk: () => [
        { loai: 'chon', ten: 'Đại lượng giữ không đổi', v: st.k, ds: [[B, 'Nhiệt độ (Boyle)'], [C, 'Áp suất (Charles)']], dat: v => { if (v === C) st.p0 = Math.max(.6, Math.min(1.5, +(PV * st.T / st.V).toFixed(2))); else st.V = Math.round(PV * st.T / st.p0); st.k = v; xep(); } },
        ...(st.k === B ? [{ loai: 'keo', ten: 'Thể tích V', v: st.V, min: 15, max: 60, buoc: 1, dv: 'cm^3', dat: datV }] : []),
        { loai: 'keo', ten: 'Nhiệt độ T', v: st.T, min: 270, max: 360, buoc: 10, dv: 'K', dat: v => { st.T = v; xep(); } },
        { loai: 'nut', ten: 'Ghi p, V, T', lam: ghi },
      ],
    };
  },
};
