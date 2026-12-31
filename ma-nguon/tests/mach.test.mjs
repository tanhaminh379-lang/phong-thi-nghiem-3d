import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
// lấy riêng bộ giải, không kéo theo phần 3D
const src = fs.readFileSync(new URL('../js/tudo/mach-dien.js', import.meta.url), 'utf8'), a = src.indexOf('export function giai'), giai = new Function(src.slice(a, src.indexOf('\n}\n', a) + 3).replace('export ', '') + 'return giai')();
const gan = (x, y, e = 1e-3) => assert.ok(Math.abs(x - y) < e, `${x} ≠ ${y}`);
test('định luật Ohm toàn mạch', () => { const { V, I } = giai(4, [{ a: 0, b: 1, loai: 'nguon', E: 6, r: 1 }, { a: 2, b: 3, loai: 'tro', R: 5 }, { a: 0, b: 2, loai: 'tro', R: 1e-3 }, { a: 1, b: 3, loai: 'tro', R: 1e-3 }]); gan(I[1], 1, 2e-3); gan(V[2] - V[3], 5, .01); });
test('song song: dòng chia đôi', () => { const { I } = giai(2, [{ a: 0, b: 1, loai: 'nguon', E: 6, r: .001 }, { a: 0, b: 1, loai: 'tro', R: 6 }, { a: 0, b: 1, loai: 'tro', R: 6 }]); gan(I[1], 1, 2e-3); gan(I[0], -2, 3e-3); });
test('LED chỉ dẫn một chiều', () => { const f = E => giai(3, [{ a: 0, b: 1, loai: 'nguon', E, r: .1 }, { a: 0, b: 2, loai: 'tro', R: 100 }, { a: 2, b: 1, loai: 'led', uf: 2, rd: 6 }]).I[1]; gan(f(6), 4 / 106.1, 1e-4); assert.ok(Math.abs(f(-6)) < 1e-5); });
test('tụ nạp đúng hằng số thời gian RC', () => { const ct = [{ a: 0, b: 1, loai: 'nguon', E: 10, r: .001 }, { a: 0, b: 2, loai: 'tro', R: 10 }, { a: 2, b: 1, loai: 'tu', C: .1 }]; for (let i = 0; i < 1000; i++) { const { V } = giai(3, ct, .001); ct[2].u = V[2] - V[1]; } gan(ct[2].u, 10 * (1 - Math.exp(-1)), .02); });
test('mạch hở không có dòng', () => { const { I } = giai(4, [{ a: 0, b: 1, loai: 'nguon', E: 6, r: 1 }, { a: 2, b: 3, loai: 'tro', R: 5 }]); assert.ok(I.every(i => Math.abs(i) < 1e-6)); });
