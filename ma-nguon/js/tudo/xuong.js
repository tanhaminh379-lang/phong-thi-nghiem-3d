// Khung chung cho các bàn sáng tạo: kho đồ, kéo thả, chỉnh thông số, hoàn tác, mẫu sẵn, lưu và chia sẻ bằng mã.
import { html } from 'htm/preact';
import { useEffect, useReducer, useRef, useState } from 'preact/hooks';
import * as stage from '../lab/stage.js';
import * as K from '../lab/kit.js';
import { SANG } from '../lab/room.js';
import { snd } from '../sound.js';
import { store, save } from '../store.js';
import { Rich } from '../rich.js';
import { Icon } from '../ui/icons.js';
import { Shell, Dk } from '../ui/shell.js';
import { Chart } from '../ui/chart.js';
import { chamThu, TheThu, daDat } from './thu-thach.js';

const icons = {}, kep = (v, a, b) => Math.min(b, Math.max(a, v)), so_ = (v, d) => Number.isFinite(+v) ? +v : d;
// Lọc dữ liệu từ mã dán vào: chỉ nhận loại, thông số có thật và trong giới hạn
export function loc(cfg, d) {
  if (!d || !Array.isArray(d.v)) throw new Error('ma-sai');
  const R = cfg.vung || [8.5, 5];
  return { v: d.v.slice(0, cfg.toiDa || 70).map(a => { if (!Array.isArray(a) || !Object.hasOwn(cfg.loai, a[0])) return null; const T = cfg.loai[a[0]], p = { ...T.mac }; for (const t of T.tt || []) { const v = a[4]?.[t.k]; if (v == null) continue; p[t.k] = t.ds ? (t.ds.some(x => x[0] === v) ? v : p[t.k]) : t.bat ? !!v : kep(so_(v, p[t.k]), t.min, t.max); } return [a[0], kep(so_(a[1], 0), -R[0], R[0]), kep(so_(a[2], 0), -R[1], R[1]), so_(a[3], 0) % 360, p]; }), e: d.e };
}
const maHoa = d => btoa(unescape(encodeURIComponent(JSON.stringify(d)))), giaiMa = s => JSON.parse(decodeURIComponent(escape(atob(s.trim()))));

// Thẻ Mẫu: mẫu dựng sẵn, tác phẩm đã lưu, chia sẻ bằng mã
export function TheMau({ id, mau, xuat, nap }) {
  const [tb, setTb] = useState(''), o = (store.xuong ||= {})[id] ||= { luu: [] }, ma = useRef(), ten = useRef();
  const sao = async () => { const s = maHoa(xuat()); try { await navigator.clipboard.writeText(s); setTb('Đã sao chép mã. Dán cho bạn để mở cùng bàn này.'); } catch { setTb(s); } };
  const moMa = () => { try { nap(giaiMa(ma.current.value)); setTb('Đã mở bàn từ mã.'); } catch { setTb('Mã không đúng. Sao chép lại toàn bộ mã rồi dán.'); } };
  const luuLai = () => { const t = (ten.current.value.trim() || `Bàn ${o.luu.length + 1}`).slice(0, 60); o.luu.unshift({ t, d: xuat() }); o.luu.length = Math.min(o.luu.length, 30); ten.current.value = ''; save(); setTb(`Đã lưu "${t}"`); };
  return html`<div class="dsmau">${mau.map(x => html`<div><button class="dong" onClick=${() => { snd.click(); nap(x.d); }}>${x.ten}${x.mo && html`<small><${Rich} s=${x.mo} /></small>`}</button></div>`)}</div>
    <h3>Tác phẩm của em</h3><div class="dong2"><input type="text" ref=${ten} aria-label="Tên tác phẩm" placeholder="Tên tác phẩm" maxlength="60" /><button class="nut" onClick=${luuLai}><${Icon} n="luu" />Lưu</button></div>
    ${o.luu.length > 0 && html`<div class="dsmau">${o.luu.map((x, i) => html`<div key=${x.t + i}><button class="dong" onClick=${() => { try { nap(x.d); } catch { setTb('Không mở được tác phẩm này.'); } }}>${x.t}</button><button class="tron" aria-label=${'Xóa ' + x.t} onClick=${() => { o.luu.splice(i, 1); save(); setTb('Đã xóa.'); }}><${Icon} n="xoa" /></button></div>`)}</div>`}
    <h3>Chia sẻ bằng mã</h3><button class="nut phu" onClick=${sao}><${Icon} n="nhan" />Sao chép mã bàn này</button><div class="dong2"><input type="text" ref=${ma} aria-label="Dán mã" placeholder="Mã" /><button class="nut phu" onClick=${moMa}>Mở mã</button></div>
    ${tb && html`<p class="ghichu" role="status" style="overflow-wrap:anywhere">${tb}</p>`}`;
}

