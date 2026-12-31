// Nén mỗi bài, mỗi bàn thành một mô hình thu nhỏ nhẹ cho sảnh 3D: node tests/nen-mo-hinh.mjs [id…] → js/mo-hinh/<id>.js
// Các bước: gom vật trong trang → bớt tam giác → bỏ mặt khuất → nướng bóng che (AO) vào đỉnh và bóng đổ vào ô nền → lượng tử hóa.
import fs from 'node:fs'; import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh'; import { MeshoptSimplifier as Bot, MeshoptEncoder as Ma } from 'meshoptimizer';
import { mo, root } from './may-chu.mjs'; import { K, BAM } from './canh-dep.mjs';
await Promise.all([Bot.ready, Ma.ready]);
// vung: cắt bớt phần tràn ra ngoài [nửa x, nửa z]; san: có vẽ bóng dưới chân không
const RIENG = { 'quang-hoc': { vung: [7, 4.2] }, 'dien-tu-truong': { vung: [7.5, 4.8], san: 0 }, 'be-song': { san: 1 }, 'quy-dao': { vung: [7.4, 5.2], san: 0 }, 'phan-tu': { bo: 'TorusGeometry', ho: .5 }, 'mach-dien': { vung: [8, 5] }, 'co-hoc': { vung: [8.4, 5] } };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function cat(p, [X, Z]) { // cắt theo hình hộp đứng
  if (p.pos.every((v, i) => i % 3 === 1 || Math.abs(v) <= (i % 3 ? Z : X) + 1e-6)) return p; const o = { ...p, pos: [], nor: [], col: [], idx: [] };
  for (let t = 0; t < p.idx.length; t += 3) { let da = [0, 1, 2].map(k => { const i = p.idx[t + k]; return [...p.pos.slice(i * 3, i * 3 + 3), ...p.nor.slice(i * 3, i * 3 + 3), ...p.col.slice(i * 4, i * 4 + 4)]; });
    for (const [a, s, L] of [[0, 1, X], [0, -1, X], [2, 1, Z], [2, -1, Z]]) { const r = []; da.forEach((u, i) => { const w = da[(i + 1) % da.length], du = L - s * u[a], dw = L - s * w[a]; if (du >= 0) r.push(u); if (du * dw < 0) { const k = du / (du - dw); r.push(u.map((v, j) => v + (w[j] - v) * k)); } }); da = r; if (!da.length) break; }
    if (da.length < 3) continue; const n = o.pos.length / 3; for (const u of da) { o.pos.push(...u.slice(0, 3)); o.nor.push(...u.slice(3, 6)); o.col.push(...u.slice(6)); } for (let k = 1; k < da.length - 1; k++) o.idx.push(n, n + k, n + k + 1); }
  return o.idx.length ? o : null;
}
function han(p) { // gộp đỉnh giống hệt nhau
  const m = new Map(), o = { ...p, pos: [], nor: [], col: [], idx: [] }; for (const i of p.idx) { const k = [...p.pos.slice(i * 3, i * 3 + 3).map(v => v.toFixed(3)), ...p.nor.slice(i * 3, i * 3 + 3).map(v => v.toFixed(2)), ...p.col.slice(i * 4, i * 4 + 4).map(v => v >> 2)].join(); let j = m.get(k); if (j == null) { j = o.pos.length / 3; m.set(k, j); o.pos.push(...p.pos.slice(i * 3, i * 3 + 3)); o.nor.push(...p.nor.slice(i * 3, i * 3 + 3)); o.col.push(...p.col.slice(i * 4, i * 4 + 4)); } o.idx.push(j); }
  const r = []; for (let t = 0; t < o.idx.length; t += 3) { const [a, b, c] = o.idx.slice(t, t + 3); if (a !== b && b !== c && a !== c) r.push(a, b, c); } o.idx = r; return o;
}
const bot = (p, sai) => { // chỗ nào có hoa văn màu thì giữ theo màu, còn lại chỉ xét hình khối
  if (p.idx.length < 60 || p.nguyen || p.chot) return p; const n = p.pos.length / 3; let doiMau = false; for (let i = 1; i < n && !doiMau; i++) for (let k = 0; k < 3; k++) if (Math.abs(p.col[i * 4 + k] - p.col[k]) > 6) doiMau = true;
  const x = new Uint32Array(p.idx), v = new Float32Array(p.pos), [i] = doiMau ? Bot.simplifyWithAttributes(x, v, 3, new Float32Array(p.col.map(c => c / 255)), 4, [sai * 22, sai * 22, sai * 22, 0].map(() => p.mau || .32), null, 0, sai, ['ErrorAbsolute']) : Bot.simplify(x, v, 3, 0, sai, ['ErrorAbsolute']); return { ...p, idx: Array.from(i) };
};
// chia nhỏ cạnh dài để bóng che nướng theo đỉnh không loang ra cả mặt lớn; cạnh nào dài thì tam giác hai bên cùng chia nên không hở
function chia(p, L) {
  if (p.giu || p.e >= 1) return p; let { idx } = p; const pos = [...p.pos], nor = [...p.nor], col = [...p.col];
  for (let v = 0; v < 5; v++) { const giua = new Map(), dai = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]) > L, m = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; let i = giua.get(k); if (i == null) { i = pos.length / 3; giua.set(k, i); for (let c = 0; c < 3; c++) { pos.push((pos[a * 3 + c] + pos[b * 3 + c]) / 2); nor.push((nor[a * 3 + c] + nor[b * 3 + c]) / 2); } for (let c = 0; c < 4; c++) col.push((col[a * 4 + c] + col[b * 4 + c]) / 2); } return i; }, r = []; let co = false;
    for (let t = 0; t < idx.length; t += 3) { const [a, b, c] = idx.slice(t, t + 3), x = dai(a, b), y = dai(b, c), z = dai(c, a), n = x + y + z; if (!n) { r.push(a, b, c); continue; } co = true; if (n === 3) { const d = m(a, b), e = m(b, c), f = m(c, a); r.push(a, d, f, d, b, e, f, e, c, d, e, f); } else { const [p1, p2, p3, u, w] = n === 1 ? x ? [a, b, c, 1, 0] : y ? [b, c, a, 1, 0] : [c, a, b, 1, 0] : !z ? [a, b, c, 1, 1] : !x ? [b, c, a, 1, 1] : [c, a, b, 1, 1], d = m(p1, p2); if (!w) r.push(p1, d, p3, d, p2, p3); else { const e = m(p2, p3); r.push(d, p2, e, p1, d, e, p1, e, p3); } } }
    idx = r; if (!co) break; }
  return { ...p, pos, nor, col, idx };
}
const khoi = ds => { const g = new THREE.BufferGeometry(), p = [], x = []; for (const d of ds) { const n = p.length / 3; for (const v of d.pos) p.push(v); for (const v of d.idx) x.push(v + n); } if (!x.length) return null; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); return new MeshBVH(g); };
// tia phân bố theo cos quanh trục y
const tia = n => Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, a = i * 2.399963, r = Math.sqrt(u); return V(Math.cos(a) * r, Math.sqrt(1 - u), Math.sin(a) * r); });
const TIA = tia(72), TIA_SAN = tia(110), quay = new THREE.Quaternion(), Y = V(0, 1, 0), ray = new THREE.Ray(), D = V(), O = V();
function che(bvh, trong, x, y, z, nx, ny, nz, xa, san, y0) { // phần trời nhìn thấy từ một điểm, 0..1; nx ny nz: pháp tuyến
  quay.setFromUnitVectors(Y, D.set(nx, ny, nz).normalize()); O.set(x + nx * .012, y + ny * .012, z + nz * .012); let s = 0;
  for (const t of TIA) { ray.direction.copy(t).applyQuaternion(quay); ray.origin.copy(O); const h = bvh.raycastFirst(ray, THREE.DoubleSide); let v = 1; if (h && h.distance < xa) v = Math.pow(h.distance / xa, .7) * .9; if (san && ray.direction.y < 0) { const d = (O.y - y0) / -ray.direction.y; if (d < xa) v = Math.min(v, .5 + .5 * d / xa); } s += v; }
  return s / TIA.length;
}
const zz = v => v < 0 ? -2 * v - 1 : 2 * v;
class Ghi { b = []; byte(v) { this.b.push(v & 255); } so(v) { while (v > 127) { this.b.push(v & 127 | 128); v >>= 7; } this.b.push(v); } }
const chuoi = b => { let s = ''; for (const v of b) s += String.fromCharCode(v + 93); return s; };

