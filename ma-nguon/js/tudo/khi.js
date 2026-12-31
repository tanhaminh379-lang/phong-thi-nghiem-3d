// Khí trong hộp: các hạt cứng bay thẳng, va chạm đàn hồi với nhau và với thành hộp. Áp suất đo từ xung lực thật lên thành.
// Quy đổi: hộp dài 10 ô (tiết diện 4,4 × 3,6) ứng với 24 L, mỗi hạt ứng với 0,01 mol, khí nhẹ là helium (M = 4), khí nặng là argon (M = 40).
export const CAO = 4.4, SAU = 3.6, L_O = 24 / 10, A_T = .0544, V_MS = 195.6, R_ = 8.314; // L mỗi ô chiều dài; kT = A_T·T; 1 đơn vị tốc độ = 195,6 m/s
export const M_ = [1, 10], BK = [.085, .13], MP = 80, BKP = .42; // khối lượng và bán kính: khí nhẹ, khí nặng, hạt phấn hoa
const P_K = R_ * .01 / A_T * (CAO * SAU) / L_O; // đổi áp suất mô phỏng ra kPa
export class Khi {
  constructor() { this.n = [0, 0]; this.N = 0; this.p = new Float32Array(960); this.v = new Float32Array(960); this.k = new Uint8Array(320); this.w = 10; this.wd = 10; this.T = 300; this.giuT = true; this.vach = false; this.phan = null; this.J = 0; this.t = 0; this.lich = []; this.va = []; this.toc = 1.6; }
  ngau(T, m) { const s = Math.sqrt(A_T * T / m); return s * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
  them(k) { const i = this.N++, r = .02, a = this.vach && k === 1 ? .5 : 0, b = this.vach && k === 0 ? .5 : 1; this.k[i] = k; this.n[k]++; this.p[i * 3] = -5 + r + (this.w - 2 * r) * (a + (b - a) * (.03 + .94 * Math.random())); this.p[i * 3 + 1] = r + (CAO - 2 * r) * Math.random(); this.p[i * 3 + 2] = (SAU - 2 * r) * (Math.random() - .5); for (let j = 0; j < 3; j++) this.v[i * 3 + j] = this.ngau(this.T, M_[k]); }
  bot(k) { for (let i = this.N - 1; i >= 0; i--) if (this.k[i] === k) { const z = --this.N; this.n[k]--; this.k[i] = this.k[z]; for (let j = 0; j < 3; j++) { this.p[i * 3 + j] = this.p[z * 3 + j]; this.v[i * 3 + j] = this.v[z * 3 + j]; } return; } }
  dat(k, n) { while (this.n[k] < n && this.N < 320) this.them(k); while (this.n[k] > n) this.bot(k); }
  get W() { let s = 0; for (let i = 0; i < this.N; i++) { const j = i * 3; s += M_[this.k[i]] * (this.v[j] ** 2 + this.v[j + 1] ** 2 + this.v[j + 2] ** 2) / 2; } return s; }
  get Tdo() { return this.N ? this.W / 1.5 / this.N / A_T : 0; }
  get V() { return this.w * L_O; }
  get pTinh() { return this.N * .01 * R_ * this.Tdo / this.V; }
  get pDo() { let J = 0, h = 0; for (const [j, d] of this.lich) { J += j; h += d; } return h > .2 ? J / h * P_K : null; }
  nhietDo(T) { const k = Math.sqrt(T / (this.Tdo || T)); this.T = T; for (let i = 0; i < this.N * 3; i++) this.v[i] *= k; }
  phanHoa(v) { this.phan = v ? { x: -5 + this.w / 2, y: CAO / 2, z: 0, vx: 0, vy: 0, vz: 0 } : null; if (v) for (let i = 0; i < this.N; i++) { const j = i * 3, dx = this.p[j] - this.phan.x, dy = this.p[j + 1] - this.phan.y, dz = this.p[j + 2], d = Math.hypot(dx, dy, dz) || 1, r = BKP + BK[this.k[i]] + .02; if (d < r) { this.p[j] = this.phan.x + dx / d * r; this.p[j + 1] = this.phan.y + dy / d * r; this.p[j + 2] = dz / d * r; } } }
  buoc(dt) {
    const h = dt / 2; for (let s = 0; s < 2; s++) this.nho(h);
    this.t += dt; const S = 2 * (CAO * SAU + (CAO + SAU) * this.w), c = this.lich.at(-1); if (c && c[1] < .1) { c[0] += this.J / S; c[1] += dt; } else { this.lich.push([this.J / S, dt]); if (this.lich.length > 26) this.lich.shift(); } this.J = 0;
    if (this.giuT && this.N) { const k = Math.sqrt(1 + (this.T / (this.Tdo || this.T) - 1) * Math.min(1, dt * 4)); for (let i = 0; i < this.N * 3; i++) this.v[i] *= k; }
  }
  nho(h) {
    const { p, v, k, N } = this, u = Math.max(-this.toc, Math.min(this.toc, (this.wd - this.w) / h)), x1 = -5 + (this.w += u * h), g = -5 + this.w / 2; this.va.length = 0;
    // Tâm hạt chạm đúng mặt thành (r = 0) thì chỗ cho hạt bay mới bằng thể tích hộp; vỏ kính vẽ rộng hơn một bán kính.
    for (let i = 0; i < N; i++) { const j = i * 3, r = 0, m = M_[k[i]], x0 = p[j]; for (let c = 0; c < 3; c++) p[j + c] += v[j + c] * h;
      if (p[j] < -5 + r) { p[j] = 2 * (-5 + r) - p[j]; this.J += 2 * m * Math.abs(v[j]); v[j] = Math.abs(v[j]); }
      if (p[j] > x1 - r) { p[j] = Math.max(-5 + r, 2 * (x1 - r) - p[j]); if (v[j] > u) { this.J += 2 * m * Math.abs(v[j] - u); v[j] = 2 * u - v[j]; this.va.push(i); } }
      for (const [c, a, b] of [[1, 0, CAO], [2, -SAU / 2, SAU / 2]]) { if (p[j + c] < a + r) { p[j + c] = 2 * (a + r) - p[j + c]; this.J += 2 * m * Math.abs(v[j + c]); v[j + c] = Math.abs(v[j + c]); } else if (p[j + c] > b - r) { p[j + c] = 2 * (b - r) - p[j + c]; this.J += 2 * m * Math.abs(v[j + c]); v[j + c] = -Math.abs(v[j + c]); } }
      if (this.vach) { const d = x0 < g ? -1 : 1; if ((p[j] - g) * d < .1) { p[j] = g + d * .1; v[j] = d * Math.abs(v[j]); } } }
    // va chạm giữa các hạt, tìm hàng xóm bằng lưới ô 0,5
    const dau = this.dau ||= new Int16Array(22 * 10 * 9), sau = this.sau ||= new Int16Array(320), O = (x, y, z) => ((x + 5) * 2 | 0) + 22 * ((y * 2 | 0) + 10 * ((z + SAU / 2) * 2 | 0)); dau.fill(-1);
    for (let i = 0; i < N; i++) { const j = i * 3, cx = Math.min(21, Math.max(0, (p[j] + 5) * 2 | 0)), cy = Math.min(9, Math.max(0, p[j + 1] * 2 | 0)), cz = Math.min(8, Math.max(0, (p[j + 2] + SAU / 2) * 2 | 0));
      for (let a = Math.max(0, cx - 1); a <= Math.min(21, cx + 1); a++) for (let b = Math.max(0, cy - 1); b <= Math.min(9, cy + 1); b++) for (let c = Math.max(0, cz - 1); c <= Math.min(8, cz + 1); c++) for (let q = dau[a + 22 * (b + 10 * c)]; q >= 0; q = sau[q]) this.cham(i, q);
      const o = cx + 22 * (cy + 10 * cz); sau[i] = dau[o]; dau[o] = i; }
    const f = this.phan; if (f) { f.x += f.vx * h; f.y += f.vy * h; f.z += f.vz * h; const R = BKP; if (f.x < -5 + R) { f.x = -5 + R; f.vx = Math.abs(f.vx); } if (f.x > x1 - R) { f.x = x1 - R; f.vx = -Math.abs(f.vx); } if (f.y < R) { f.y = R; f.vy = Math.abs(f.vy); } if (f.y > CAO - R) { f.y = CAO - R; f.vy = -Math.abs(f.vy); } if (Math.abs(f.z) > SAU / 2 - R) { f.z = Math.sign(f.z) * (SAU / 2 - R); f.vz = -Math.sign(f.z) * Math.abs(f.vz); }
      for (let i = 0; i < N; i++) { const j = i * 3, dx = p[j] - f.x, dy = p[j + 1] - f.y, dz = p[j + 2] - f.z, r = R + BK[k[i]], d2 = dx * dx + dy * dy + dz * dz; if (d2 > r * r) continue; const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d, nz = dz / d, vn = (v[j] - f.vx) * nx + (v[j + 1] - f.vy) * ny + (v[j + 2] - f.vz) * nz; if (vn > 0) continue; const m = M_[k[i]], I = -2 * vn / (1 / m + 1 / MP); v[j] += I / m * nx; v[j + 1] += I / m * ny; v[j + 2] += I / m * nz; f.vx -= I / MP * nx; f.vy -= I / MP * ny; f.vz -= I / MP * nz; } }
  }
  cham(a, b) { const { p, v, k } = this, i = a * 3, j = b * 3, dx = p[i] - p[j], dy = p[i + 1] - p[j + 1], dz = p[i + 2] - p[j + 2], r = BK[k[a]] + BK[k[b]], d2 = dx * dx + dy * dy + dz * dz; if (d2 > r * r || d2 < 1e-9) return; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, vn = (v[i] - v[j]) * nx + (v[i + 1] - v[j + 1]) * ny + (v[i + 2] - v[j + 2]) * nz; if (vn > 0) return; const m1 = M_[k[a]], m2 = M_[k[b]], I = -2 * vn / (1 / m1 + 1 / m2); v[i] += I / m1 * nx; v[i + 1] += I / m1 * ny; v[i + 2] += I / m1 * nz; v[j] -= I / m2 * nx; v[j + 1] -= I / m2 * ny; v[j + 2] -= I / m2 * nz; }
  // tốc độ căn quân phương (m/s) và phân bố tốc độ của một loại khí
  vrms(kk) { let s = 0, n = 0; for (let i = 0; i < this.N; i++) if (this.k[i] === kk) { const j = i * 3; s += this.v[j] ** 2 + this.v[j + 1] ** 2 + this.v[j + 2] ** 2; n++; } return n ? Math.sqrt(s / n) * V_MS : 0; }
  dem(kk, o, D) { o.fill(0); for (let i = 0; i < this.N; i++) if (this.k[i] === kk) { const j = i * 3, b = Math.hypot(this.v[j], this.v[j + 1], this.v[j + 2]) * V_MS / D | 0; if (b < o.length) o[b]++; } return o; }
}
// Phân bố Maxwell: số hạt có tốc độ trong khoảng rộng D (m/s) quanh v
export const maxwell = (v, D, N, T, kk) => { const a = M_[kk] / A_T / T / 2, u = v / V_MS; return N * 4 * Math.PI * (a / Math.PI) ** 1.5 * u * u * Math.exp(-a * u * u) * D / V_MS; };