export function xuong(cfg) {
  const R = cfg.vung || [8.5, 5];
  function dungBan(L, m, ve) {
    const W = { L, K, vat: [], sel: null, lich: [], i: -1, dem: 0 };
    const vong = K.mesh(new K.THREE.RingGeometry(.94, 1, 64).rotateX(-Math.PI / 2), new K.THREE.MeshBasicMaterial({ color: SANG.tudo, transparent: true, opacity: .95, depthWrite: false, toneMapped: false })); vong.castShadow = false; vong.visible = false; vong.renderOrder = 9; L.add(vong);
    W.dat = it => { it.o.position.set(it.x, it.y || 0, it.z); it.o.rotation.y = -it.r * Math.PI / 180; it.o.userData.thang?.rotation.set(0, it.r * Math.PI / 180, 0); /* mặt đồng hồ luôn quay về người đo */ if (it === W.sel) { vong.visible = true; vong.position.set(it.x, (cfg.caoVong ?? .03), it.z); vong.scale.setScalar(it.bk); } L.touch(); };
    const dungVat = it => {
      const T = cfg.loai[it.l]; if (it.o) { L.hits = L.hits.filter(h => { let q = h; while (q) { if (q === it.o) return false; q = q.parent; } return true; }); it.o.removeFromParent(); }
      it.o = T.dung(it, W); it.o = it.o.g || it.o; it.o.position.set(0, 0, 0); it.o.rotation.set(0, 0, 0); L.add(it.o);
      const hop = new K.THREE.Box3().setFromObject(it.o), s = hop.getSize(new K.THREE.Vector3()); it.cao = Math.max(.1, hop.max.y); it.rx = Math.max(-hop.min.x, hop.max.x); it.rz = Math.max(-hop.min.z, hop.max.z); it.bk = T.bk || Math.max(.45, Math.min(2.6, Math.max(s.x, s.z) * .58));
      L.on(it.o, { get flat() { return !W.khoi?.dung; }, off: () => W.khoi?.khoa?.(it), start() { W.chon(it); it.x0 = it.x; it.z0 = it.z; }, drag(p, e) { if (W.khoi?.keo?.(it, p, e)) return; it.x = kep(p.x - it.lx, -R[0], R[0]); it.z = kep(p.z - it.lz, -R[1], R[1]); W.dat(it); W.khoi?.di?.(it); }, end(e, tap) { if (tap) W.khoi?.cham?.(it); if (it.x !== it.x0 || it.z !== it.z0) W.ghi(); } }, .1);
      const h = L.hits.at(-1), v = h.position; it.lx = v.x; it.lz = v.z; W.dat(it);
    };
    // vị trí tâm vùng chạm lệch so với gốc vật, tính lại theo góc xoay
    const lech = it => { const h = L.hits.find(q => q.userData.h.obj === it.o); if (!h) return; const a = -it.r * Math.PI / 180, { x, z } = h.position; it.lx = x * Math.cos(a) + z * Math.sin(a); it.lz = z * Math.cos(a) - x * Math.sin(a); };
    W.tao = (l, x, z, r = 0, p = {}) => { const it = { id: ++W.dem, l, x, z, r, p: { ...cfg.loai[l].mac, ...p } }; dungVat(it); W.vat.push(it); lech(it); return it; };
    W.them = l => { // tìm chỗ trống gần giữa nhất; ra ngoài khung nhìn thì lùi máy lại
      if (W.vat.length >= (cfg.toiDa || 70)) return; const it = W.tao(l, 0, 0, cfg.loai[l].r0 || 0), con = W.vat.filter(v => v !== it); let tot = -1e9, cho = [0, 0]; for (let k = 0; k < 160; k++) { const a = k * 2.4, d = Math.sqrt(k) * .5, x = kep(Math.cos(a) * d * 1.25, -R[0], R[0]), z = kep(Math.sin(a) * d, -R[1], R[1]), hep = Math.min(0, ...con.map(v => Math.hypot(v.x - x, v.z - z) - (v.bk + it.bk) * .82)); if (hep > tot) { tot = hep; cho = [x, z]; } if (hep >= 0) break; }
      [it.x, it.z] = cho; W.dat(it); snd.glass(); W.chon(it); W.doi(); if (!stage.thay(it.o.position) && !cfg.nhinCo) W.khung(); return it; };
    W.xoa = it => { if (!it) return; W.khoi?.boVat?.(it); W.vat = W.vat.filter(v => v !== it); L.hits = L.hits.filter(h => { let q = h; while (q) { if (q === it.o) return false; q = q.parent; } return true; }); it.o.removeFromParent(); if (W.sel === it) W.chon(null); };
    W.chon = it => { if (W.sel === it) return; W.sel = it; vong.visible = false; if (it?.o) W.dat(it); W.khoi?.chon?.(it); W.moi = true; L.touch(); L.ui(); };
    W.xuat = () => ({ v: W.vat.map(i => [i.l, +i.x.toFixed(3), +i.z.toFixed(3), +i.r.toFixed(1), i.p]), e: W.khoi?.xuat?.() });
    W.nap = (d, ghi = true) => { d = loc(cfg, d); W.chon(null); for (const v of [...W.vat]) W.xoa(v); W.khoi?.truoc?.(d.e); const m = d.v.map(a => a && W.tao(...a)); W.khoi?.nhap?.(d.e, m); W.khoi?.doi?.(); if (ghi) { W.ghi(); W.khung(); } L.ui(); };
    // canh khung nhìn vừa các vật trên bàn
    W.khung = () => { // tính cả chiều cao của vật khi nhìn chếch từ trên xuống
      const n = { c: [0, .4, 0], w: 13, h: 8.4, az: 0, el: .95, ...cfg.nhin }, sec = W.i > 0 ? .5 : 0; if (cfg.nhinCo || !W.vat.length) return L.look(n, sec); const sn = Math.sin(n.el), cs = Math.cos(n.el), ban = v => { const a = v.r * Math.PI / 180; return v.rx * Math.abs(Math.cos(a)) + v.rz * Math.abs(Math.sin(a)); }, X = W.vat.flatMap(v => [v.x - ban(v), v.x + ban(v)]), Z = W.vat.flatMap(v => [v.z - v.bk, v.z + v.bk]), D = W.vat.flatMap(v => [v.cao * cs - (v.z - v.bk * .7) * sn, -(v.z + v.bk * .7) * sn]), x0 = Math.min(...X), x1 = Math.max(...X), z = (Math.min(...Z) + Math.max(...Z)) / 2, d0 = Math.min(...D), d1 = Math.max(...D), h = Math.max(cfg.wMin ? cfg.wMin * .55 : 4.6, (d1 - d0) * 1.28 + .9);
      L.look({ ...n, c: [(x0 + x1) / 2, ((d0 + d1) / 2 + h * .035 + z * sn) / cs, z], w: Math.max(cfg.wMin || 8, x1 - x0 + 1.4), h }, sec); };
    W.ghi = () => { const s = JSON.stringify(W.xuat()); if (s === W.lich[W.i]) return; W.lich = W.lich.slice(Math.max(0, W.i - 40), W.i + 1); W.lich.push(s); W.i = W.lich.length - 1; const x = store.xuong ||= {}; (x[m.id] ||= { luu: [] }).nhap = W.xuat(); save(); L.ui(); };
    W.doi = () => { W.khoi?.doi?.(); W.ghi(); };
    W.lui = n => { const k = W.i + n; if (k < 0 || k >= W.lich.length) return; W.i = k; const i = k, l = W.lich; W.nap(JSON.parse(l[k]), false); W.lich = l; W.i = i; };
    W.tt = (it, k, v) => { it.p[k] = v; const t = cfg.loai[it.l].tt.find(q => q.k === k); if (t?.dung) { dungVat(it); lech(it); } W.khoi?.thuoc?.(it, k); W.doi(); };
    W.xoay = (it, r) => { it.r = ((r % 360) + 360) % 360; W.dat(it); lech(it); W.khoi?.di?.(it); };
    W.nhan = it => { const n = W.tao(it.l, kep(it.x + .9, -R[0], R[0]), kep(it.z + .9, -R[1], R[1]), it.r, it.p); W.chon(n); W.doi(); };
    if (cfg.nen === 'toi') { L.room.group.visible = false; L.scene.background.set('#060d14'); L.room.dim(cfg.sang ?? .4); }
    W.khoi = cfg.khoi(W); if (cfg.thu) chamThu(L, m.id, cfg.thu, W.khoi.thu, t => { W.dat_ = t; L.ui(); L.wait(6).then(() => { if (W.dat_ === t) { W.dat_ = null; L.ui(); } }); });
    const cu = store.xuong?.[m.id]?.nhap; try { W.nap(cu?.v?.length ? cu : cfg.mau[0].d); } catch { W.nap(cfg.mau[0].d); }
    L.xuong = W; const o = (store.xuong ||= {})[m.id]; if (m.phu && !o.biet) { o.biet = 1; W.mach = m.phu; L.wait(6).then(() => { W.mach = null; L.ui(); }); } return { st: W, off: () => W.khoi.off?.() };
  }
  return function Trang({ m, pha, dung, den, doiDen }) {
    const Lr = useRef(), [tab, setTab] = useState('kho'), [loi, setLoi] = useState(''), [nh, setNh] = useState(null), [, ve] = useReducer(x => x + 1, 0);
    useEffect(() => { if (!stage.ready()) { setLoi('Máy này không bật được đồ họa 3D (WebGL).'); return dung?.(); } Lr.current = stage.load(L => { L.onui = ve; return dungBan(L, m, ve); }, 'tudo'); ve(); dung?.(); return () => stage.unload(); }, []);
    const L = Lr.current, W = L?.xuong; if (W?.moi) { W.moi = false; if (W.sel && tab !== 'do') setTimeout(() => setTab('chinh')); }
    const it = W?.sel, T = it && cfg.loai[it.l], kh = W?.khoi;
    const nhoms = [...new Set(Object.values(cfg.loai).map(t => t.nhom).filter(Boolean))], nhom = nh || nhoms[0];
    const anh = l => icons[m.id + l] ||= stage.icon((o => o.g || o)(cfg.loai[l].dung({ l, p: { ...cfg.loai[l].mac }, icon: true, id: 0 }, { K, L, icon: true, vat: [] })));
    const the = [['kho', cfg.tenKho || 'Kho đồ', 'kho'], ['chinh', 'Chỉnh', 'chinh'], ['do', kh?.tenDo || 'Đo', 'so'], ...(cfg.thu ? [['thu', 'Thử thách', 'co', daDat(m.id, cfg.thu) ? `${daDat(m.id, cfg.thu)}/${cfg.thu.length}` : '']] : []), ['mau', 'Mẫu', 'mau']];
    const noi = W && html`${W.dat_ ? html`<p class="tin dat" role="status"><b><i>Đạt</i></b><${Rich} s=${W.dat_} /></p>` : W.mach && html`<p class="tin nho">${W.mach}</p>`}<div class="congcu"><button class="tron" aria-label="Hoàn tác" disabled=${W.i < 1} onClick=${() => W.lui(-1)}><${Icon} n="hoan" /></button>${it && html`${T.xoay !== false && cfg.xoay && html`<button class="tron" aria-label="Xoay 15 độ" onClick=${() => { W.xoay(it, it.r + 15); W.doi(); }}><${Icon} n="xoay" /></button>`}<button class="tron" aria-label="Nhân đôi" onClick=${() => W.nhan(it)}><${Icon} n="nhan" /></button><button class="tron" aria-label="Xóa" onClick=${() => { W.xoa(it); W.doi(); }}><${Icon} n="xoa" /></button>`}</div>${kh.nut && html`<div class="chaymo">${kh.nut().map(d => html`<button class="nut" onClick=${d.lam}><${Icon} n=${d.ic} />${d.ten}</button>`)}</div>`}`;
    return html`<${Shell} mon="tudo" ten=${m.ten} the=${the} tab=${tab} setTab=${setTab} noi=${noi} doc=${kh?.doc?.()} lai=${() => { W.nap({ v: [], e: null }); }} ...${{ pha, den, doiDen }}>
      ${loi ? html`<p class="loi" role="alert">${loi}</p>` : !W ? html`<p class="cho">Đang bày dụng cụ…</p>`
        : tab === 'kho' ? html`${nhoms.length > 1 && html`<div class="nhom" role="group" aria-label="Nhóm">${nhoms.map(n => html`<button aria-pressed=${n === nhom} onClick=${() => setNh(n)}>${n}</button>`)}</div>`}<div class="kho">${Object.entries(cfg.loai).filter(([, t]) => !t.nhom || t.nhom === nhom).map(([l, t]) => html`<button key=${l} onClick=${() => W.them(l)}><img src=${anh(l)} alt="" />${t.ten}</button>`)}</div>`
        : tab === 'chinh' ? (it ? html`<h3>${T.ten}</h3>${kh.canh?.(it)}<div class="dk">${(typeof T.dk === 'function' ? T.dk(it, W) : []).map(d => html`<${Dk} d=${d} />`)}${(T.tt || []).filter(t => !t.khi || t.khi(it.p)).map(t => html`<${Dk} key=${t.k} d=${t.ds ? { loai: 'chon', ten: t.ten, v: it.p[t.k], ds: t.ds, dat: v => W.tt(it, t.k, v) } : t.bat ? { loai: 'bat', ten: t.ten, v: it.p[t.k], dat: v => W.tt(it, t.k, v) } : { loai: 'keo', ...t, v: it.p[t.k], dat: v => W.tt(it, t.k, v) }} />`)}${cfg.xoay && T.xoay !== false && html`<${Dk} d=${{ loai: 'keo', ten: 'Góc xoay', v: it.r, min: 0, max: 359, buoc: 1, dv: '°', dat: v => { W.xoay(it, v); W.doi(); } }} />`}</div>` : html`<p class="trong">Chạm một vật trên bàn để chỉnh vật đó</p>`)
        : tab === 'do' ? html`<div class="dk">${(kh.dk?.() || []).map(d => html`<${Dk} d=${d} />`)}</div>${kh.song && html`<h3>${kh.song.ten}</h3><${Chart} c=${kh.song.c} series=${kh.song.lay()} h=${200} />`}${kh.bang?.()}`
        : tab === 'thu' ? html`<${TheThu} id=${m.id} ds=${cfg.thu} />`
        : html`<${TheMau} id=${m.id} mau=${cfg.mau} xuat=${W.xuat} nap=${W.nap} />`}
    <//>`;
  };
}
