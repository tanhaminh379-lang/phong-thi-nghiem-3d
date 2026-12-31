// Âm thanh tổng hợp tại chỗ, không cần tệp ngoài.
import { store } from './store.js';
let A, out, noise;
function ctx() {
  if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; A = new C(); out = A.createGain(); out.connect(A.destination); const b = A.createBuffer(1, A.sampleRate, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b; }
  if (A.state === 'suspended') A.resume().catch(() => {});
  out.gain.value = store.am ? 1 : 0; return A;
}
addEventListener('pointerdown', () => A && ctx(), true);
const env = (g, t, a, v, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
export const snd = {
  mute(m) { store.am = !m; if (A) out.gain.value = m ? 0 : 1; },
  note(f = 880, d = .12, v = .08, type = 'sine') { const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; env(g, c.currentTime, .005, v, d); o.connect(g).connect(out); o.start(); o.stop(c.currentTime + d + .05); },
  hit(f = 1800, v = .16, d = .05, q = 2) { const c = ctx(); if (!c) return; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; env(g, c.currentTime, .001, v, d); s.connect(b).connect(g).connect(out); s.start(0, Math.random() * .8); s.stop(c.currentTime + d + .05); },
  click() { this.hit(2600, .12, .03); }, glass() { this.note(2300 + Math.random() * 500, .22, .035); this.note(3900, .1, .02); }, tick() { this.hit(3200, .3, .012, 1); }, nac() { if (A?.state === 'running') this.hit(1500, .1, .018, 3); },
  boom() { this.hit(180, .5, .5, .7); this.hit(900, .25, .25, .6); },
  // âm kéo dài: trả về { set(tần số, độ to), stop() }
  tone(type = 'sine') { const c = ctx(); if (!c) return { set() {}, stop() {} }; const o = c.createOscillator(), g = c.createGain(); o.type = type; g.gain.value = 0; o.connect(g).connect(out); o.start(); return { set(f, v) { o.frequency.setTargetAtTime(f, c.currentTime, .02); g.gain.setTargetAtTime(v, c.currentTime, .04); }, stop() { g.gain.setTargetAtTime(0, c.currentTime, .03); o.stop(c.currentTime + .2); } }; },
  fizz(f = 5200) { const c = ctx(); if (!c) return { set() {}, stop() {} }; const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; b.type = 'highpass'; b.frequency.value = f; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { set(v) { g.gain.setTargetAtTime(v * .05, c.currentTime, .08); }, stop() { g.gain.setTargetAtTime(0, c.currentTime, .05); s.stop(c.currentTime + .3); } }; },
};
