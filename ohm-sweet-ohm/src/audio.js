// Sonido generado con WebAudio: nada de archivos externos
let ctx = null, master, sfxGain, musicGain, musicIn;
let musicOn = true, sfxOn = true, musicTimer = null, nextNoteTime = 0, step = 0;
let musicVol = 0.5, sfxVol = 0.7; // 0..1, se guardan en el navegador
try { const p = JSON.parse(localStorage.getItem('oso_audio') || 'null'); if (p) ({ musicOn = true, sfxOn = true, musicVol = 0.5, sfxVol = 0.7 } = p); } catch (e) { /* sin preferencias */ }
const savePrefs = () => { try { localStorage.setItem('oso_audio', JSON.stringify({ musicOn, sfxOn, musicVol, sfxVol })); } catch (e) { /* modo privado */ } };
const MUSIC_MAX = 0.5;
let noiseBuf = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  sfxGain = ctx.createGain(); sfxGain.gain.value = sfxOn ? sfxVol : 0; sfxGain.connect(master);
  musicGain = ctx.createGain(); musicGain.gain.value = musicOn ? musicVol * MUSIC_MAX : 0; musicGain.connect(master);
  // eco suave para el piano (sensación de sala)
  musicIn = ctx.createGain(); musicIn.connect(musicGain);
  const dl = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
  dl.delayTime.value = 0.42; fb.gain.value = 0.32; wet.gain.value = 0.35; lp.type = 'lowpass'; lp.frequency.value = 1800;
  musicIn.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(musicGain);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  startMusic();
}

export function setSfx(on) { sfxOn = on; if (sfxGain) sfxGain.gain.value = on ? sfxVol : 0; savePrefs(); }
export function setMusic(on) { musicOn = on; if (musicGain) musicGain.gain.setTargetAtTime(on ? musicVol * MUSIC_MAX : 0, ctx.currentTime, 0.3); savePrefs(); }
export function setSfxVol(v) { sfxVol = v; if (sfxGain && sfxOn) sfxGain.gain.value = v; savePrefs(); }
export function setMusicVol(v) { musicVol = v; if (musicGain && musicOn) musicGain.gain.setTargetAtTime(v * MUSIC_MAX, ctx.currentTime, 0.1); savePrefs(); }
export function getSfx() { return sfxOn; }
export function getMusic() { return musicOn; }
export function getVols() { return { music: musicVol, sfx: sfxVol }; }

function osc(type, f0, f1, t0, dur, vol, dest = sfxGain) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, vol, hp = 1000, lp = 12000) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp;
  const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(h); h.connect(l); l.connect(g); g.connect(sfxGain);
  s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
}

