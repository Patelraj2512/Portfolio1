// Tiny synthesized sound effects. No audio files: every sound is built
// from oscillators and noise with Web Audio. Off until the visitor opts in.

let ctx = null;
let master = null;
let on = false;
let noiseBuf = null;

function init() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.32;
  master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

export function setSound(value) {
  on = value;
  if (on) {
    init();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  try { localStorage.setItem('town-sound', on ? '1' : '0'); } catch (e) { /* private mode */ }
  return on;
}

export function soundWanted() {
  try { return localStorage.getItem('town-sound') === '1'; } catch (e) { return false; }
}

function tone(freq, { type = 'sine', at = 0, dur = 0.15, gain = 0.5, slide = 0, attack = 0.005 } = {}) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise({ at = 0, dur = 0.3, gain = 0.3, from = 400, to = 2400, q = 1.2 } = {}) {
  const t = ctx.currentTime + at;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t);
  s.stop(t + dur + 0.05);
}

const SOUNDS = {
  tick: () => tone(1400, { type: 'triangle', dur: 0.04, gain: 0.12 }),
  pop: () => {
    tone(420, { dur: 0.16, gain: 0.5, slide: 2.2 });
    tone(880, { type: 'triangle', at: 0.06, dur: 0.12, gain: 0.2 });
  },
  whoosh: () => noise({ dur: 0.55, gain: 0.25, from: 300, to: 3200, q: 0.8 }),
  back: () => noise({ dur: 0.4, gain: 0.2, from: 2600, to: 300, q: 0.8 }),
  boop: () => {
    tone(660, { type: 'square', dur: 0.09, gain: 0.12 });
    tone(990, { type: 'square', at: 0.1, dur: 0.12, gain: 0.12 });
    tone(1320, { type: 'sine', at: 0.2, dur: 0.18, gain: 0.18, slide: 1.3 });
  },
  pick: () => tone(700, { type: 'triangle', dur: 0.08, gain: 0.25, slide: 1.6 }),
  drop: () => tone(300, { type: 'sine', dur: 0.14, gain: 0.35, slide: 0.6 }),
  stamp: () => {
    tone(110, { dur: 0.25, gain: 0.7, slide: 0.5 });
    noise({ dur: 0.12, gain: 0.35, from: 900, to: 300, q: 0.6 });
  },
  chime: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'sine', at: i * 0.08, dur: 0.35, gain: 0.22 })),
  filter: () => tone(520, { type: 'triangle', dur: 0.07, gain: 0.2, slide: 1.25 }),
};

export function play(name) {
  if (!on || !ctx || !SOUNDS[name]) return;
  try { SOUNDS[name](); } catch (e) { /* ignore audio hiccups */ }
}
