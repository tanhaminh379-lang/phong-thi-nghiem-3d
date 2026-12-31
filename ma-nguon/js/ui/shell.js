// Khung trang bài: sân khấu 3D, bảng điều khiển, các thẻ Làm / Số liệu / Kết luận / Câu hỏi / Báo cáo.
import { html } from 'htm/preact';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'preact/hooks';
import * as stage from '../lab/stage.js';
import { store, save, bai as luu } from '../store.js';
import { snd } from '../sound.js';
import { Rich, so } from '../rich.js';
import { Icon } from './icons.js';
import { Chart, fitLine } from './chart.js';
import { Quiz, diem, soCau } from './quiz.js';
import { trungBinh, phieu, luuTep, tenTep } from './report.js';
import { DOAN } from '../bai/du-doan.js';
import * as chuyen from '../chuyen.js';

const dec = s => (String(s).split('.')[1] || '').length;
export function Dk({ d }) {
  if (!d) return null;
  if (d.loai === 'keo') { const v = html`<output><b>${so(d.v, d.so ?? dec(d.buoc))}</b> ${d.dv && html`<${Rich} s=${d.dv} />`}</output>`; return html`<label class="keo"><span><span><${Rich} s=${d.ten} /></span>${v}</span><div><button type="button" aria-label="Giảm" disabled=${d.tat || d.v <= d.min + 1e-9} onClick=${() => d.dat(Math.max(d.min, +(d.v - d.buoc).toFixed(6)))}><${Icon} n="bot" /></button><input type="range" min=${d.min} max=${d.max} step=${d.buoc} value=${d.v} disabled=${d.tat} style=${{ '--k': (d.v - d.min) / (d.max - d.min) }} onInput=${e => d.dat(+e.currentTarget.value)} /><button type="button" aria-label="Tăng" disabled=${d.tat || d.v >= d.max - 1e-9} onClick=${() => d.dat(Math.min(d.max, +(d.v + d.buoc).toFixed(6)))}><${Icon} n="them" /></button></div></label>`; }
  if (d.loai === 'chon') return html`<fieldset class="chon"><legend><${Rich} s=${d.ten} /></legend><div>${d.ds.map(([v, t, mau]) => html`<button key=${v} aria-pressed=${d.v === v} disabled=${d.tat} onClick=${() => { snd.click(); d.dat(v); }}>${mau && html`<i style=${{ background: mau }}></i>`}<span><${Rich} s=${t} /></span></button>`)}</div></fieldset>`;
  if (d.loai === 'bat') return html`<label class="bat"><input type="checkbox" role="switch" checked=${d.v} disabled=${d.tat} onChange=${e => { snd.click(); d.dat(e.currentTarget.checked); }} /><i></i><span><${Rich} s=${d.ten} /></span></label>`;
  if (d.loai === 'hang') return html`<div class="hang">${d.ds.map((x, i) => html`<${Dk} d=${x} key=${i} />`)}</div>`;
  if (d.loai === 'giu') { const off = () => d.nha(); return html`<button class=${'nut' + (d.phu ? ' phu' : '')} disabled=${d.tat} onPointerDown=${e => { e.currentTarget.setPointerCapture(e.pointerId); d.bam(); }} onPointerUp=${off} onPointerCancel=${off} onContextMenu=${e => e.preventDefault()} onKeyDown=${e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); d.bam(); } }} onKeyUp=${off} onBlur=${off}><span><${Rich} s=${d.ten} /></span></button>`; }
  return html`<button class=${'nut' + (d.phu ? ' phu' : '')} disabled=${d.tat} onClick=${() => { snd.click(); d.lam(); }}>${d.ic && html`<${Icon} n=${d.ic} />`}<span><${Rich} s=${d.ten} /></span></button>`;
}
export const dang = v => typeof v === 'number' ? so(v, Number.isInteger(v) ? 0 : 2) : v;