export function sfx(name) {
  if (!ctx || !sfxOn) return;
  const t = ctx.currentTime;
  switch (name) {
    case 'clac': // palanca de PIA que salta
      noise(t, 0.05, 0.9, 1500); osc('square', 180, 50, t, 0.12, 0.5); noise(t + 0.06, 0.03, 0.4, 3000); break;
    case 'lever': noise(t, 0.035, 0.5, 2500); osc('square', 400, 200, t, 0.05, 0.15); break;
    case 'switch': noise(t, 0.02, 0.35, 4000); break;
    case 'spark':
      for (let i = 0; i < 9; i++) { const tt = t + Math.random() * 0.35; noise(tt, 0.04 + Math.random() * 0.05, 0.8, 2000); }
      osc('sawtooth', 2200, 300, t, 0.25, 0.15); break;
    case 'hum': osc('sawtooth', 100, 100, t, 0.9, 0.12); osc('square', 50, 50, t, 0.9, 0.05); break;
    case 'down': osc('sawtooth', 420, 35, t, 0.9, 0.25); noise(t, 0.3, 0.2, 200, 1500); break;
    case 'up': osc('triangle', 120, 520, t, 0.5, 0.2); break;
    case 'ok': [523, 659, 784, 1046].forEach((f, i) => osc('square', f, f, t + i * 0.07, 0.12, 0.13)); break;
    case 'bad': osc('square', 220, 200, t, 0.16, 0.16); osc('square', 165, 150, t + 0.15, 0.25, 0.16); break;
    case 'blip': osc('square', 880, 880, t, 0.05, 0.08); break;
    case 'msg': osc('sine', 1046, 1046, t, 0.1, 0.25); osc('sine', 1318, 1318, t + 0.12, 0.14, 0.25); break;
    case 'pick': osc('triangle', 300, 600, t, 0.1, 0.2); break;
    case 'place': osc('triangle', 600, 300, t, 0.1, 0.2); noise(t, 0.04, 0.3, 800); break;
    case 'star': osc('square', 1318, 1318, t, 0.08, 0.12); osc('square', 1760, 1760, t + 0.08, 0.15, 0.12); break;
    case 'win': [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => osc('square', f, f, t + i * 0.1, 0.16, 0.12)); break;
    case 'step': noise(t, 0.04, 0.08, 200, 900); break;
    case 'stepTile': noise(t, 0.03, 0.09, 900, 4000); osc('sine', 180, 120, t, 0.03, 0.03); break;
    case 'intro': [523, 659, 784, 1046].forEach((f, i) => osc('triangle', f, f, t + i * 0.09, 0.5, 0.12)); osc('square', 131, 131, t, 0.6, 0.1); noise(t, 0.25, 0.15, 3000); break;
    case 'send': noise(t, 0.03, 0.25, 3000); osc('sine', 1400, 900, t, 0.08, 0.1); break;
    case 'whoosh': noise(t, 0.35, 0.3, 400, 3000); break;
    case 'thunder': noise(t, 1.8, 0.55, 40, 380); break;
    case 'alarm': for (let i = 0; i < 3; i++) osc('square', 880, 660, t + i * 0.25, 0.2, 0.12); break;
  }
}

// Música chiptune sencilla (La menor), programada por adelantado
// ---------- Música tranquila: piano generativo con colchón de cuerdas suave ----------
// Acordes lentos (Do maj7 · La m7 · Fa maj7 · Sol 6/9…), notas de piano sueltas y silencios largos.
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 55, 57], [48, 52, 55, 62], [43, 47, 50, 55]];
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79]; // pentatónica de Do: nunca desafina
const BEAT = 0.72, BARS = 8; // segundos por pulso · pulsos por acorde
function piano(f, t, vel) {
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o1.type = 'triangle'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 2.001;
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(2600, t); lp.frequency.exponentialRampToValueAtTime(700, t + 2.5);
  const g2 = ctx.createGain(); g2.gain.value = 0.25;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.012); g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(musicIn);
  o1.start(t); o2.start(t); o1.stop(t + 3.7); o2.stop(t + 3.7);
}
function pad(notes, t, dur) {
  for (const m of notes) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = 'sine'; o.frequency.value = mtof(m); o.detune.value = (Math.random() - 0.5) * 8;
    lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 2.2); g.gain.setValueAtTime(0.05, t + dur - 1.5); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.5);
    o.connect(lp); lp.connect(g); g.connect(musicIn); o.start(t); o.stop(t + dur + 1.6);
  }
}
function startMusic() {
  if (musicTimer) return;
  nextNoteTime = ctx.currentTime + 0.5; step = 0;
  let chordIx = 0, phrase = 0, rest = false;
  musicTimer = setInterval(() => {
    if (!ctx) return;
    while (nextNoteTime < ctx.currentTime + 0.4) {
      const beat = step % BARS;
      if (beat === 0) {
        if (chordIx % 8 === 0) { phrase++; rest = phrase % 3 === 0; } // cada tres frases, un respiro casi en silencio
        if (!rest || chordIx % 2 === 0) pad(CHORDS[chordIx % CHORDS.length], nextNoteTime, BEAT * BARS);
        if (!rest) piano(mtof(CHORDS[chordIx % CHORDS.length][0] - 12), nextNoteTime, 0.16);
        chordIx++;
      }
      if (!rest && Math.random() < (beat === 0 ? 0.8 : 0.32)) {
        const n = SCALE[Math.floor(Math.random() * SCALE.length)];
        piano(mtof(n), nextNoteTime + (Math.random() < 0.3 ? BEAT / 2 : 0), 0.09 + Math.random() * 0.08);
        if (Math.random() < 0.15) piano(mtof(n - 12), nextNoteTime, 0.07);
      }
      nextNoteTime += BEAT; step++;
    }
  }, 100);
}
