import { html } from 'htm/preact';
import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import * as stage from './lab/stage.js';
import { store, save } from './store.js';
import * as chuyen from './chuyen.js';
import { Sanh } from './ui/sanh.js';
import { Lesson, Shell, LoiTai } from './ui/shell.js';

const doc = () => decodeURIComponent(location.hash.slice(1)).split('~')[0], hop = id => chuyen.tim(id) ? id : '';
export const den = { v: store.den || 0 }; const datDen = v => { den.v = store.den = v; save(); document.documentElement.dataset.den = v ? 'toi' : 'sang'; document.querySelector('meta[name=theme-color]').content = v ? '#0a1319' : '#dfe7eb'; stage.denPhong(v, stage.dangHien() === null); };

// Bàn sáng tạo: tải mã rồi mới dựng
function Ban(p) { const { m, dung } = p, [T, setT] = useState(null), [loi, setLoi] = useState(false);
  useEffect(() => { let bo = false; m.tai().then(t => { if (!bo) setT(() => t); }, () => { if (!bo) { setLoi(true); dung(); } }); return () => { bo = true; }; }, []);
  return T ? html`<${T} ...${p} />` : html`<${Shell} ...${p} mon="tudo" ten=${m.ten} the=${[['do', 'Đồ', 'lam']]} tab="do" setTab=${() => {}}>${loi ? html`<${LoiTai} />` : html`<p class="cho">Đang bày dụng cụ…</p>`}<//>`;
}
function App({ co }) {
  const [tt, setTt] = useState({ id: hop(doc()), pha: hop(doc()) ? 'cho' : 'sanh', cu: null }), ban = useRef(false), xong = useRef(null), nay = useRef(tt); nay.current = tt; const [, ve] = useState(0);
  // Bài dựng xong thì báo mã của mình; bàn sáng tạo báo ngay khi gắn vào trang, bài học báo sau khi tải
  const roi = useRef(null), dung = () => { roi.current = nay.current.id; xong.current?.(); xong.current = null; }, choDung = id => roi.current === id ? Promise.resolve() : new Promise(r => { xong.current = r; }), dat = x => { nay.current = { ...nay.current, ...x }; setTt(nay.current); };
  const chay = async () => {
    if (ban.current) return; ban.current = true;
    try { while (hop(doc()) !== nay.current.id || nay.current.pha === 'cho') { const tu = nay.current.pha === 'cho' ? null : nay.current.id, id = hop(doc());
      if (!co) { dat({ id, pha: id ? 'bai' : 'sanh' }); continue; }
      if (id && tu === null) { const c = choDung(id); dat({ id, pha: 'mo' }); await c; stage.hien('phong'); if (!stage.MANUAL) stage.render(); dat({ pha: 'bai' }); } // mở thẳng bằng liên kết
      else if (id && !tu) { const c = choDung(id); chuyen.doiKhu(chuyen.tim(id).khu, chuyen.tim(id).i); dat({ id, pha: 'vao', tai: true }); await c; dat({ tai: false }); await chuyen.vao(); dat({ pha: 'bai' }); }
      else if (id) await chuyen.sang(async () => { const c = choDung(id); dat({ id, pha: 'bai', tai: true }); await c; dat({ tai: false }); });
      else { dat({ pha: 'ra' }); await chuyen.ra(tu); roi.current = null; dat({ id: '', pha: 'sanh' }); } } } finally { ban.current = false; }
  };
  useEffect(() => { chay(); addEventListener('hashchange', chay); return () => removeEventListener('hashchange', chay); }, []);
  const t = tt.id && chuyen.tim(tt.id), m = t?.m; useEffect(() => { document.title = m ? `${m.ten} | Phòng thí nghiệm 3D` : 'Phòng thí nghiệm 3D'; }, [tt.id]);
  const doiDen = () => { datDen(den.v ? 0 : 1); ve(x => x + 1); }, p = { m, pha: tt.pha, dung, den: den.v, doiDen };
  return html`${tt.pha !== 'mo' && tt.pha !== 'cho' && html`<${Sanh} an=${tt.pha === 'vao' || tt.pha === 'bai'} co=${co} den=${den.v} doiDen=${doiDen} />`}${m && html`<${m.mon ? Lesson : Ban} ...${p} key=${m.id} />`}${tt.tai && html`<p class="dangtai" role="status">Đang bày dụng cụ…</p>`}`;
}
const co = stage.ready(), goc = document.documentElement, nen = document.getElementById('nen'); datDen(den.v);
if (!co) goc.classList.add('khong3d');
else if (hop(doc())) { stage.denPhong(den.v, true); stage.gan(nen); }
else { // Ảnh nền đứng yên cho tới khi mấy mô hình đầu tải xong, rồi cảnh thật hiện lên đúng tư thế đó và máy quay tiến vào
  stage.denPhong(den.v, true); stage.gan(nen); const s = chuyen.dungSanh(); if (!stage.MANUAL && goc.classList.contains('bia')) { nen.classList.add('doi'); stage.pause(true); Promise.race([s.cho, new Promise(r => setTimeout(r, 3000))]).then(() => { s.hetPop(); s.moDau(); stage.pause(false); stage.render(); requestAnimationFrame(() => { nen.classList.remove('doi'); setTimeout(() => goc.classList.remove('bia'), 450); }); }); }
}
const app = document.getElementById('app'); app.textContent = '';
render(html`<${App} co=${co} />`, app);
// Lúc rảnh: dựng sẵn phòng và biên dịch vật liệu để lần vào bài đầu tiên không khựng
if (co && !stage.MANUAL) { const ranh = window.requestIdleCallback || (f => setTimeout(f, 600)); setTimeout(() => ranh(async () => { const { mauVat } = await import('./lab/mau-vat.js'); if (stage.dangHien() === 'sanh') stage.hamNong(mauVat); }), 1800); }