function nenLuoi(ds, lo, cd, ghi, kinh) {
  const pos = [], nor = [], col = [], mat = []; let idx = []; for (const p of ds) { const n = pos.length / 3; for (const v of p.pos) pos.push(v); for (const v of p.nor) nor.push(v); for (const v of p.col) col.push(v); for (let i = 0; i < p.pos.length / 3; i++) mat.push(p.r, p.m, p.e); const u = new Uint32Array(p.idx.map(i => i + n)); for (const v of u) idx.push(v); }
  // đánh số lại theo lần gặp đầu tiên
  const doi = new Map(), cu = [], ma = [], sx = ds.length ? xepTam(idx) : []; for (const i of sx) { let j = doi.get(i); if (j == null) { j = cu.length; doi.set(i, j); cu.push(i); } ma.push(j); }
  const n = cu.length; ghi.so(n); ghi.so(ma.length / 3); let dinh = 0; for (const i of ma) { if (i === dinh) { ghi.so(0); dinh++; } else ghi.so(dinh - i); }
  for (let k = 0; k < 3; k++) { let t = 0; for (const i of cu) { const v = Math.round((pos[i * 3 + k] - lo[k]) / cd * 4095); ghi.so(zz(v - t)); t = v; } }
  const oct = i => { let [x, y, z] = nor.slice(i * 3, i * 3 + 3); const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l; z /= l; if (y < 0) { const a = (1 - Math.abs(z)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (z < 0 ? -1 : 1); x = a; z = b; } return [Math.round((x * .5 + .5) * 126), Math.round((z * .5 + .5) * 126)]; };
  for (let k = 0; k < 2; k++) { let t = 0; for (const i of cu) { const v = oct(i)[k]; ghi.byte(v - t); t = v; } }
  for (let k = 0; k < 4; k++) { let t = 0; for (const i of cu) { const v = Math.round(col[i * 4 + k] / 5) ; ghi.byte(v - t); t = v; } }
  if (!kinh) for (let k = 0; k < 3; k++) { let t = 0; for (const i of cu) { const v = Math.round(mat[i * 3 + k] * 30); ghi.byte(v - t); t = v; } }
  return [n, ma.length / 3];
}
// xếp tam giác để đỉnh dùng lại nằm gần nhau (tốt cho cả bộ đệm đỉnh lẫn dung lượng)
function xepTam(idx) { const a = new Uint32Array(idx), [doi] = Ma.reorderMesh(a, true, true), nguoc = new Map(); doi.forEach((m, i) => { if (m !== 0xffffffff) nguoc.set(m, i); }); return Array.from(a, v => nguoc.get(v)); }

export function nen(id, { duc, kinh }) {
  const R = RIENG[id] || {}, vung = R.vung || [9, 6]; let A = duc.map(p => cat(p, vung)).filter(Boolean).map(han), B = kinh.map(p => cat(p, vung)).filter(Boolean).map(han); const tho = [...A, ...B].reduce((s, p) => s + p.idx.length / 3, 0);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of [...A, ...B]) for (let i = 0; i < p.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], p.pos[i]); hi[i % 3] = Math.max(hi[i % 3], p.pos[i]); }
  if (R.ho) lo[1] -= R.ho; const cd = Math.max(...hi.map((v, i) => v - lo[i])), bvh = khoi(A), bv2 = khoi(B); let sai = cd * .0006; const dem = q => q.reduce((s, p) => s + (p.nguyen ? 0 : p.idx.length / 3), 0), goc = A; A = goc.map(p => bot(p, sai)); while (dem(A) > 6500 && sai < cd * .01) { sai *= 1.25; A = goc.map(p => bot(p, sai)); } B = B.map(p => bot(p, Math.max(sai, cd * .0011)));
  const san = R.san !== 0, y0 = Math.min(0, lo[1]); A = A.map(p => chia(p, cd * .085));
  A = A.map(p => { // bóng che và bỏ mặt khuất
    const dung = new Set(p.idx), ao = {}; for (const i of dung) { const [x, y, z] = p.pos.slice(i * 3, i * 3 + 3), [a, b, c] = p.nor.slice(i * 3, i * 3 + 3); let v = che(bvh, null, x, y, z, a, b, c, cd * .3, san, y0); if (p.hai) v = Math.max(v, che(bvh, null, x, y, z, -a, -b, -c, cd * .3, san, y0)); ao[i] = v; }
    const idx = []; for (let t = 0; t < p.idx.length; t += 3) { const q = p.idx.slice(t, t + 3), [a, b, c] = q; if (!p.giu && Math.max(ao[a], ao[b], ao[c]) < .06) { const g = [0, 1, 2].map(k => (p.pos[a * 3 + k] + p.pos[b * 3 + k] + p.pos[c * 3 + k]) / 3), h = [0, 1, 2].map(k => (p.nor[a * 3 + k] + p.nor[b * 3 + k] + p.nor[c * 3 + k]) / 3); if (che(bvh, null, ...g, ...h, cd * .3, san, y0) < .06) continue; } if (san && !p.hai && q.every(i => p.nor[i * 3 + 1] < -.9 && p.pos[i * 3 + 1] < y0 + .1)) continue; idx.push(...q); }
    const col = [...p.col]; for (const i of dung) col[i * 4 + 3] = p.e >= 1 ? 255 : Math.round(255 * Math.pow(Math.min(1, ao[i] * 1.12), 1.25)); return { ...p, idx, col };
  }).filter(p => p.idx.length);
  const ghi = new Ghi(), sA = nenLuoi(A, lo, cd, ghi, false), sB = nenLuoi(B, lo, cd, ghi, true); let N = 0;
  const giua = [(lo[0] + hi[0]) / 2, (lo[2] + hi[2]) / 2], nua = Math.max(hi[0] - lo[0], hi[2] - lo[2]) / 2 * 1.3 + .4;
  if (san) { // ô bóng đổ: trời mờ + nắng xiên mềm
    N = 88; const nang = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 26) * .2; return V(-.42 + Math.cos(a) * r, .8, .54 + Math.sin(a) * r).normalize(); }); let t = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = giua[0] + ((i + .5) / N * 2 - 1) * nua, z = giua[1] + ((j + .5) / N * 2 - 1) * nua; let s = 0, u = 0; ray.origin.set(x, y0 + .004, z); for (const d of TIA_SAN) { ray.direction.copy(d); const h = bvh?.raycastFirst(ray, THREE.DoubleSide); if (h && h.distance < cd * .5) s += 1 - h.distance / (cd * .5); else if (bv2) { const k = bv2.raycastFirst(ray, THREE.DoubleSide); if (k && k.distance < cd * .5) s += .3 * (1 - k.distance / (cd * .5)); } } for (const d of nang) { ray.direction.copy(d); if (bvh?.raycastFirst(ray, THREE.DoubleSide)) u++; else if (bv2?.raycastFirst(ray, THREE.DoubleSide)) u += .28; }
      const v = Math.round(Math.min(1, s / TIA_SAN.length * .85 + u / nang.length * .38) * 63); ghi.byte(v - t); t = v; } }
  const d = chuoi(ghi.b), o = { lo: lo.map(v => +v.toFixed(3)), hi: hi.map(v => +v.toFixed(3)), cd: +cd.toFixed(4), n: N, nua: +nua.toFixed(3) }; fs.mkdirSync(root + '/js/mo-hinh', { recursive: true }); fs.writeFileSync(`${root}/js/mo-hinh/${id}.js`, `export default ${JSON.stringify(o).slice(0, -1)},"d":"${d}"};\n`);
  return { tho, tam: sA[1], kinh: sB[1], dinh: sA[0] + sB[0], kb: ghi.b.length / 1024 };
}
if (process.argv[1] === import.meta.filename) {
  const { gzipSync } = await import('node:zlib'), chon = process.argv.slice(2), ds = Object.entries(K).filter(([k]) => !chon.length || chon.includes(k));
  const lam = async ds => { const t = await mo({ w: 640, h: 480, dpr: 1 }); for (const [id, [js]] of ds) { t.loi.length = 0; await t.p.goto('about:blank'); await t.p.goto(t.url + '?tay#' + id); await t.p.waitForFunction(() => window.__lab?.lab?.api?.dk || window.__lab?.lab?.xuong, null, { timeout: 60000 });
    const r = await t.p.evaluate(async ([js, BAM, bo]) => { const L = window.__lab, lab = L.lab; await document.fonts.ready; await L.run(.2); const F = Object.getPrototypeOf(async () => {}).constructor; await new F('L', 'lab', BAM + js)(L, lab); lab.xuong?.chon?.(null); L.render(); const { gom } = await import('/tests/gom-vat.js'); return gom(lab, bo); }, [js, BAM, RIENG[id]?.bo]).catch(e => 'LỖI ' + e.message.split('\n')[0]);
    if (typeof r === 'string') { console.log(id, r); continue; } const l = t.loi.filter(x => !/404/.test(x)); if (l.length) console.log(id, l[0]); const s = nen(id, r); console.log(id.padEnd(20), `thô ${s.tho} → ${s.tam} + kính ${s.kinh} tam giác, ${s.dinh} đỉnh, gz ${(gzipSync(fs.readFileSync(`${root}/js/mo-hinh/${id}.js`)).length / 1024).toFixed(1)} KB`); } await t.dong(); };
  await Promise.all([0, 1, 2].map(k => lam(ds.filter((_, i) => i % 3 === k))));
}
