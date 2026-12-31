// node tests/chup.mjs <id> <tệp ảnh> [mã js chạy trong trang] [rộng] [cao]
import { mo } from './may-chu.mjs';
const [id, out, js = '', w = 412, h = 860] = process.argv.slice(2);
const t = await mo({ w: +w, h: +h, dpr: +w > 900 ? 1 : 1.5 });
await t.p.goto(t.url + '?tay#' + id); await t.p.waitForFunction(() => window.__lab?.lab?.api?.dk || window.__lab?.lab?.xuong || !location.hash, null, { timeout: 60000 }).catch(() => t.loi.push('không thấy lab'));
const r = await t.p.evaluate(async js => { const L = window.__lab; await document.fonts.ready; await L?.run(.2); const bam = async (t, s = 0) => { const b = [...document.querySelectorAll('button,label')].find(b => b.textContent.trim().startsWith(t) && !b.disabled); if (!b) throw new Error('không thấy nút ' + t); b.click(); await new Promise(r => setTimeout(r, 30)); if (s) await L.run(s); }; const F = Object.getPrototypeOf(async () => {}).constructor; const o = await new F('L', 'lab', 'bam', js)(L, L?.lab, bam); await new Promise(r => setTimeout(r, 60)); L?.render(); return o; }, js).catch(e => 'LỖI ' + e.message);
await t.p.screenshot({ path: out, type: 'jpeg', quality: 82 });
if (r !== undefined) console.log(JSON.stringify(r)); if (t.loi.length) console.log('LỖI TRANG:', t.loi.slice(0, 6).join('\n')); await t.dong();
