import * as K from '../lab/kit.js';
import { nho, ketTua, khoi, tron } from '../lab/hoa.js';
import { so } from '../rich.js';

const THU = {
  et: { t: 'Acetaldehyde', ct: '«CH3CHO»', nhom: '-CHO', co: 1 }, gl: { t: 'Glucose', ct: '«C6H12O6»', nhom: '-CHO (mạch hở)', co: 1 },
  ac: { t: 'Acetone', ct: '«CH3COCH3»', nhom: '>C=O (ketone)', co: 0 }, ol: { t: 'Ethanol', ct: '«C2H5OH»', nhom: '-OH', co: 0 },
};
export default {
  dungCu: ['Ống nghiệm thật sạch', 'Dung dịch «AgNO3» 1%, «NH3» 5%', 'Acetaldehyde 5%, glucose, acetone, ethanol', 'Cốc nước nóng 60 đến 70 °C', 'Nhiệt kế'],
  buoc: [
    { t: 'Cho dung dịch «AgNO3» vào ống nghiệm', vat: 'ong', ok: (s, r) => s.b > 0 || r.length > 0 },
    { t: 'Nhỏ «NH3» tới khi kết tủa nâu vừa tan hết', ok: (s, r) => s.b > 1 || r.length > 0 },
    { t: 'Thêm acetaldehyde, ngâm ống vào nước nóng và chờ', ok: (s, r) => r.some(a => a.k === 'et') },
    { t: 'Làm lại với acetone hoặc ethanol để so sánh', ok: (s, r) => r.some(a => a.k === 'ac' || a.k === 'ol') },
  ],
  bang: { cot: [{ k: 'chat', ten: 'Chất thử' }, { k: 'nhom', ten: 'Nhóm chức' }, { k: 'ht', ten: 'Hiện tượng' }, { k: 'kl', ten: 'Phản ứng tráng bạc' }] },
  ketLuan: [
    { thay: 'Nhỏ «NH3», kết tủa nâu xuất hiện rồi tan hết, dung dịch trong suốt trở lại.', biet: '«Ag^+» tạo «Ag2O» màu nâu đen, sau đó tan trong «NH3» dư thành phức «[Ag(NH3)2]OH». Đó là thuốc thử Tollens.', cau: [[4, 'ý a']] },
    { thay: 'Thêm acetaldehyde và ngâm nước nóng, thành ống nghiệm sáng bóng như gương.', biet: '«CH3CHO + 2[Ag(NH3)2]OH → CH3COONH4 + 2Ag↓ + 3NH3 + H2O». Nhóm -CHO bị oxi hoá, «Ag^+» bị khử thành Ag bám lên thành ống.', cau: [[2, 'tính khối lượng bạc'], [3, 'vai trò của aldehyde']] },
    { thay: 'Acetone và ethanol để bao lâu cũng không có gương.', biet: 'Ketone và alcohol không có nhóm -CHO nên không phản ứng với thuốc thử Tollens. Phản ứng này dùng để phân biệt aldehyde với ketone.', cau: [[1, 'chọn chất tham gia tráng bạc'], [4, 'ý d']] },
  ],
  cau: [
    { q: 'Chất nào tham gia phản ứng tráng bạc?', a: ['«CH3COCH3»', '«C2H5OH»', '«CH3CH2CHO»', '«CH3COOH»'], d: 2, v: ['Chỉ ống chứa aldehyde mới có lớp bạc sáng.', 'Thuốc thử Tollens oxi hoá nhóm -CHO. Acetone là ketone, ethanol là alcohol, «CH3COOH» không có nhóm -CHO.', '«CH3CH2CHO» (propanal) là aldehyde. Chọn C.'] },
    { q: 'Cho 4,4 g «CH3CHO» phản ứng hoàn toàn với thuốc thử Tollens dư. Khối lượng Ag thu được là', a: ['10,8 g', '21,6 g', '32,4 g', '43,2 g'], d: 1, v: ['Lớp bạc bám trên thành ống là sản phẩm khử của «Ag^+».', '1 mol «CH3CHO» cho 2 mol Ag.', 'n = 4,4/44 = 0,1 mol nên n_{Ag} = 0,2 mol, m = 0,2 × 108 = 21,6 g. Chọn B.'] },
    { q: 'Trong phản ứng tráng bạc, acetaldehyde đóng vai trò', a: ['chất oxi hoá', 'môi trường', 'chất xúc tác', 'chất khử'], d: 3, v: ['«Ag^+» trong dung dịch biến thành Ag kim loại.', '«Ag^+» nhận electron (bị khử), nhóm -CHO nhường electron (bị oxi hoá thành muối của acid).', 'Acetaldehyde là chất khử. Chọn D.'] },
    { q: 'Xét thí nghiệm tráng bạc bằng acetaldehyde:', y: [
      ['Kết tủa nâu đen xuất hiện lúc đầu khi nhỏ «NH3» là silver(I) oxide.', true, '«2AgNO3 + 2NH3 + H2O → Ag2O↓ + 2NH4NO3».'],
      ['Nên đun sôi mạnh ống nghiệm để bạc bám đẹp hơn.', false, 'Chỉ ngâm nước nóng khoảng 60 đến 70 °C. Đun sôi làm bạc tách nhanh thành bột đen.'],
      ['1 mol HCHO phản ứng với thuốc thử Tollens dư cho tối đa 4 mol Ag.', true, 'HCHO coi như có hai nhóm -CHO nên cho 4 mol Ag.'],
      ['Acetone cũng tạo gương bạc vì có nhóm C=O.', false, 'Nhóm C=O của ketone không bị thuốc thử Tollens oxi hoá.']] },
  ],
  dung(L) {
    const st = { k: 'et', b: 0, bay: false, T: 25 };
    L.look({ c: [-.1, 1.95, 0], w: 7.9, h: 5.2, az: .2, el: .16 });
    const X0 = -.9, g = K.group(K.box(1.1, .12, 1, K.M.wood(), 0, .3, 0), K.box(.12, 1.5, 1, K.M.wood(), -.5, .75, 0), K.box(.12, 1.5, 1, K.M.wood(), .5, .75, 0), K.blob(.9)), tr = K.group(K.box(.3, .1, 1, K.M.wood(), -.35, 1.3, 0), K.box(.3, .1, 1, K.M.wood(), .35, 1.3, 0)); g.add(tr); K.at(g, X0, 0, 0); L.add(g);
    const ong = K.testTube(.27, 2.1); K.at(ong, X0, .37, 0); L.add(ong); L.vat.ong = ong.g;
    const bac = K.lathe(ong.prof.map(([r, y]) => [Math.max(0, r - .012), y + .008]).filter(p => p[1] < 1.2).concat([[.258, 1.12]]), new K.THREE.MeshStandardMaterial({ color: '#f1f3f4', metalness: 1, roughness: .05, envMapIntensity: 1.7, transparent: true, opacity: 0, side: K.THREE.DoubleSide }), 48); bac.castShadow = false; bac.renderOrder = 5; bac.visible = false; ong.g.add(bac);
    const nc = K.beaker(.95, 1.5, { ticks: 0 }); K.at(nc, 1.6, 0, .1); nc.liq.level = 1.1; nc.liq.set('#dfeef2', .26); L.add(nc); khoi(L, { p: [1.6, 1.15, .1], r: .7, a: .13, co: .7, v: .6, life: 2.4, rate: 6 });
    const nk = K.thermo(2.5, 0, 100); nk.set(66); K.at(nk, 2.2, .1, -.1); nk.g.rotation.z = -.15; L.add(nk.g);
    const lo = [['«AgNO3»', -3.1, .9, { brown: 1 }], ['«NH3»', -2.5, -.9, {}]].map(([t, x, z, o]) => { const b = K.bottle(t, { r: .36, h: 1.05, ...o }); K.at(b, x, 0, z); L.add(b); return b; }); let mau; const dr = K.dropper(); K.at(dr, -.1, .1, 1.7); dr.g.rotation.z = -1.3; L.add(dr);
    const doiMau = () => { if (mau) mau.g.removeFromParent(); mau = K.bottle(THU[st.k].ct, { r: .36, h: 1.05, band: '#cf3c10' }); K.at(mau, .2, 0, -1.6); L.add(mau); };
    const bang = i => L.room.board([{ t: ['«AgNO3»', '«Ag^+ + 2NH3 → [Ag(NH3)2]^+»', '«RCHO + 2[Ag(NH3)2]OH → RCOONH4 + 2Ag↓ + 3NH3 + H2O»'][i], s: 80 }]);
    const lai = () => { st.b = 0; ong.fill = 0; ong.liq.turb(0); ong.liq.sed(0); ong.liq.set('#e3f0f2', .3); bac.visible = false; bac.material.opacity = 0; K.at(ong, X0, .37, 0); doiMau(); bang(0); L.touch(); L.ui(); };
    lai();
    const mieng = () => ({ x: X0, y: .37 + 2.15, z: 0 });
    const B = [
      async () => { await nho(L, dr, mieng(), 5, () => .37 + ong.liq.level, '#e3f0f2', n => { ong.fill = .07 * n; }); },
      async () => { bang(1); await nho(L, dr, mieng(), 9, () => .37 + ong.liq.level, '#e3f0f2', n => { ong.fill = .35 + n * .008; const d = n <= 4 ? n / 4 : Math.max(0, 1 - (n - 4) / 4.5); ong.liq.turb(d * .88, '#5b3f2b'); }, { nghi: .32 }); ong.liq.turb(0); },
      async () => { await nho(L, dr, mieng(), 5, () => .37 + ong.liq.level, '#f3ecd9', n => { ong.fill = .422 + n * .012; }); },
      async () => {
        const t = THU[st.k]; bang(2); await L.tw(.6, k => { ong.g.position.y = .37 + 1.75 * k; }); await L.tw(.6, k => { ong.g.position.x = X0 + (1.45 - X0) * k; ong.g.position.z = .1 * k; }); await L.tw(.6, k => { ong.g.position.y = 2.12 - 1.95 * k; });
        if (t.co) { bac.visible = true; await L.tw(5.5, (k, u) => { const e = u * u; bac.material.opacity = e; ong.liq.turb(Math.sin(Math.min(1, u * 1.6) * Math.PI) * .55, '#6d6a66'); ong.liq.set(tron('#e3f0f2', '#cfd3d4', u), .3); }, x => x); } else await L.wait(4);
        await L.tw(.6, k => { ong.g.position.y = .17 + 1.95 * k; }); await L.tw(.6, k => { ong.g.position.x = 1.45 + (X0 - 1.45) * k; ong.g.position.z = .1 * (1 - k); }); await L.tw(.6, k => { ong.g.position.y = 2.12 - 1.75 * k; });
        L.ghi({ chat: `${t.t} ${t.ct}`, k: st.k, nhom: t.nhom, ht: t.co ? 'Thành ống sáng như gương' : 'Không đổi', kl: t.co ? 'Có' : 'Không' });
      }];
    const lam = async () => { if (st.bay) return; if (st.b > 3) return lai(); st.bay = true; L.ui(); await B[st.b](); st.b++; st.bay = false; L.ui(); };
    L.on(ong, { off: () => st.bay || st.b > 3, tap: lam });
    return {
      st, dk: () => [
        { loai: 'nut', phu: st.b > 3, ten: ['Cho «AgNO3» vào ống nghiệm', 'Nhỏ dung dịch «NH3»', `Thêm ${THU[st.k].t.toLowerCase()}`, 'Ngâm vào nước nóng', 'Rửa ống, làm lại'][st.b], lam, tat: st.bay },
        { loai: 'chon', ten: 'Chất thử', v: st.k, ds: Object.entries(THU).map(([k, t]) => [k, t.t]), dat: v => { st.k = v; if (st.b > 2) lai(); else { doiMau(); L.ui(); } }, tat: st.bay },
      ],
    };
  },
};
