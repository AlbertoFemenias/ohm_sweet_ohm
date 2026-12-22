// Todo el sonido se sintetiza: no hay archivos.
let A = null, master, music, fx, humO, humG, noise; export const S = { on: true, music: true };
const now = () => A.currentTime;
export function start() {
  if (A) { A.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); master = A.createGain(); master.gain.value = S.on ? 0.8 : 0; const cmp = A.createDynamicsCompressor(); master.connect(cmp).connect(A.destination); fx = A.createGain(); fx.connect(master); music = A.createGain(); music.gain.value = S.music ? 0.3 : 0; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; music.connect(lp).connect(master);
  noise = A.createBuffer(1, A.sampleRate, A.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  humO = A.createOscillator(); humO.type = 'triangle'; humO.frequency.value = 100; humG = A.createGain(); humG.gain.value = 0; humO.connect(humG).connect(fx); humO.start(); loop();
}
export function setOn(v) { S.on = v; if (A) master.gain.setTargetAtTime(v ? 0.8 : 0, now(), 0.05); }
export function setMusic(v) { S.music = v; if (A) music.gain.setTargetAtTime(v ? 0.3 : 0, now(), 0.3); }
function tone(f, t = 0, d = 0.2, g = 0.2, type = 'sine', out = fx, atk = 0.005) { if (!A) return; const o = A.createOscillator(), v = A.createGain(); o.type = type; o.frequency.value = f; const T = now() + t; v.gain.setValueAtTime(0, T); v.gain.linearRampToValueAtTime(g, T + atk); v.gain.exponentialRampToValueAtTime(0.0001, T + d); o.connect(v).connect(out); o.start(T); o.stop(T + d + 0.05); return o; }
function hiss(t, d, g, f, q = 1, type = 'bandpass') { if (!A) return; const s = A.createBufferSource(), v = A.createGain(), b = A.createBiquadFilter(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; const T = now() + t; v.gain.setValueAtTime(g, T); v.gain.exponentialRampToValueAtTime(0.0001, T + d); s.connect(b).connect(v).connect(fx); s.start(T, Math.random()); s.stop(T + d + 0.05); }
export const play = {
  click() { hiss(0, 0.03, 0.3, 2600, 2); tone(420, 0, 0.04, 0.08, 'square'); }, ui() { tone(660, 0, 0.07, 0.06, 'triangle'); },
  plug() { hiss(0, 0.05, 0.35, 1400, 2); tone(190, 0, 0.09, 0.2, 'triangle'); }, cut() { hiss(0, 0.05, 0.4, 4200, 1.5); hiss(0.05, 0.04, 0.25, 3000, 2); },
  trip() { hiss(0, 0.09, 0.9, 900, 0.8); tone(95, 0, 0.18, 0.5, 'square'); hiss(0.03, 0.05, 0.4, 3200, 1); }, spark() { for (let i = 0; i < 7; i++) hiss(i * 0.03 * Math.random() * 2, 0.06, 0.7, 3000 + Math.random() * 4000, 0.7); tone(60, 0, 0.3, 0.5, 'sawtooth'); },
  blow() { hiss(0, 0.18, 0.6, 5200, 0.9); tone(1300, 0, 0.12, 0.12, 'triangle'); }, no() { tone(170, 0, 0.14, 0.16, 'sawtooth'); tone(140, 0.1, 0.18, 0.16, 'sawtooth'); },
  ok() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.35, 0.13, 'triangle')); }, win() { [392, 523, 659, 784, 1047].forEach((f, i) => { tone(f, i * 0.11, 0.8, 0.13, 'triangle'); tone(f / 2, i * 0.11, 0.8, 0.07); }); }, beep() { tone(2200, 0, 0.1, 0.06, 'square'); }, msg() { tone(880, 0, 0.09, 0.1); tone(1175, 0.09, 0.14, 0.1); }, page() { hiss(0, 0.16, 0.14, 2400, 0.5); }, talk(p = 1) { tone(230 * p + Math.random() * 40, 0, 0.045, 0.035, 'triangle'); },
  step() { hiss(0, 0.05, 0.05, 500 + Math.random() * 300, 1); }, water() { hiss(0, 2.6, 0.22, 3800, 0.6); hiss(0, 0.05, 0.4, 1800, 2); },
  street() { hiss(0, 0.5, 0.35, 220, 0.6, 'lowpass'); [110, 165, 220, 330].forEach((f, i) => tone(f, i * 0.12, 1.4, 0.09, 'sawtooth')); }, off() { const o = tone(180, 0, 1.1, 0.3, 'sawtooth'); o?.frequency.exponentialRampToValueAtTime(28, now() + 1); },
};
/** Zumbido de red: f en hercios, k entre 0 y 1. */
export function hum(f, k) { if (!A) return; humO.frequency.setTargetAtTime(Math.max(20, f), now(), 0.08); humG.gain.setTargetAtTime(k * 0.09, now(), 0.1); }
// Música de fondo: acordes lentos de piano eléctrico, con notas elegidas al vuelo.
const CH = [[146.8, 220, 277.2, 329.6], [123.5, 185, 233.1, 293.7], [98, 146.8, 246.9, 293.7], [110, 164.8, 246.9, 277.2]]; let bar = 0;
function loop() { const c = CH[bar++ % CH.length]; c.forEach((f, i) => tone(f, 0.05 * i, 5.5, 0.12, 'sine', music, 0.4)); for (let i = 0; i < 6; i++) if (Math.random() < 0.5) tone(c[1 + Math.floor(Math.random() * 3)] * 2, 0.4 + i * 0.8, 1.8, 0.07, 'triangle', music, 0.01); setTimeout(loop, 5200); }
