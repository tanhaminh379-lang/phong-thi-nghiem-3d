// Lưu trên máy học sinh; trình duyệt chặn lưu thì vẫn dùng bình thường trong phiên.
const KEY = 'ptn3d';
let d = {};
try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
export const store = { ten: '', lop: '', am: true, bai: {}, thay: {}, ...d };
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} }
export const bai = id => store.bai[id] ||= { rows: [], ans: {}, xong: 0, nx: '' };
