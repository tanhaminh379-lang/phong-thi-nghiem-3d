// Dữ liệu 24 bài: câu hỏi đủ dạng, kết luận trỏ đúng câu, cột bảng khớp đồ thị, chữ không để sót kí hiệu
import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){ if (/^three|^cannon|^preact|^htm/.test(s)) return { url: 'gia:' + s, shortCircuit: true }; return n(s,c); } export async function load(u,c,n){ if (u.startsWith('gia:')) return { format:'commonjs', shortCircuit:true, source:'module.exports=new Proxy(function(){},{get:(t,k)=>k==="__esModule"?false:k==="then"?undefined:class{}})' }; return n(u,c); }`));
import { MUC } from '../js/bai/muc-luc.js';
import { readFileSync } from 'node:fs';
const doc = id => readFileSync(new URL(`../js/bai/${id}.js`, import.meta.url), 'utf8');
// chỉ lấy phần dữ liệu, bỏ các import 3D
const lay = id => { let s = doc(id); s = s.replace(/^import[^\n]*\n/gm, '').replace('export default', 'return').replace(/^export /gm, ''); return new Function('K', 'M', 'hoa', 'snd', 'so', 'demKhi', 'proxy', `with(proxy){${s}}`)(...[]); };
const P = new Proxy({}, { has: (_, k) => typeof k === 'string' && !(k in globalThis), get: (_, k) => k === Symbol.unscopables ? undefined : goi }), goi = new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : goi, apply: () => goi, construct: () => goi });
const bai = {}; for (const m of MUC) { let s = doc(m.id).replace(/^import[^\n]*\n/gm, '').replace('export default', 'return').replace(/^export /gm, ''); bai[m.id] = new Function('proxy', `with(proxy){return (function(){${s}})()}`)(P); }
const chuoi = (o, d = '') => typeof o === 'string' ? [[d, o]] : Array.isArray(o) ? o.flatMap((x, i) => chuoi(x, `${d}[${i}]`)) : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => chuoi(v, d + '.' + k)) : [];
test('mỗi khối có 4 bài Lí và 4 bài Hóa', () => { for (const l of [10, 11, 12]) for (const m of ['li', 'hoa']) assert.equal(MUC.filter(x => x.lop === l && x.mon === m).length, 4, l + m); });
for (const m of MUC) test(m.id, () => {
  const b = bai[m.id]; assert.ok(b.dungCu.length && b.buoc.length >= 2 && b.bang.cot.length >= 2 && b.ketLuan.length >= 2 && b.cau.length >= 3); assert.ok(b.cau.some(c => c.y), 'thiếu câu Đúng/Sai');
  b.cau.forEach((c, i) => { assert.ok(c.q.length > 8); if (c.y) { assert.equal(c.y.length, 4, 'câu ' + (i + 1)); const d = c.y.map(y => y[1]); assert.ok(d.every(x => typeof x === 'boolean') && new Set(d).size === 2, `câu ${i + 1} phải có cả đúng lẫn sai`); c.y.forEach(y => assert.ok(y[0] && y[2], `câu ${i + 1} thiếu giải thích`)); } else { assert.equal(c.a.length, 4); assert.equal(new Set(c.a).size, 4, `câu ${i + 1} trùng đáp án`); assert.ok(Number.isInteger(c.d) && c.d >= 0 && c.d < 4); assert.equal(c.v.length, 3); assert.match(c.v[2], new RegExp(`Chọn ${'ABCD'[c.d]}\\b`), `câu ${i + 1}: lời giải phải kết bằng "Chọn ${'ABCD'[c.d]}"`); } });
  const dung = new Set(); for (const k of b.ketLuan) { assert.ok(k.thay && k.biet); for (const [n, t] of k.cau || []) { assert.ok(n >= 1 && n <= b.cau.length && t, 'kết luận trỏ sai câu'); dung.add(n); } } assert.equal(dung.size, b.cau.length, 'có câu chưa được kết luận nhắc tới: ' + b.cau.map((_, i) => i + 1).filter(i => !dung.has(i)));
  const cot = new Set(b.bang.cot.map(c => c.k)); for (const d of b.doThi || []) assert.ok([d.x, d.y].every(k => cot.has(k) || new RegExp(`ghi\\(\\{[^}]*\\b${k}\\b`).test(doc(m.id))) || d.loc, `đồ thị ${d.ten}`);
  for (const [d, s] of chuoi({ ...b, dung: 0 })) { assert.equal((s.match(/«/g) || []).length, (s.match(/»/g) || []).length, d + ': ' + s); assert.ok(!/ {2}|undefined|\bNaN\b/.test(s), d + ': ' + s); }
});
