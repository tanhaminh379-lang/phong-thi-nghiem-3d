import * as K from '../lab/kit.js';
import { Puff } from '../lab/fx.js';
import { nho } from '../lab/hoa.js';
import { snd } from '../sound.js';
import { so } from '../rich.js';

const HONG = '#e61e78', CA = .1, VA = 10, HB = 6.2, VB = 25; // burette 25 mL cao 6,2 đơn vị
const ph = (v, c) => { const d = (CA * VA - c * v) / (VA + 10 + v); return d > 1e-7 ? -Math.log10(d) : d < -1e-7 ? 14 + Math.log10(-d) : 7; };
export default {
  dungCu: ['Burette 25 mL, giá đỡ', 'Bình tam giác, pipette 10 mL', 'Dung dịch HCl 0,10 M', 'Dung dịch NaOH chưa biết nồng độ', 'Phenolphthalein', 'Máy đo pH'],
  buoc: [
    { t: 'Nhỏ 2 giọt phenolphthalein vào bình chứa 10 mL HCl', vat: 'pp', ok: s => s.pp },
    { t: 'Giữ nút mở khóa cho NaOH chảy, thấy vệt hồng lâu tan thì chuyển sang nhỏ từng giọt', vat: 'khoa', ok: (s, r) => s.V > 4 || r.length > 0 },
    { t: 'Dừng khi màu hồng nhạt vừa đủ bền, đọc và ghi V', ok: (s, r) => r.length > 0 },
    { t: 'Làm lại cho đủ ba lần', ok: (s, r) => r.length > 2 },
  ],
  bang: { cot: [{ k: 'lan', ten: 'Lần', so: 0 }, { k: 'V', ten: 'V NaOH', dv: 'mL', so: 2 }, { k: 'C', ten: 'C NaOH', dv: 'M', so: 4 }, { k: 'mau', ten: 'Màu lúc dừng' }], tb: [{ k: 'C', ten: 'C_{NaOH}', dv: 'M', so: 4, chuan: r => r.length > 2 ? r.at(-1).that : null }] },
  ketLuan: [
    { thay: 'Ban đầu, NaOH rơi xuống tạo vệt hồng rồi mất ngay khi lắc. Tới một giọt nào đó, cả bình hồng nhạt và không mất nữa.', biet: 'Khi còn HCl, NaOH bị trung hoà hết: «H^+ + OH^- → H2O». Ở điểm tương đương n_{HCl} = n_{NaOH}, nên C_1V_1 = C_2V_2.', cau: [[1, 'tính nồng độ NaOH'], [2, 'dấu hiệu điểm cuối']] },
    { thay: 'Đường pH gần như nằm ngang, rồi nhảy vọt từ khoảng 4 lên khoảng 10 chỉ trong một, hai giọt.', biet: 'Đó là bước nhảy pH. Phenolphthalein đổi màu trong khoảng pH 8 đến 10, nằm trong bước nhảy, nên báo được điểm tương đương (pH = 7) với sai số rất nhỏ.', cau: [[4, 'ý a']] },
    { thay: 'Lỡ tay cho chảy quá, bình hồng đậm và V đọc được lớn hơn các lần khác.', biet: 'C_{NaOH} = C_{HCl}.V_{HCl}/V_{NaOH}: V đọc dư thì C tính ra thấp hơn thật. Vì vậy phải nhỏ từng giọt lúc gần điểm cuối và làm ít nhất ba lần.', cau: [[3, 'nhỏ quá điểm cuối thì sai thế nào'], [4, 'ý b, c, d']] },
  ],
  cau: [
    { q: 'Chuẩn độ 10,0 mL dung dịch HCl 0,10 M hết 12,5 mL dung dịch NaOH. Nồng độ NaOH là', a: ['0,080 M', '0,100 M', '0,125 M', '0,800 M'], d: 0, v: ['Bình vừa chuyển hồng nhạt bền thì dừng, đọc V = 12,5 mL.', 'Ở điểm tương đương: C_{NaOH}.V_{NaOH} = C_{HCl}.V_{HCl}.', 'C = 0,10 × 10,0/12,5 = 0,080 M. Chọn A.'] },
    { q: 'Chuẩn độ HCl bằng NaOH với phenolphthalein, dấu hiệu kết thúc là dung dịch chuyển từ', a: ['hồng sang không màu', 'vàng sang da cam', 'không màu sang xanh', 'không màu sang hồng nhạt bền'], d: 3, v: ['Vệt hồng mất khi lắc, tới giọt cuối thì cả bình hồng nhạt và giữ màu.', 'Phenolphthalein không màu khi pH < 8, chuyển hồng khi pH vượt khoảng 8.', 'Chọn D.'] },
    { q: 'Một bạn cho NaOH chảy quá điểm cuối, bình hồng đậm rồi mới đọc thể tích. Nồng độ NaOH tính ra sẽ', a: ['nhỏ hơn giá trị thật', 'lớn hơn giá trị thật', 'đúng bằng giá trị thật', 'lớn hay nhỏ tùy chỉ thị'], d: 0, v: ['Lần để hồng đậm có V lớn hơn các lần dừng ở hồng nhạt.', 'C_{NaOH} = C_{HCl}.V_{HCl}/V_{NaOH}, V ở mẫu số.', 'V lớn hơn thật thì C nhỏ hơn thật. Chọn A.'] },
    { q: 'Chuẩn độ HCl (bình tam giác) bằng NaOH (burette). Xét từng ý:', y: [
      ['Tại điểm tương đương, dung dịch có pH ≈ 7.', true, 'HCl là acid mạnh, NaOH là base mạnh, muối NaCl không bị thuỷ phân.'],
      ['Trước khi nạp, phải tráng burette bằng chính dung dịch NaOH.', true, 'Nước còn đọng sẽ làm loãng NaOH, V đọc được sẽ lớn hơn thật.'],
      ['Tráng bình tam giác bằng dung dịch HCl 0,10 M trước khi lấy mẫu là đúng.', false, 'HCl dính lại làm tăng số mol acid. Chỉ tráng bình bằng nước cất.'],
      ['Gần điểm cuối nên nhỏ từng giọt và lắc đều.', true, 'Một giọt cũng đủ làm pH nhảy vọt, nhỏ từng giọt để không quá điểm cuối.']] },
  ],
  dung(L) {
    const st = { pp: false, V: 0, C: 0, mo: 0, bay: false, lan: 0, phm: true, dl: [], soi: false }; let hong = 0, vet = 0, st_ = null;
    const V0 = { c: [.1, 4.15, 0], w: 6.8, h: 9, az: .28, el: .07 };
    L.look(V0); L.room.board([{ t: 'C_1V_1 = C_2V_2', s: 72, x: .67 }, { t: '«H^+ + OH^- → H2O»', s: 56, c: '#f6e27a', x: .67 }]);
    L.add(K.stand(9.2, { w: 2.2, d: 1.7, rz: -.5 })); const bur = K.column(.15, HB + .7, { foot: 0, wall: .02 }); K.at(bur, 0, 2.15, 0); L.add(bur);
    const vach = K.mesh(new K.THREE.CylinderGeometry(.153, .153, HB, 24, 1, true, -.7, 1.4), new K.THREE.MeshBasicMaterial({ map: (() => { const m = K.plate((g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#17323a'; for (let i = 0; i <= 250; i++) { const y = 4 + (H - 8) * i / 250; g.fillRect(0, y - (i % 10 ? .8 : 1.4), W * (i % 10 ? i % 5 ? .22 : .34 : .5), i % 10 ? 1.6 : 2.8); if (i % 10 === 0) { g.font = `600 ${W * .34}px Saira`; g.fillText(i / 10, W * .56, y + W * .12); } } }, .22, HB, { k: 330 }); return m.material.map; })(), transparent: true, depthWrite: false }), 0, 2.45 + HB / 2, 0); vach.castShadow = false; vach.renderOrder = 6; L.add(vach);
    const tip = K.group(K.cyl(.05, .42, K.glass('#c7dbd7', .1, .6), 0, 1.92, 0, .03), K.box(.34, .2, .2, K.plastic('#f4f4f0'), 0, 2.13, 0, .03)), khoa = K.group(K.cyl(.05, .3, K.plastic('#0077ad'), 0, 0, 0), K.box(.09, .5, .12, K.plastic('#0077ad'), 0, .2, 0, .03)); khoa.children[0].rotation.x = Math.PI / 2; khoa.position.set(0, 2.13, .22); L.add(tip, khoa); L.vat.khoa = khoa;
    for (const y of [3.4, 7.2]) L.add(K.box(.2, .24, .24, K.M.iron(), 0, y, -.5), K.box(.1, .1, .4, K.M.steel(), 0, y, -.28), K.mesh(new K.THREE.TorusGeometry(.19, .045, 8, 24).rotateX(Math.PI / 2), K.M.iron(), 0, y, 0));
    const binh = K.conical(.62, 1.55, { neck: .2 }); K.at(binh, 0, .16, 0); L.add(K.box(1.5, .05, 1.3, K.plastic('#fff'), 0, .15, .1)); L.add(binh);
    const lo = K.bottle('PP', { r: .27, h: .8, brown: 1, fill: .5 }), dr = K.dropper('#f7eef4'); K.at(lo, 2.3, 0, .8); K.at(dr, 1.7, .12, 1.5); dr.g.rotation.z = -1.25; L.add(lo, dr); L.vat.pp = lo.g;
    const pm = K.at(K.digi('MÁY ĐO pH', '', { w: 1.8, h: 1.15, d: .75, led: '#7df0a0' }), -2.3, 0, 1.1); pm.g.rotation.y = .3; L.add(pm.g, K.wire([[-2, .9, .8], [-1.5, 2.2, .4], [-.7, 2.6, .1], [-.12, 1.75, .05]], '#22303a', .02));
    const loang = new Puff('khoi', 40); loang.mesh.renderOrder = 3; L.add(loang.mesh); const dong = K.stream(L, .018);
    const nap = () => { st.V = 0; st.pp = false; st.dl = []; if (!st.C) st.C = +(.082 + Math.random() * .032).toFixed(4); hong = vet = 0; ve(); L.ui(); };
    const ve = () => { bur.liq.level = .3 + HB * (1 - st.V / VB); bur.liq.set('#e3f0f2', .35); binh.fill = .2 + st.V * .011; const p = ph(st.V, st.C), dich = st.pp ? Math.max(0, Math.min(1, (p - 8.2) / 3.8)) ** 1.2 : 0; hong = dich; binh.liq.set(new K.THREE.Color('#e3f0f2').lerp(new K.THREE.Color(HONG), Math.min(1, Math.sqrt(dich) * 1.1)), .26 + dich * .5); pm.show(st.phm ? so(p, 2) : '--'); L.touch(); };
    const them = v => { st.V = Math.min(VB, st.V + v); st.dl.push([st.V, ph(st.V, st.C)]); if (st.dl.length > 700) st.dl.splice(1, 1); ve(); if (st.pp && hong < .9) { const g = Math.max(.12, Math.min(1, st.V * st.C / (CA * VA))) ** 6; loang.spawn({ p: [(Math.random() - .5) * .12, .16 + binh.liq.level - .05, (Math.random() - .5) * .12], v: [(Math.random() - .5) * .4, -.3, (Math.random() - .5) * .4], life: .5 + g * 1.4, size: .34, color: HONG, a: .55, grow: 1.6, bot: .25 }); } L.ui(); };
    nap(); st.dl.push([0, ph(0, st.C)]);
    let dem = 0;
    L.each.push(dt => {
      const a = loang.tick(dt); khoa.rotation.z += ((st.mo ? Math.PI / 2 : 0) - khoa.rotation.z) * Math.min(1, dt * 14);
      if (st.mo && st.V < VB) { dem += dt; const f = 1.15; dong.on(0, 1.72, 0, .16 + binh.liq.level, '#e3f0f2', .7); if (dem > .045) { them(f * dem); dem = 0; } const w = Math.sin(L.t * 9) * .05; binh.g.position.x = w; binh.g.position.z = Math.cos(L.t * 9) * .05; return true; }
      dong.off(); return a || Math.abs((st.mo ? Math.PI / 2 : 0) - khoa.rotation.z) > .01;
    });
    let xi = null; const mo = v => { st.mo = v; if (v) { xi ||= snd.fizz(3000); xi.set(.5); } else { xi?.stop(); xi = null; } L.touch(); L.ui(); };
    async function giot() { if (st.bay || st.V >= VB) return; st.bay = true; L.ui(); await K.drip(L, 0, 1.7, 0, .16 + binh.liq.level, '#e3f0f2', .04); snd.note(1500, .05, .02); them(.05); L.tw(.4, k => { binh.g.position.x = Math.sin(k * 12) * .05 * (1 - k); }); st.bay = false; L.ui(); }
    async function chiThi() { if (st.bay || st.pp) return; st.bay = true; L.ui(); await L.tw(.35, k => { binh.g.position.z = k * 1.25; }); await nho(L, dr, { x: 0, y: 1.9, z: 1.25 }, 2, () => .16 + binh.liq.level, '#f7eef4', null, { cao: 1.2 }); await L.tw(.35, k => { binh.g.position.z = 1.25 * (1 - k); }); st.pp = true; st.bay = false; ve(); L.ui(); }
    L.on(lo, { off: () => st.pp || st.bay, tap: chiThi }); L.on(khoa, { off: () => !st.pp || st.bay, tap: giot }, .25);
    const ghi = () => { const p = ph(st.V, st.C), V = +(Math.round(st.V * 20) / 20).toFixed(2); L.ghi({ lan: L.S.rows.length + 1, V, C: +(CA * VA / V).toFixed(4), mau: p < 8.2 ? 'Không màu, chưa tới điểm cuối' : st.V - CA * VA / st.C < .12 ? 'Hồng nhạt, đúng lúc' : 'Hồng đậm, đã quá', that: st.C }); st.ghi = true; };
    return {
      st, off: () => xi?.stop(), doc: () => [['V', so(st.V, 2) + ' mL'], ...(st.phm ? [['pH', so(ph(st.V, st.C), 2)]] : [])],
      get song() { return st.phm ? { c: { xl: 'V NaOH (mL)', yl: 'pH', x1: 20, y1: 14 }, lay: () => [{ pts: st.dl, line: 1, color: '#0077ad' }] } : null; },
      dk: () => [
        !st.pp ? { loai: 'nut', ten: 'Nhỏ 2 giọt phenolphthalein', lam: chiThi, tat: st.bay } : { loai: 'hang', ds: [{ loai: 'giu', ten: 'Giữ để mở khóa', bam: () => mo(1), nha: () => st.mo && mo(0), tat: st.V >= VB }, { loai: 'nut', phu: 1, ten: 'Nhỏ 1 giọt', lam: giot, tat: st.bay || st.V >= VB }] },
        { loai: 'hang', ds: [{ loai: 'nut', ten: 'Ghi V', lam: ghi, tat: st.V < 1 || st.mo }, { loai: 'nut', phu: 1, ten: 'Chuẩn độ lần mới', lam: () => { nap(); st.dl.push([0, ph(0, st.C)]); }, tat: st.V === 0 }] },
        { loai: 'hang', ds: [{ loai: 'bat', ten: 'Soi vạch burette', v: st.soi, dat: v => { st.soi = v; L.look(v ? { c: [0, 2.45 + HB * (1 - st.V / VB), 0], w: 1.3, h: 1.5, az: .1, el: 0 } : V0, .7); L.ui(); } }, { loai: 'bat', ten: 'Máy đo pH', v: st.phm, dat: v => { st.phm = v; ve(); L.ui(); } }] },
      ],
    };
  },
};
