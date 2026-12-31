import * as K from '../lab/kit.js';
import { gia, nho, ketTua } from '../lab/hoa.js';
import { snd } from '../sound.js';

const ION = { F: { t: 'NaF', kt: 'Không có', ht: 'Trong suốt, không đổi' }, Cl: { t: 'NaCl', m: '#fbfbf6', kt: '«AgCl»', ht: 'Kết tủa trắng' }, Br: { t: 'NaBr', m: '#f1e7ae', kt: '«AgBr»', ht: 'Kết tủa vàng nhạt' }, I: { t: 'NaI', m: '#efd13a', kt: '«AgI»', ht: 'Kết tủa vàng đậm' } }, DS = Object.keys(ION);
export default {
  dungCu: ['Giá với 4 ống nghiệm', 'Dung dịch NaF, NaCl, NaBr, NaI', 'Dung dịch «AgNO3», ống nhỏ giọt', '4 mẫu mất nhãn'],
  buoc: [
    { t: 'Nhỏ «AgNO3» vào ống NaCl', vat: 'ong1', ok: (s, r) => r.some(a => a.i === 'Cl') },
    { t: 'Nhỏ «AgNO3» vào ba ống còn lại, so màu kết tủa', ok: (s, r) => DS.every(d => r.some(a => a.i === d)) },
    { t: 'Chuyển sang mẫu mất nhãn, nhỏ «AgNO3» rồi gọi tên từng ống', ok: s => s.dung === 4 },
  ],
  bang: { cot: [{ k: 'ong', ten: 'Ống nghiệm' }, { k: 'ht', ten: 'Khi thêm «AgNO3»' }, { k: 'kt', ten: 'Chất kết tủa' }] },
  ketLuan: [
    { thay: 'Ống NaCl có kết tủa trắng, NaBr vàng nhạt, NaI vàng đậm.', biet: 'Ion halide gặp «Ag^+» tạo muối bạc không tan: «Ag^+ + X^- → AgX↓». Màu đậm dần từ AgCl, AgBr đến AgI.', cau: [[1, 'nhận ra ion từ màu kết tủa'], [3, 'tính khối lượng kết tủa']] },
    { thay: 'Ống NaF vẫn trong suốt.', biet: 'AgF tan trong nước nên không có kết tủa. Đó cũng là dấu hiệu để nhận ra «F^-».', cau: [[2, 'dung dịch không tạo kết tủa'], [4, 'ý c']] },
    { thay: 'Các mẫu mất nhãn được gọi tên đúng chỉ nhờ một thuốc thử.', biet: '«AgNO3» là thuốc thử của ion halide. Đây là phản ứng trao đổi ion, số oxi hoá các nguyên tố không đổi.', cau: [[4, 'ý b và ý d']] },
  ],
  cau: [
    { q: 'Nhỏ dung dịch «AgNO3» vào dung dịch X thấy kết tủa vàng đậm. X chứa ion', a: ['«F^-»', '«Cl^-»', '«Br^-»', '«I^-»'], d: 3, v: ['Trong bốn ống, chỉ ống NaI cho kết tủa vàng đậm.', '«Ag^+ + I^- → AgI↓», AgI màu vàng. AgBr chỉ vàng nhạt, AgCl trắng.', 'Chọn D.'] },
    { q: 'Dung dịch nào không tạo kết tủa với «AgNO3»?', a: ['NaF', 'NaCl', 'NaBr', 'NaI'], d: 0, v: ['Ống NaF không đổi sau khi thêm «AgNO3».', 'AgF tan tốt trong nước, khác với AgCl, AgBr, AgI.', 'Chọn A.'] },
    { q: 'Cho 100 mL dung dịch NaCl 0,1 M tác dụng với «AgNO3» dư. Khối lượng kết tủa là', a: ['0,585 g', '1,435 g', '1,880 g', '14,35 g'], d: 1, v: ['Kết tủa trắng lắng xuống đáy ống NaCl.', '«AgNO3 + NaCl → AgCl↓ + NaNO3», M(AgCl) = 143,5 g/mol.', 'n = 0,1 × 0,1 = 0,01 mol; m = 0,01 × 143,5 = 1,435 g. Chọn B.'] },
    { q: 'Nhỏ dung dịch «AgNO3» vào bốn ống NaF, NaCl, NaBr, NaI. Xét từng ý:', y: [
      ['Ống NaBr có kết tủa AgBr màu vàng nhạt.', true, '«Ag^+ + Br^- → AgBr↓», AgBr có màu vàng nhạt.'],
      ['Phương trình ion thu gọn ở ống NaCl là «Ag^+ + Cl^- → AgCl↓».', true, '«Na^+» và «NO3^-» không tham gia phản ứng.'],
      ['Có thể phân biệt NaF với NaCl bằng «AgNO3».', true, 'NaCl cho kết tủa trắng, NaF không có hiện tượng.'],
      ['Phản ứng giữa «AgNO3» và NaCl là phản ứng oxi hoá - khử.', false, 'Số oxi hoá của mọi nguyên tố giữ nguyên, đây là phản ứng trao đổi.']] },
  ],
  dung(L) {
    const st = { che: 'Biết tên', chon: 1, bay: false, mau: DS, da: [], goi: {}, dung: null };
    L.look({ c: [.25, 1.55, 0], w: 6.4, h: 4.4, az: .16, el: .16 });
    L.room.board([{ t: '«Ag^+ + X^- → AgX↓»', s: 110 }]);
    const g = gia(4, .95, { r: .24 }); L.add(g.g); let ong = [], nhan = [];
    const lo = K.bottle('«AgNO3»', { r: .4, h: 1.1, brown: 1, fill: .6 }); K.at(lo, -2.2, 0, -1.3); L.add(lo);
    const nhoG = K.dropper(); nhoG.g.rotation.z = -.4; K.at(nhoG, 2.15, .5, 1.1); const de = K.box(.9, .35, .6, K.M.wood(), 2.4, .18, 1.1); L.add(nhoG.g, de);
    const chi = K.mesh(new K.THREE.ConeGeometry(.13, .24, 20), K.plastic('#0077ad')); chi.rotation.x = Math.PI; chi.castShadow = false; L.add(chi);
    const xep = () => { chi.position.set(g.x[st.chon], 2.75, 0); chi.visible = !st.bay && st.da.length < 4; L.touch(); L.ui(); };
    const lai = () => {
      ong.forEach(o => { L.hits = L.hits.filter(p => p.userData.h.obj !== o.g); o.g.removeFromParent(); }); nhan.forEach(n => n.removeFromParent()); st.da = []; st.goi = {}; st.dung = null; const kin = st.che !== 'Biết tên'; st.mau = kin ? [...DS].sort(() => Math.random() - .5) : DS;
      ong = st.mau.map((d, i) => { const v = K.testTube(.21, 1.75); K.at(v, g.x[i], g.y, 0); v.fill = .5; v.liq.set('#e3f0f2', .3); L.add(v); L.vat['ong' + i] = v.g; L.on(v, { off: () => st.bay, tap: () => { st.chon = i; snd.glass(); xep(); } }); return v; });
      nhan = st.mau.map((d, i) => { const p = K.plate(kin ? 'Mẫu ' + (i + 1) : ION[d].t, .74, .3, { bg: '#fff' }); p.position.set(g.x[i], 1.31, .53); p.castShadow = false; L.add(p); return p; }); xep();
    };
    lai();
    async function them() {
      const i = st.chon; if (st.bay || st.da.includes(i)) return; st.bay = true; xep(); const v = ong[i], ion = st.mau[i], m = ION[ion]; let tua;
      await nho(L, nhoG, { x: g.x[i], y: g.y + 1.85, z: 0 }, 6, () => g.y + v.liq.level, '#e3f0f2', n => { v.fill = .5 + n * .012; if (n === 1 && m.m) tua = ketTua(L, v, { mau: m.m, cao: .42, dam: .95, con: .3, sec: 3.4 }); });
      await tua; st.da.push(i); if (st.che === 'Biết tên') L.ghi({ ong: m.t, ht: m.ht, kt: m.kt, i: ion }); const con = [0, 1, 2, 3].find(j => !st.da.includes(j)); if (con != null) st.chon = con; st.bay = false; xep();
    }
    const kin = () => st.che !== 'Biết tên', tenOng = i => kin() ? 'Mẫu ' + (i + 1) : ION[st.mau[i]].t;
    return {
      st, doc: () => st.dung != null ? [['Đúng', st.dung + '/4']] : [],
      dk: () => [
        st.da.length < 4 ? { loai: 'nut', ten: `Nhỏ «AgNO3» vào ống ${tenOng(st.chon)}`, lam: them, tat: st.bay || st.da.includes(st.chon) } : { loai: 'nut', phu: 1, ten: kin() ? 'Bốn mẫu mới' : 'Rửa ống, làm lại', lam: lai },
        { loai: 'chon', ten: 'Ống nghiệm', v: st.chon, ds: [0, 1, 2, 3].map(i => [i, tenOng(i)]), dat: v => { st.chon = v; xep(); }, tat: st.bay },
        ...(kin() && st.da.length === 4 ? [...[0, 1, 2, 3].map(i => ({ loai: 'chon', ten: `Mẫu ${i + 1} chứa ion`, v: st.goi[i], ds: DS.map(d => [d, `«${d}^-»`]), dat: v => { st.goi[i] = v; st.dung = null; L.ui(); } })), { loai: 'nut', ten: 'Kiểm tra', tat: Object.keys(st.goi).length < 4, lam: () => { st.dung = [0, 1, 2, 3].filter(i => st.goi[i] === st.mau[i]).length; snd.note(st.dung === 4 ? 1040 : 260, .25, .07); L.ui(); } }] : []),
        { loai: 'chon', ten: 'Chế độ', v: st.che, ds: [['Biết tên', 'Ống có nhãn'], ['Mất nhãn', 'Mẫu mất nhãn']], dat: v => { st.che = v; lai(); }, tat: st.bay },
      ],
    };
  },
};
