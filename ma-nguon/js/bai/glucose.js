import * as K from '../lab/kit.js';
import { nho, ketTua, khoi, sui, tron } from '../lab/hoa.js';
import { snd } from '../sound.js';

const CH = {
  glu: { t: 'Glucose', lanh: 'Kết tủa tan, dung dịch xanh lam đậm', nong: 'Kết tủa đỏ gạch', kl: 'Có nhiều -OH kề nhau và có tính khử', oh: 1, kh: 1 },
  fru: { t: 'Fructose', lanh: 'Kết tủa tan, dung dịch xanh lam đậm', nong: 'Kết tủa đỏ gạch', kl: 'Trong kiềm chuyển hóa thành glucose', oh: 1, kh: 1 },
  sac: { t: 'Saccharose', lanh: 'Kết tủa tan, dung dịch xanh lam đậm', nong: 'Không có kết tủa đỏ gạch', kl: 'Có nhiều -OH kề nhau, không có tính khử', oh: 1, kh: 0 },
  eth: { t: 'Ethanol', lanh: 'Kết tủa xanh không tan', nong: 'Kết tủa hóa đen (CuO)', kl: 'Chỉ có một nhóm -OH', oh: 0, kh: 0 },
};
export default {
  dungCu: ['Ống nghiệm, kẹp gỗ, đèn cồn', 'Dung dịch «CuSO4» 5%, NaOH 10%', 'Dung dịch glucose 2%', 'Fructose, saccharose, ethanol để so sánh'],
  buoc: [
    { t: 'Cho NaOH rồi «CuSO4» vào ống nghiệm để tạo «Cu(OH)2»', vat: 'ong', ok: (s, r) => s.b > 1 || r.length > 0 },
    { t: 'Thêm glucose, lắc đều, quan sát ở nhiệt độ thường', ok: (s, r) => s.b > 2 || r.length > 0 },
    { t: 'Đun nóng trên đèn cồn', vat: 'den', ok: (s, r) => r.some(a => a.k === 'glu') },
    { t: 'Làm lại với saccharose và một chất khác', ok: (s, r) => r.some(a => a.k === 'sac') && new Set(r.map(a => a.k)).size > 2 },
  ],
  bang: { cot: [{ k: 'chat', ten: 'Chất thử' }, { k: 'l', ten: 'Ở nhiệt độ thường' }, { k: 'n', ten: 'Khi đun nóng' }, { k: 'kl', ten: 'Rút ra' }] },
  ketLuan: [
    { thay: 'Thêm glucose, kết tủa xanh tan hết, dung dịch chuyển xanh lam đậm và trong suốt.', biet: 'Glucose có nhiều nhóm -OH ở các nguyên tử carbon kề nhau nên hòa tan «Cu(OH)2» tạo phức: «2C6H12O6 + Cu(OH)2 → (C6H11O6)2Cu + 2H2O».', cau: [[1, 'phản ứng chứng minh nhiều nhóm -OH kề nhau'], [4, 'ý a và ý c']] },
    { thay: 'Đun nóng, dung dịch xanh chuyển dần sang kết tủa đỏ gạch.', biet: 'Nhóm -CHO của glucose dạng mạch hở khử «Cu(OH)2» thành «Cu2O»: «C5H11O5CHO + 2Cu(OH)2 + NaOH → C5H11O5COONa + Cu2O↓ + 3H2O».', cau: [[3, 'kết tủa đỏ gạch là chất gì'], [4, 'ý d']] },
    { thay: 'Saccharose cũng tạo dung dịch xanh lam nhưng đun nóng không có đỏ gạch.', biet: 'Saccharose có nhiều -OH kề nhau nhưng không mở vòng được, không có nhóm -CHO nên không có tính khử. Đun nóng với «Cu(OH)2» trong kiềm là cách phân biệt hai chất.', cau: [[2, 'phân biệt glucose và saccharose']] },
  ],
  cau: [
    { q: 'Phản ứng nào chứng minh phân tử glucose có nhiều nhóm -OH ở các nguyên tử carbon kề nhau?', a: ['Tráng bạc với thuốc thử Tollens', 'Làm mất màu nước bromine', 'Hòa tan «Cu(OH)2» ở nhiệt độ thường tạo dung dịch xanh lam', 'Lên men tạo ethanol'], d: 2, v: ['Chưa đun nóng, kết tủa «Cu(OH)2» đã tan thành dung dịch xanh lam.', 'Chỉ các polyalcohol có -OH kề nhau (glucose, glycerol…) mới tạo phức với «Cu(OH)2». Ethanol không làm được.', 'Chọn C. Tráng bạc và nước bromine chứng minh nhóm -CHO.'] },
    { q: 'Dùng cách nào để phân biệt dung dịch glucose và dung dịch saccharose?', a: ['Nhỏ quỳ tím', 'Cho tác dụng với «Cu(OH)2» ở nhiệt độ thường', 'Cho tác dụng với «Cu(OH)2» trong NaOH rồi đun nóng', 'Hòa vào nước'], d: 2, v: ['Ở nhiệt độ thường, hai ống giống hệt nhau. Đun nóng, chỉ ống glucose có đỏ gạch.', 'Glucose có tính khử, saccharose thì không.', 'Chọn C.'] },
    { q: 'Đun nóng glucose với «Cu(OH)2» trong dung dịch NaOH, kết tủa đỏ gạch thu được là', a: ['Cu', 'CuO', '«Cu2O»', '«Cu(OH)2»'], d: 2, v: ['Màu xanh lam mất dần, xuất hiện chất rắn đỏ gạch.', '«Cu^2+» bị khử xuống số oxi hoá +1 thành «Cu2O» màu đỏ gạch. CuO màu đen.', 'Chọn C.'] },
    { q: 'Xét phản ứng của các chất với «Cu(OH)2» trong môi trường kiềm:', y: [
      ['Ở nhiệt độ thường, glucose hòa tan «Cu(OH)2» tạo dung dịch xanh lam.', true, 'Do có nhiều nhóm -OH kề nhau.'],
      ['Fructose không có nhóm -CHO nên đun nóng với «Cu(OH)2» trong kiềm không tạo kết tủa đỏ gạch.', false, 'Trong môi trường kiềm, fructose chuyển hóa thành glucose nên vẫn tạo «Cu2O».'],
      ['Saccharose hòa tan được «Cu(OH)2» ở nhiệt độ thường.', true, 'Saccharose cũng có nhiều nhóm -OH kề nhau.'],
      ['Khi đun nóng, glucose đóng vai trò chất khử.', true, 'Glucose bị oxi hoá ở nhóm -CHO, «Cu^2+» bị khử thành «Cu^+».']] },
  ],
  dung(L) {
    const st = { k: 'glu', b: 0, bay: false }, XANH = '#4fa9e8', LAM = '#1238b8';
    L.look({ c: [0, 2.1, 0], w: 7.6, h: 5.4, az: .2, el: .14 });
    L.room.board([{ t: '«CuSO4 + 2NaOH → Cu(OH)2↓ + Na2SO4»', s: 76 }]);
    const X = -.2, Y = 1.9; L.add(K.at(K.stand(5.2, { w: 1.7, d: 1.4 }), X, 0, -.9)); L.add(K.box(.2, .24, .24, K.M.iron(), X, Y + 1.55, -1.2), K.box(.1, .1, 1, K.M.steel(), X, Y + 1.55, -.65), K.mesh(new K.THREE.TorusGeometry(.32, .06, 8, 30).rotateX(Math.PI / 2), K.M.cork(), X, Y + 1.55, 0));
    const ong = K.testTube(.28, 2.1); K.at(ong, X, Y, 0); L.add(ong); L.vat.ong = ong.g;
    const den = K.spiritLamp(); K.at(den, 1.9, 0, .5); L.add(den); L.vat.den = den.g; L.each.push(dt => den.flame.tick(dt)); den.flame.set('#ff9b2e', '#ffe9a0', '#4a7dff');
    const lo = [['NaOH', -2.8, .9], ['«CuSO4»', -2.2, -.8]].map(([t, x, z], i) => { const b = K.bottle(t, { r: .36, h: 1.05, color: i ? '#2b86e0' : null, a: i ? .65 : .3 }); K.at(b, x, 0, z); L.add(b); return b; }); let mau; const dr = K.dropper(); K.at(dr, -1.2, .1, 1.8); dr.g.rotation.z = -1.3; L.add(dr);
    const bot = sui(L, ong, { r: .12, co: .06, y0: .1 }), hoi = khoi(L, { p: [X, Y + 2.15, 0], r: .1, a: .2, co: .4, v: .8 });
    const doiMau = () => { if (mau) mau.g.removeFromParent(); mau = K.bottle(CH[st.k].t, { r: .4, h: 1.05, band: '#cf3c10' }); K.at(mau, 1.3, 0, -1.5); L.add(mau); };
    const lai = () => { st.b = 0; ong.fill = 0; ong.liq.turb(0); ong.liq.sed(0); ong.liq.set('#e3f0f2', .3); den.flame.on = false; K.at(den, 1.9, 0, .5); doiMau(); L.touch(); L.ui(); }; lai();
    const m = () => ({ x: X, y: Y + 2.15, z: 0 }), y1 = () => Y + ong.liq.level;
    const B = [
      () => nho(L, dr, m(), 4, y1, '#e3f0f2', n => { ong.fill = .07 * n; }),
      async () => { dr.liq.set('#2b86e0', .7); await nho(L, dr, m(), 5, y1, '#2b86e0', n => { ong.fill = .28 + n * .02; ong.liq.turb(n / 5 * .93, XANH); }); dr.liq.set('#dff0f4', .4); },
      async () => { const c = CH[st.k]; L.room.board([{ t: c.oh ? '«Cu(OH)2» tan: phức đồng màu xanh lam' : '«Cu(OH)2» không tan', s: 76 }]); await nho(L, dr, m(), 6, y1, '#f3ecd9', n => { ong.fill = .38 + n * .02; }); for (let i = 0; i < 3; i++) { await L.tw(.22, k => { ong.g.position.x = X + Math.sin(k * Math.PI * 2) * .07; }); } if (c.oh) await L.tw(1.8, k => { ong.liq.turb(.93 * (1 - k), XANH); ong.liq.set(tron(XANH, LAM, k), .55 + .36 * k); }); },
      async () => {
        const c = CH[st.k]; await L.tw(.8, k => { K.at(den, 1.9 + (X - 1.9) * k, 0, .5 * (1 - k)); }); den.flame.on = true; snd.hit(700, .15, .12); const xi = snd.fizz(2600);
        await L.tw(5.5, (q, u) => { bot.rate = u * 34; hoi.rate = u * 9; xi.set(u * .5); if (c.kh) { const a = Math.min(1, Math.max(0, u * 1.8 - .25)), b = Math.max(0, u * 1.8 - .8); ong.liq.turb(Math.min(.95, a), tron('#6b7a2a', '#c0431c', Math.min(1, b * 1.6))); ong.liq.set(tron(LAM, '#d98a5a', a), .9 - .3 * a); ong.liq.sed(Math.min(.5, b * .6), '#b03a16'); } else if (!c.oh) ong.liq.turb(.93, tron(XANH, '#1c1a19', Math.min(1, u * 1.4))); }, x => x);
        if (c.kh) await L.tw(1.4, k => ong.liq.turb(.95 - .5 * k, '#c0431c')); bot.rate = hoi.rate = 0; xi.stop(); den.flame.on = false;
        if (c.kh) L.room.board([{ t: '«Cu^2+» bị khử thành «Cu2O» (đỏ gạch)', s: 76 }]); L.ghi({ chat: c.t, k: st.k, l: c.lanh, n: c.nong, kl: c.kl });
      }];
    const lam = async () => { if (st.bay) return; if (st.b > 3) return lai(); st.bay = true; L.ui(); await B[st.b](); st.b++; st.bay = false; L.ui(); };
    L.on(ong, { off: () => st.bay || st.b > 2, tap: lam }); L.on(den, { off: () => st.bay || st.b !== 3, tap: lam });
    return {
      st, dk: () => [
        { loai: 'nut', phu: st.b > 3, ten: ['Cho NaOH vào ống nghiệm', 'Nhỏ dung dịch «CuSO4»', `Thêm ${CH[st.k].t.toLowerCase()} và lắc`, 'Đun nóng trên đèn cồn', 'Rửa ống, làm lại'][st.b], lam, tat: st.bay },
        { loai: 'chon', ten: 'Chất thử', v: st.k, ds: Object.entries(CH).map(([k, c]) => [k, c.t]), dat: v => { st.k = v; if (st.b > 2) lai(); else { doiMau(); L.ui(); } }, tat: st.bay },
      ],
    };
  },
};
