// Máy chủ tĩnh + trình duyệt cho kiểm thử; thư viện CDN lấy từ node_modules.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; export const root = path.resolve(import.meta.dirname, '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
export async function mo({ w = 412, h = 860, dpr = 1.5, dir = process.env.DIST ? path.join(root, 'dist') : root } = {}) {
  const sv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(e ? '' : b); }); }).listen(0);
  const url = `http://127.0.0.1:${sv.address().port}/`;
  const { chromium } = await import('playwright'), br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 900, isMobile: w < 900, acceptDownloads: true });
  if (process.env.DIST) await cx.route(u => u.protocol.startsWith('http') && u.hostname !== '127.0.0.1', r => { console.log('GỌI RA NGOÀI:', r.request().url()); r.abort(); }); // bản một tệp phải chạy không cần mạng
  else await cx.route('https://cdn.jsdelivr.net/npm/**', r => { const m = /npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)$/.exec(r.request().url()); r.fulfill({ path: path.join(root, 'node_modules', m[1], m[2]), contentType: 'text/javascript' }); });
  const p = await cx.newPage(), loi = []; p.on('pageerror', e => loi.push(e.message)); p.on('console', m => m.type() === 'error' && loi.push(m.text()));
  return { p, url, loi, dong: async () => { await br.close(); sv.close(); } };
}