// Khung chung cho cả bài học và bàn tự do. Dọc: bảng kéo lên xuống ba mức. Ngang: bảng đứng bên phải.
const NGANG = matchMedia('(min-width:900px),(orientation:landscape) and (max-height:560px)'), DAI = new Set(['ket', 'cau', 'bao', 'nk']);
export function Shell({ mon, ten, phu, the, tab, setTab, doc, lai, noi, nhip, pha, den, doiDen, children }) {
  const goc = useRef(), dau = useRef(), thanh = useRef(), [chieu, setChieu] = useState(false), [muc, setMuc] = useState(1), [ngang, setNgang] = useState(NGANG.matches), [am, setAm] = useState(store.am), [mo, setMo] = useState(false), mucTruoc = useRef(1), keo = useRef(null);
  const dauDuoi = () => dau.current ? dau.current.offsetTop + dau.current.offsetHeight : 64; // đo theo bố cục, không dính hiệu ứng trượt
  const cao = (n, H = innerHeight) => { const t = thanh.current?.offsetHeight || 64; return n === 0 ? t + 30 : n === 1 ? Math.max(t + 150, Math.round(H * .47)) : H - dauDuoi() - 12; };
  const datH = h => goc.current?.style.setProperty('--h', h + 'px'), datNd = h => goc.current?.style.setProperty('--cn', Math.max(0, h - (thanh.current?.offsetHeight || 64) - 26) + 'px');
  // Báo cho sân khấu phần đang bị bảng, tiêu đề che để máy quay canh lại, chạy cùng nhịp với bảng
  const canh = (n = muc, ms = 0) => { const d = dauDuoi(), bai = mon !== 'tudo', lon = document.documentElement.classList.contains('chieu'), r = innerWidth >= 900; if (ngang) { const b = goc.current?.querySelector('.bang'), v = n ? innerWidth - b.offsetLeft + (thanh.current?.offsetWidth || 0) - 6 : (thanh.current?.offsetWidth || 0) + 14; stage.le({ che: 0, lech: v, tren: bai ? lon ? 100 : r ? 82 : 64 : 0, duoi: bai ? lon ? 84 : 60 : 0, dau: d }, ms); } else stage.le({ che: Math.max(0, cao(Math.min(n, 1)) - 22), lech: 0, tren: bai ? 70 : 0, duoi: bai ? 78 : 0, dau: d + (bai ? 0 : 58) }, ms); };
  const toi = (n, ms = 320) => { const h = cao(n); datNd(Math.max(h, cao(muc))); datH(h); clearTimeout(keo.t); keo.t = setTimeout(() => datNd(h), ms); mucTruoc.current = muc; setMuc(n); canh(n, ms); };
  useLayoutEffect(() => { const f = () => { setNgang(NGANG.matches); if (!keo.current) { datH(cao(muc)); datNd(cao(muc)); } canh(); }; f(); addEventListener('resize', f); NGANG.addEventListener('change', f); return () => { removeEventListener('resize', f); NGANG.removeEventListener('change', f); }; }, [ngang, muc, chieu]);
  useEffect(() => { document.documentElement.classList.toggle('chieu', chieu); canh(); const f = () => { if (!document.fullscreenElement) setChieu(false); }; if (chieu) document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, [chieu]);
  useEffect(() => () => { clearTimeout(keo.t); document.documentElement.classList.remove('chieu'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, []);
  useEffect(() => { if (!mo) return; const f = e => { if (!e.target.closest('.phu')) setMo(false); }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, [mo]);
  const doiChieu = () => { if (chieu) { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return setChieu(false); } setChieu(true); document.documentElement.requestFullscreen?.().catch(() => {}); };
  const sangThe = k => { snd.click(); if (k === tab && muc === 1 && !ngang) return toi(DAI.has(k) ? 2 : 0); setTab(k); if (ngang) { if (!muc) toi(1); } else { const n = DAI.has(k) ? 2 : 1; if (muc !== n) toi(n); } };
  // Kéo tay nắm của bảng
  const xuong = e => { if (ngang) return; keo.current = { y: e.clientY, h: cao(muc), t: performance.now(), v: 0, cu: e.clientY, tc: performance.now() }; e.currentTarget.setPointerCapture(e.pointerId); goc.current.classList.add('dangkeo'); datNd(cao(2)); stage.moHet(true); };
  const doi = e => { const k = keo.current; if (!k) return; const now = performance.now(), h = Math.min(cao(2) + 8, Math.max(cao(0) - 6, k.h + k.y - e.clientY)); k.v = k.v * .6 + (k.cu - e.clientY) / Math.max(1, now - k.tc) * .4; k.cu = e.clientY; k.tc = now; k.xa = Math.max(k.xa || 0, Math.abs(e.clientY - k.y)); k.nay = h; datH(h); };
  const len = e => { const k = keo.current; if (!k) return; keo.current = null; goc.current.classList.remove('dangkeo'); stage.moHet(false); if (!(k.xa > 6)) return toi(muc === 1 ? 2 : 1); const h = k.nay + k.v * 170; let n = 0; for (const i of [1, 2]) if (Math.abs(cao(i) - h) < Math.abs(cao(n) - h)) n = i; toi(n); };
  const i = Math.max(0, the.findIndex(t => t[0] === tab));
  return html`<main ref=${goc} class=${`bai ${mon} m${muc}${pha === 'bai' ? '' : ' an'}`} inert=${pha !== 'bai'}>
    <div class="san">${doc?.length > 0 && html`<dl class="doc">${doc.map(([k, v], i) => html`<div key=${i}><dt><${Rich} s=${k} /></dt><dd><${Rich} s=${dang(v)} /></dd></div>`)}</dl>`}${nhip && html`<${Nhip} />`}${noi}</div>
    <header ref=${dau}><a class="phim o" href="#" aria-label="Về sảnh"><${Icon} n="ve" /></a><div class="tua"><h1>${ten}</h1>${phu && html`<p>${phu.split(': ')[0]}${phu.includes(': ') && html`<span>: ${phu.slice(phu.indexOf(': ') + 2)}</span>`}</p>`}</div>
      <button class="phim o" aria-label="Làm lại từ đầu" onClick=${() => { snd.click(); lai(); }}><${Icon} n="lai" /></button>
      <div class=${'phu' + (mo ? ' mo' : '')}><button class="phim o them_" aria-label="Thêm" aria-expanded=${mo} onClick=${() => setMo(!mo)}><${Icon} n="them_" /></button><div>
        <button class="phim o" aria-pressed=${!am} aria-label=${am ? 'Tắt tiếng' : 'Bật tiếng'} onClick=${() => { snd.mute(am); setAm(!am); save(); }}><${Icon} n=${am ? 'loa' : 'tat'} /><span>${am ? 'Tắt tiếng' : 'Bật tiếng'}</span></button>
        <button class="phim o" role="switch" aria-checked=${!den} aria-label="Đèn phòng" onClick=${() => { snd.click(); doiDen(); }}><${Icon} n=${den ? 'dem' : 'ngay'} /><span>${den ? 'Bật đèn' : 'Tắt đèn'}</span></button>
        <button class="phim o" aria-label="Trình chiếu" aria-pressed=${chieu} onClick=${doiChieu}><${Icon} n="chieu" /><span>Trình chiếu</span></button></div></div></header>
    <section class="bang"><button class="nam" aria-label=${muc === 2 ? 'Thu bảng xuống' : 'Kéo bảng lên'} onPointerDown=${xuong} onPointerMove=${doi} onPointerUp=${len} onPointerCancel=${len} onKeyDown=${e => { if (e.key === 'ArrowUp') toi(Math.min(2, muc + 1)); if (e.key === 'ArrowDown') toi(Math.max(0, muc - 1)); if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toi(muc === 1 ? 2 : 1); } }}><i></i></button><div class="noidung" key=${tab}>${children}</div></section>
    <nav ref=${thanh} role="tablist" style=${{ '--n': the.length, '--i': i }}><i class="chay" aria-hidden="true"></i>${the.map(([k, t, ic, n]) => html`<button key=${k} role="tab" aria-selected=${tab === k} onClick=${() => sangThe(k)}><${Icon} n=${ic} /><span>${t}</span>${n ? html`<small>${n}</small>` : null}</button>`)}<button class="phongto" aria-label=${muc ? 'Phóng to bàn thí nghiệm' : 'Hiện bảng'} onClick=${() => { snd.click(); toi(muc ? 0 : 1); }}><${Icon} n=${muc ? 'phong' : 'thu'} /></button></nav>
  </main>`;
}
// Dừng, chạy chậm, đi từng bước
function Nhip() {
  const [k, set] = useState(1), [d, setD] = useState(false), dat = (k, d) => { set(k); setD(d); stage.datNhip(d ? 0 : k); };
  useEffect(() => () => stage.datNhip(1), []);
  return html`<div class="nhip" role="group" aria-label="Thời gian">${d && html`<button class="phim o" aria-label="Đi một bước" onClick=${() => { snd.click(); stage.buocNho(); }}><${Icon} n="nua" /></button>`}<button class="phim o" aria-label="Chạy chậm" aria-pressed=${k < 1} onClick=${() => { snd.click(); dat(k < 1 ? 1 : .25, d); }}><b>${k < 1 ? '¼×' : '1×'}</b></button><button class="phim o" aria-label=${d ? 'Chạy tiếp' : 'Dừng thời gian'} aria-pressed=${d} onClick=${() => { snd.click(); dat(k, !d); }}><${Icon} n=${d ? 'chay' : 'dung'} /></button></div>`;
}

export const LoiTai = () => html`<div class="loi" role="alert"><p>Không tải được phần này. Kiểm tra mạng rồi tải lại trang.</p><button class="nut" onClick=${() => location.reload()}>Tải lại</button></div>`;
export function Lesson({ m, pha, dung, den, doiDen }) {
  const [b, setB] = useState(null), [tab, setTab] = useState('lam'), [loi, setLoi] = useState(''), [lan, setLan] = useState(0), [, ve] = useReducer(x => x + 1, 0), L = useRef(), S = luu(m.id);
  const chay = B => { L.current = stage.load(l => { l.S = S; l.ghi = r => { S.rows.push(r); if (S.rows.length > 40) S.rows.shift(); save(); ve(); snd.note(1320, .08, .04); }; l.onui = ve; l.buoc = 0; return B.dung(l); }, m.mon); setLan(x => x + 1); };
  useEffect(() => {
    let bo = false;
    m.tai().then(x => { if (!bo) { setB(x.default); if (stage.ready()) chay(x.default); else setLoi('Máy này không bật được đồ họa 3D (WebGL).'); dung?.(); } }, () => { setLoi('mang'); dung?.(); });
    return () => { bo = true; stage.unload(); };
  }, [m.id]);
  const l = L.current, api = l?.api;
  if (b && l) { while (l.buoc < b.buoc.length && b.buoc[l.buoc].ok(api.st || {}, S.rows)) l.buoc++; const k = b.buoc[l.buoc]; if (l.hint !== (k?.vat || null)) { l.hint = k?.vat || null; l.touch(); } if (!k && !S.xong) { S.xong = 1; save(); } }
  const nd = b && soCau(b.cau), sd = b && diem(b.cau, S.ans);
  const the = [['lam', 'Làm', 'lam'], ['so', 'Số liệu', 'so', S.rows.length || ''], ['ket', 'Kết luận', 'ket'], ['cau', 'Câu hỏi', 'cau', Object.keys(S.ans).length ? `${sd}/${nd}` : ''], ['bao', 'Báo cáo', 'bao']];
  const toi = n => { setTab('cau'); setTimeout(() => document.getElementById('cau' + n)?.scrollIntoView({ block: 'start' }), 30); };
  return html`<${Shell} mon=${m.mon} ten=${m.ten} phu=${`Lớp ${m.lop}. ${m.bai}: ${m.tenBai}`} the=${the} tab=${tab} setTab=${setTab} doc=${api?.doc?.()} lai=${() => b && chay(b)} nhip=${!!l} key=${m.id} ...${{ pha, den, doiDen }}>
    ${loi === 'mang' ? html`<${LoiTai} />` : loi && tab !== 'ket' && tab !== 'cau' ? html`<p class="loi" role="alert">${loi} Thẻ Kết luận và Câu hỏi vẫn dùng được.</p>` : !b || !l && !loi ? html`<p class="cho">Đang bày dụng cụ…</p>` : tab === 'lam' ? html`<${Lam} b=${b} l=${l} m=${m} S=${S} ve=${ve} xem=${() => setTab('ket')} key=${lan} />`
      : tab === 'so' ? html`<${SoLieu} b=${b} S=${S} m=${m} xoa=${n => { n ? S.rows.pop() : S.rows.splice(0); save(); ve(); }} />`
      : tab === 'ket' ? html`<div class="ketluan">${b.ketLuan.map((k, i) => html`<section key=${i}><p class="thay"><b>Em vừa thấy</b><${Rich} s=${k.thay} /></p><p class="biet"><b>Kiến thức</b><${Rich} s=${k.biet} /></p>${k.cau && html`<p class="ung"><b>Dùng cho</b>${k.cau.map(([n, t]) => html`<button onClick=${() => toi(n)}><span>Câu ${n}</span><${Rich} s=${t} /></button>`)}</p>`}</section>`)}</div>${DOAN[m.id] && S.doan != null && S.xong ? html`<${DoanKq} d=${DOAN[m.id]} S=${S} />` : ''}<${Tiep} m=${m} />`
      : tab === 'cau' ? html`<${Quiz} cau=${b.cau} a=${S.ans} set=${(k, v) => { S.ans[k] = v; save(); const q = b.cau[parseInt(k)]; const d = q.y ? q.y['abcd'.indexOf(String(k).at(-1))][1] === v : q.d === v; snd.note(d ? 880 : 220, .16, .06, d ? 'sine' : 'triangle'); ve(); }} xoa=${() => { S.ans = {}; save(); ve(); }} />`
      : html`<${BaoCao} m=${m} b=${b} S=${S} />`}
  <//>`;
}
// Dự đoán: chọn trước khi làm, làm xong thì so với điều vừa thấy. Đã bắt tay vào làm mà chưa đoán thì thôi, không hỏi nữa.
function Doan({ d, S, chon }) { return html`<section class="doan"><h3><${Icon} n="doan" />Em đoán thử</h3><p><${Rich} s=${d.hoi} /></p><div>${d.ds.map((t, i) => html`<button key=${i} onClick=${() => { snd.click(); chon(i); }}><${Rich} s=${t} /></button>`)}</div></section>`; }
function DoanKq({ d, S }) { const dung = S.doan === d.d; return html`<section class="doan kq"><h3><${Icon} n="doan" />${dung ? 'Em đoán đúng' : 'Kết quả khác điều em đoán'}</h3><p><${Rich} s=${d.hoi} /></p><dl class="hai"><dt>Em đoán</dt><dd class=${dung ? 'trung' : 'truot'}><${Rich} s=${d.ds[S.doan]} /></dd>${!dung && html`<dt>Kết quả</dt><dd class="trung"><${Rich} s=${d.ds[d.d]} /></dd>`}</dl><p><${Rich} s=${d.vi} /></p></section>`; }
function Lam({ b, l, xem, m, S, ve }) {
  const n = b.buoc.length, i = l.buoc, k = b.buoc[i], sg = l.api.song, d = DOAN[m.id];
  return html`${d && S.doan == null && !S.xong && !S.rows.length && i === 0 && html`<${Doan} d=${d} S=${S} chon=${j => { S.doan = j; save(); ve(); }} />`}<details class="buoc"><summary><span class="vach" aria-hidden="true">${b.buoc.map((_, j) => html`<i class=${j < i ? 'xong' : j === i ? 'nay' : ''}></i>`)}</span>${k ? html`<b><${Rich} s=${k.t} /></b>` : html`<b class="het"><${Icon} n="xong" />Đã làm đủ các bước</b>`}</summary><ol>${b.buoc.map((x, j) => html`<li class=${j < i ? 'xong' : j === i ? 'nay' : ''}><${Rich} s=${x.t} /></li>`)}</ol></details>
    ${d && S.doan != null && k && html`<p class="doanra"><span>Em đoán</span><b><${Rich} s=${d.ds[S.doan]} /></b></p>`}
    ${!k && html`${d && S.doan != null && html`<${DoanKq} d=${d} S=${S} />`}<button class="nut" onClick=${xem}>Xem kết luận<${Icon} n="toi" /></button>`}
    <div class="dk">${l.api.dk().map((d, j) => html`<${Dk} d=${d} key=${j} />${j === 0 && sg && html`<${Chart} c=${sg.c} series=${sg.lay()} h=${170} />`}`)}</div>`;
}
// Bài kế tiếp cùng môn, đi thẳng không phải vòng ra sảnh
function Tiep({ m }) { const { khu, i } = chuyen.tim(m.id), t = chuyen.VONG[khu][i + 1]; return t && html`<a class="nut phu" href=${'#' + t.id}><span>Bài tiếp theo: ${t.ten}</span><${Icon} n="toi" /></a>`; }
function SoLieu({ b, S, m, xoa }) {
  const mau = m.mon === 'li' ? '#cf3c10' : '#0077ad';
  return html`${S.rows.length ? html`<div class="cuon"><table><thead><tr>${b.bang.cot.map(c => html`<th><${Rich} s=${c.ten} />${c.dv && html`<small> (<${Rich} s=${c.dv} />)</small>`}</th>`)}</tr></thead><tbody>${S.rows.map(r => html`<tr>${b.bang.cot.map(c => html`<td class=${typeof r[c.k] === 'number' ? 'so' : ''}>${typeof r[c.k] === 'number' ? so(r[c.k], c.so) : html`<${Rich} s=${r[c.k] ?? ''} />`}</td>`)}</tr>`)}</tbody></table></div>` : html`<p class="trong">Chưa có số liệu</p>`}
    ${(b.bang.tb || []).map(k => { const t = trungBinh(S.rows, k); return t && html`<p class="ketqua"><${Rich} s=${k.ten} /> = <b>${so(t.tb, k.so)} ± ${so(t.ss, k.so)}</b> <${Rich} s=${k.dv} />${t.chuan ? html`<small>Tham khảo ${so(t.chuan, k.so)}, lệch ${so(Math.abs(t.tb - t.chuan) / Math.abs(t.chuan) * 100, 1)}%</small>` : ''}</p>`; })}
    ${S.rows.length > 0 && (b.doThi || []).map(d => { const pts = (d.loc ? d.loc(S.rows) : S.rows).map(r => [r[d.x], r[d.y]]).filter(p => p.every(Number.isFinite)); const f = d.kq && pts.length > 1 && fitLine(pts, d.fit === 'goc'); return pts.length > 0 && html`<h3>${d.ten}</h3><${Chart} c=${d} series=${[{ pts, color: mau }]} />${f && html`<p><${Rich} s=${d.kq(f, S.rows)} /></p>`}`; })}
    ${S.rows.length > 0 && html`<div class="hang"><button class="nut phu" onClick=${() => xoa(1)}>Xóa dòng cuối</button><button class="nut phu" onClick=${() => xoa()}><${Icon} n="xoa" />Xóa hết</button></div>`}`;
}
function BaoCao({ m, b, S }) {
  const [tt, setTt] = useState(''), dat = (o, k) => e => { o[k] = e.currentTarget.value; save(); };
  const tai = async () => { setTt('Đang tạo phiếu…'); try { await luuTep(await phieu(m, b, S, store, stage.snapshot()), `bao-cao-${tenTep(m.ten)}.pdf`); setTt('Đã tạo xong phiếu PDF'); } catch (e) { setTt(e.message === 'khong-tai-duoc' || /unavailable|granted|capability/.test(e.code) ? 'Chỗ này không cho tải tệp. Mở trang bằng trình duyệt để tải phiếu.' : e.code === 'declined' ? 'Phiếu chưa được lưu. Bấm lại khi em cần.' : 'Chưa lưu được phiếu. Bấm lại để thử lần nữa.'); } };
  return html`<div class="baocao"><label>Họ và tên<input id="bc-ten" value=${store.ten} onInput=${dat(store, 'ten')} autocomplete="name" /></label><label>Lớp<input id="bc-lop" value=${store.lop} onInput=${dat(store, 'lop')} /></label><label class="ca">Nhận xét của em<textarea id="bc-nx" rows="4" value=${S.nx} onInput=${dat(S, 'nx')}></textarea></label>
    <button class="nut ca" onClick=${tai}><${Icon} n="tai" />Tải phiếu PDF</button><p class="ca tt" role="status">${tt}</p></div>`;
}
