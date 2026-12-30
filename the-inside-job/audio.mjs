// Synthesizes the whole soundtrack (music, effects, wind) to a stereo float WAV.
// Deterministic: the same timeline always gives the same file.
import fs from 'node:fs';
import { DURATION, SFX, TAPE_STOP } from './timeline.mjs';

const SR = 48000;
const N = SR * DURATION;
const TAU = Math.PI * 2;
const CEILING = 10 ** (-2 / 20); // leaves room for inter-sample peaks and AAC overshoot
const DRIVE = 1.55;                // set so the finished mix sits near -14 LUFS

let seed = 1;
const rnd = () => { // mulberry32
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const noise = () => rnd() * 2 - 1;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

const bus = () => ({ L: new Float32Array(N), R: new Float32Array(N) });
const music = bus(), low = bus(), fx = bus(), amb = bus(), send = bus();

// Every voice goes through here: equal-power pan, fades at both ends so nothing clicks, optional reverb send.
function voice(out, at, seconds, gain, fn, { pan = 0, wet = 0, fade = 0.006, attack = 0.001 } = {}) {
  const start = Math.round(at * SR), len = Math.round(seconds * SR);
  for (let i = 0; i < len; i++) {
    const t = i / SR, v = fn(t, i / len) * gain * Math.min(1, t / attack, (len - i) / (fade * SR));
    const j = start + i;
    if (j < 0 || j >= N) continue;
    const p = typeof pan === 'function' ? pan(i / len) : pan;
    const l = v * Math.cos((p + 1) * Math.PI / 4), r = v * Math.sin((p + 1) * Math.PI / 4);
    out.L[j] += l; out.R[j] += r;
    if (wet) { send.L[j] += l * wet; send.R[j] += r * wet; }
  }
}

// State-variable filter; returns a function (input, cutoffHz) => {lp, bp, hp}
function svf(q = 0.8) {
  let a = 0, b = 0; const o = { lp: 0, bp: 0, hp: 0 };
  return (x, hz) => {
    const g = Math.tan(Math.PI * Math.min(hz, SR * 0.45) / SR), k = 1 / q, d = 1 / (1 + g * (g + k));
    const v1 = d * (a + g * (x - b)), v2 = b + g * v1;
    a = 2 * v1 - a; b = 2 * v2 - b;
    o.lp = v2; o.bp = v1 * k; o.hp = x - k * v1 - v2;
    return o;
  };
}

// ---------- instruments ----------
const kicks = []; // times and strengths, used to duck the bass and music
// A big hit from SFX plays alone in the low end; a second sine at the same pitch would partly cancel it.
const bigHits = SFX.filter((e) => e.sfx === 'basshit' || e.sfx === 'thud').map((e) => e.at);
const taken = (at) => bigHits.some((h) => Math.abs(h - at) < 0.02);
function kick(at, g = 1) {
  if (taken(at)) return;
  kicks.push([at, g]);
  let ph = 0;
  voice(low, at, 0.34, 0.8 * g, (t) => {
    ph += TAU * (47 + 150 * Math.exp(-t * 34)) / SR; // integrate the sweep so pitch only ever falls
    return Math.tanh(1.5 * Math.sin(ph)) * Math.exp(-t * 9);
  }, { fade: 0.05 });
  const f = svf();
  voice(low, at, 0.02, 0.35 * g, (t) => f(noise(), 3500).lp * Math.exp(-t * 260));
}
function bass(at, seconds, note, g = 1, slideFrom = note) {
  if (taken(at)) return;
  let ph = 0;
  voice(low, at, seconds, 0.4 * g, (t) => {
    const hz = lerp(midi(slideFrom), midi(note), smooth(t / 0.07));
    ph += TAU * hz / SR;
    // Saturation adds harmonics, so the line still reads on phone speakers that cannot play 49 Hz.
    const s = Math.tanh(2.6 * Math.sin(ph) + 0.9 * Math.sin(2 * ph) + 0.7 * Math.sin(3 * ph + 0.6) + 0.5 * Math.sin(5 * ph));
    return s * Math.exp(-t * 1.5);
  }, { attack: 0.006, fade: 0.06 });
}
function snare(at, g = 1) {
  const f = svf(0.9); let ph = 0;
  voice(music, at, 0.2, 0.4 * g, (t) => {
    ph += TAU * (178 + 90 * Math.exp(-t * 60)) / SR;
    return Math.sin(ph) * Math.exp(-t * 26) * 0.55 + f(noise(), 2100).bp * Math.exp(-t * 19) * 1.5;
  }, { wet: 0.22 });
}
function hat(at, g = 1, pan = 0.15, open = false) {
  const f = svf(0.7);
  voice(music, at, open ? 0.16 : 0.05, 0.15 * g, (t) => f(noise(), 8200).hp * Math.exp(-t * (open ? 20 : 75)), { pan });
}
function pizz(at, note, g = 1, pan = -0.15) { // plucked string (Karplus-Strong), damped short like pizzicato
  const size = SR / midi(note), n = Math.floor(size), line = new Float32Array(n);
  const f = svf(); for (let i = 0; i < n; i++) line[i] = f(noise(), 3200).lp;
  let i = 0, prev = 0;
  voice(music, at, 0.5, 0.95 * g, (t) => {
    const v = line[i], next = line[(i + 1) % n];
    line[i] = (v * 0.5 + next * 0.5) * 0.988; i = (i + 1) % n;
    prev += 0.6 * (v - prev);
    return prev * Math.exp(-t * 7);
  }, { pan, wet: 0.3 });
}
function musicBox(at, note, g = 1, pan = 0.2) {
  const hz = midi(note);
  voice(music, at, 1.6, 0.17 * g, (t) =>
    Math.sin(TAU * hz * t) * Math.exp(-t * 3.4) + 0.32 * Math.sin(TAU * hz * 3.01 * t) * Math.exp(-t * 7)
    + 0.12 * Math.sin(TAU * hz * 6.2 * t) * Math.exp(-t * 18), { pan, wet: 0.5, fade: 0.2 });
}
function pad(at, seconds, notes, g = 1) {
  for (const side of [-1, 1]) {
    const f = svf(0.6), ph = notes.map(() => rnd());
    voice(music, at, seconds, 0.055 * g, (t) => {
      let s = 0;
      notes.forEach((n, i) => { ph[i] = (ph[i] + midi(n) * (1 + side * 0.0022) / SR) % 1; s += 2 * ph[i] - 1; });
      return f(s, 900 + 500 * Math.sin(t * 1.3)).lp;
    }, { pan: side * 0.65, wet: 0.5, attack: 0.35, fade: 0.5 });
  }
}

// ---------- score: 120 BPM, G minor (reward scene moves to the relative major, B flat) ----------
const LINES = { // eighth notes, null = rest
  a: [55, null, 58, 62, null, 63, 62, null],
  b: [54, null, 57, 60, null, 58, 57, null],
  c: [55, null, 58, 62, null, 67, 65, null],
  d: [63, null, 62, 60, 58, 57, 54, null],
  run: [67, 62, 58, 62, 66, 62, 57, 62],
};
const ROOTS = { a: 31, b: 30, c: 31, d: 27, run: 31 };
function groove(t0, beats, order, { tune = 1, drums = 1, hats = 1 } = {}) {
  for (let e = 0; e < beats * 2; e++) { // e counts eighth notes
    const at = t0 + e * 0.25, step = e % 8, name = order[Math.floor(e / 8) % order.length], root = ROOTS[name];
    if (drums && (step === 0 || step === 3 || step === 5)) kick(at, (step === 0 ? 1 : 0.7) * drums);
    if (drums && step === 4) snare(at, drums);
    if (hats) hat(at, (e % 2 ? 1 : 0.6) * hats, 0.18, step === 7);
    if (hats && step === 6) { hat(at + 1 / 12, 0.6 * hats); hat(at + 2 / 12, 0.7 * hats); } // trap triplet roll
    if (step === 0) bass(at, 0.72, root, 1, root + 12);
    if (step === 3) bass(at, 0.48, root, 0.8);
    if (step === 5) bass(at, 0.62, root + (name === 'd' ? -1 : 7), 0.7);
    const n = LINES[name][step];
    if (tune && n) { pizz(at, n, tune, -0.2); pizz(at, n + 12, tune * 0.4, 0.3); }
  }
}

for (let i = 0; i < 4; i++) { // clock tick before the drop
  const f = svf(9), hz = i % 2 ? 1500 : 1900;
  voice(music, i * 0.25, 0.06, 0.5 + i * 0.12, (t) => f(noise() * Math.exp(-t * 300), hz).bp * 5 * Math.exp(-t * 60), { wet: 0.35, pan: i % 2 ? 0.2 : -0.2 });
}
bass(1.0, 0.98, 31, 1, 43); kick(1.0, 1.15); snare(1.0, 0.8);    // 1.0 beat drop
kick(1.5, 0.6); hat(1.25); hat(1.5, 0.6); hat(1.75);
groove(2.0, 8, ['a', 'b']);                                     // heist
for (const [t, n] of [[6, 43], [6.75, 46], [7.5, 42]]) { pizz(t, n, 1); pizz(t, n + 12, 0.5, 0.3); } // sleeping cat
kick(6.0, 0.8); bass(6.0, 1.4, 31, 0.8, 43);
for (let i = 0; i < 6; i++) hat(7.5 + i * 0.25, 0.3 + i * 0.1);
for (let e = 0; e < 11; e++) {                                  // chase: straight drive, sixteenth hats
  const at = 9 + e * 0.25;
  if (e % 2 === 0) kick(at, 0.95);
  if (e % 4 === 2) snare(at, 0.9);
  hat(at, 0.9); hat(at + 0.125, 0.7, -0.2);
  bass(at, 0.22, e < 8 ? 31 : 30, 0.85);
  pizz(at, LINES.run[e % 8], 1, -0.25); pizz(at + 0.125, LINES.run[(e + 3) % 8], 0.6, 0.3);
}
bass(12.0, 0.95, 31, 1.1, 43);                                  // tackle, then the groove returns
groove(13.0, 8, ['c', 'd']);
pad(17.0, 2.3, [58, 62, 65, 69]); pad(19.0, 1.9, [55, 58, 63, 67]); pad(20.6, 1.9, [53, 57, 60, 63]);
[[17.75, 77], [18, 74], [18.25, 70], [18.5, 74], [19, 75], [19.25, 79], [19.5, 75], [19.75, 70], [20, 74]]
  .forEach(([t, n], i) => musicBox(t, n, 1, i % 2 ? 0.35 : -0.1));
for (const [t, n] of [[20.5, 57], [21.0, 54], [21.5, 50], [21.75, 51]]) pizz(t, n, 1.1); // sly side-eye
groove(22.5, 8, ['a', 'b']);                                    // the twist
kick(26.5, 0.8); snare(26.625, 0.5); snare(26.75, 0.7); snare(26.875, 0.9);
groove(27.0, 9, ['c', 'd'], { drums: 0.9 });

// ---------- effects ----------
const FX = {
  whoosh(at, g, { seconds = 0.5 }) {
    const f = svf(1.6), dir = rnd() < 0.5 ? -1 : 1;
    voice(fx, at, seconds, 0.75 * g, (t, p) => {
      const e = Math.sin(Math.PI * p ** 0.8);
      return f(noise(), 350 + 2600 * Math.sin(Math.PI * p * 0.85) ** 2).bp * e * e;
    }, { pan: (p) => dir * (1.4 * p - 0.7), wet: 0.15 });
  },
  crash(at, g) {
    const hp = svf(), lp = svf(); let ph = 0;
    voice(fx, at, 0.25, 0.65 * g, (t) => { ph += TAU * (60 + 90 * Math.exp(-t * 30)) / SR; return Math.sin(ph) * Math.exp(-t * 14) + lp(noise(), 700).lp * Math.exp(-t * 20); });
    voice(fx, at, 0.6, 0.5 * g, (t) => hp(noise(), 3000).hp * (Math.exp(-t * 22) + 0.25 * Math.exp(-t * 7)), { wet: 0.25 });
    for (let i = 0; i < 46; i++) { // falling shards
      const hz = 2200 + rnd() ** 1.5 * 6500, d = 14 + rnd() * 30;
      voice(fx, at + rnd() ** 2 * 0.75, 0.2, 0.11 * g * (0.4 + rnd()), (t) => (Math.sin(TAU * hz * t) + 0.5 * Math.sin(TAU * hz * 1.51 * t)) * Math.exp(-t * d), { pan: noise() * 0.8, wet: 0.3 });
    }
    for (const [d, k] of [[0.16, 1], [0.31, 0.6], [0.4, 0.35]]) // tray hits the floor and rattles
      voice(fx, at + d, 0.5, 0.1 * g * k, (t) => [523, 1271, 2214, 3483].reduce((s, h, i) => s + Math.sin(TAU * h * (1 + d * 0.02) * t) * Math.exp(-t * (8 + i * 4)), 0), { pan: 0.3, wet: 0.3 });
  },
  squeak(at, g, { hz = 1200 }) {
    [[0, 0.13, 1], [0.15, 0.24, 1.18]].forEach(([d, len, up]) => { // two frightened syllables
      let ph = 0;
      voice(fx, at + d, len, 0.26 * g, (t, p) => {
        ph += TAU * hz * up * (1 + 0.38 * Math.sin(Math.PI * p ** 0.7) + 0.035 * Math.sin(TAU * 31 * t)) / SR;
        return (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph)) * Math.sin(Math.PI * p) ** 0.7;
      }, { pan: 0.12, wet: 0.2, attack: 0.008 });
    });
  },
  snore(at, g, { seconds = 0.9 }) {
    const f = svf(2.2);
    voice(fx, at, seconds, 0.75 * g, (t, p) => f(noise(), 230 + 160 * p).bp * (0.55 + 0.45 * Math.sin(TAU * 27 * t)) * Math.sin(Math.PI * p) ** 1.5, { wet: 0.15 });
  },
  tag(at, g) {
    for (const [d, k] of [[0, 1], [0.08, 0.6], [0.17, 0.8], [0.27, 0.35]])
      voice(fx, at + d, 0.5, 0.075 * g * k, (t) => [2093, 3322, 4710, 6271].reduce((s, h, i) => s + Math.sin(TAU * h * (1 + d * 0.05) * t) * Math.exp(-t * (9 + i * 5)) / (1 + i * 0.4), 0), { pan: -0.1, wet: 0.35, fade: 0.05 });
  },
  swell(at, g, { seconds = 1.5 }) {
    const f = svf(1.1); let a = 0, b = 0;
    voice(low, at, seconds, 0.42 * g, (t, p) => {
      a = (a + midi(31) / SR) % 1; b = (b + midi(38) * 1.003 / SR) % 1;
      return f((2 * a - 1) + 0.6 * (2 * b - 1), 90 + 900 * p ** 2).lp * p ** 1.4;
    }, { fade: 0.03 });
  },
  footsteps(at, g, { seconds = 2.75 }) {
    for (let t0 = 0, i = 0; t0 < seconds - 0.05; t0 += 0.125, i++) {
      const f = svf(1.1), c = 1300 + rnd() * 900, k = (i % 4 === 0 ? 1 : 0.72) * lerp(0.75, 1.1, t0 / seconds);
      let grain = 1;
      voice(fx, at + t0, 0.095, 0.62 * g * k, (t) => { // crunch = noise broken into grains
        if (rnd() < 0.012) grain = 0.25 + rnd() * 1.1;
        return f(noise(), c).bp * grain * Math.exp(-t * 34);
      }, { pan: i % 2 ? 0.3 : -0.3, attack: 0.004 });
    }
  },
  thud(at, g) {
    kicks.push([at, 1.6]);
    let ph = 0; const f = svf();
    voice(low, at, 1.0, 1.15 * g, (t) => { ph += TAU * (36 + 120 * Math.exp(-t * 18)) / SR; return Math.tanh(1.9 * Math.sin(ph)) * Math.exp(-t * 4.2); }, { fade: 0.2 });
    voice(fx, at, 0.16, 0.7 * g, (t) => f(noise(), 1100).lp * Math.exp(-t * 26));
  },
  snowburst(at, g) {
    for (const side of [-1, 1]) {
      const f = svf(0.7);
      voice(fx, at, 1.3, 0.85 * g, (t) => f(noise(), 350 + 6500 * Math.exp(-t * 4.5)).lp * Math.exp(-t * 3.6), { pan: side * 0.7, wet: 0.2, fade: 0.2 });
    }
  },
  chime(at, g) {
    [70, 74, 77, 81, 86].forEach((n, i) => { musicBox(at + i * 0.1, n, 1.25 * g, -0.4 + i * 0.2); musicBox(at + i * 0.1, n + 12, 0.45 * g, 0.4 - i * 0.2); });
  },
  riser(at, g, { seconds = 1.1 }) {
    const f = svf(1.4);
    voice(fx, at, seconds, 0.42 * g, (t, p) => f(noise(), 300 + 6000 * p ** 2).bp * p ** 2.4, { fade: 0.012, wet: 0.1 });
  },
  basshit(at, g) {
    kicks.push([at, 1.3]); let ph = 0;
    voice(low, at, 1.6, 0.95 * g, (t) => { ph += TAU * lerp(98, 49, smooth(t / 0.09)) / SR; return Math.tanh(3 * Math.sin(ph) + 0.8 * Math.sin(3 * ph)) * Math.exp(-t * 2.4); }, { attack: 0.004, fade: 0.3 });
    const f = svf(0.7);
    voice(fx, at, 1.4, 0.16 * g, (t) => f(noise(), 5200).hp * Math.exp(-t * 4), { wet: 0.4, fade: 0.3 }); // soft cymbal bloom
  },
};
for (const e of SFX) {
  if (!FX[e.sfx]) throw new Error(`timeline.mjs: unknown sfx "${e.sfx}". Choose from: ${Object.keys(FX).join(', ')}`);
  FX[e.sfx](e.at, e.gain ?? 1, e);
}

// ---------- winter wind ----------
// All slow movement repeats a whole number of times in 32 s, so the loop point is inaudible.
const cyc = (t, n, p = 0) => Math.sin(TAU * (n * t / DURATION + p));
const WIND = [[0, 1], [0.9, 1], [1.6, 0.4], [5.8, 0.4], [6.3, 0.6], [8.8, 0.45], [12.4, 0.55], [16.8, 0.45], [17.4, 0.32], [22.3, 0.5], [27, 0.6], [30.9, 0.7], [31.5, 1], [32, 1]];
const windAt = (t) => { let i = 1; while (i < WIND.length - 1 && t > WIND[i][0]) i++; const [a, x] = WIND[i - 1], [b, y] = WIND[i]; return lerp(x, y, smooth((t - a) / (b - a))); };
const PRE = Math.round(0.4 * SR); // wind just "before" zero, blended over the last 0.4 s so the end flows into the start
for (const [ch, p] of [['L', 0], ['R', 0.31]]) {
  const body = svf(0.7), howl = svf(11), howl2 = svf(14), lead = new Float32Array(PRE);
  for (let i = -PRE; i < N; i++) {
    const t = i / SR, x = noise();
    const gust = 0.62 + 0.38 * cyc(t, 7, p) * cyc(t, 3, p);
    const h = 430 + 150 * cyc(t, 9, p) + 60 * cyc(t, 23, p);
    const v = (body(x, 420 + 220 * gust).lp * 0.34 + howl(x, h).bp * 0.55 * gust + howl2(x, h * 1.52).bp * 0.3 * gust * gust) * gust * windAt(Math.max(0, t)) * 0.62;
    if (i < 0) { lead[i + PRE] = v; continue; }
    const k = clamp((i - (N - PRE)) / PRE);
    amb[ch][i] = k ? v * Math.sqrt(1 - k) + lead[i - (N - PRE)] * Math.sqrt(k) : v;
  }
}

// ---------- mix ----------
const duck = new Float32Array(N).fill(1); // the low end breathes around each kick; big hits also push the music back
for (const [at, g] of kicks) {
  const s = Math.round(at * SR);
  for (let i = -240; i < SR * 0.3; i++) if (s + i >= 0 && s + i < N)
    duck[s + i] = Math.min(duck[s + i], 1 - Math.min(0.55, 0.26 * g) * (i < 0 ? (i + 240) / 240 : Math.exp(-i / SR * 13)));
}

function reverb(input, combs, passes) { // small Schroeder room
  const out = new Float32Array(N);
  for (const d of combs) {
    const line = new Float32Array(d); let i = 0, lp = 0;
    for (let n = 0; n < N; n++) { const v = line[i]; lp += 0.55 * (v - lp); line[i] = input[n] + lp * 0.8; i = (i + 1) % d; out[n] += v * 0.25; }
  }
  for (const d of passes) {
    const line = new Float32Array(d); let i = 0;
    for (let n = 0; n < N; n++) { const v = line[i], x = out[n]; line[i] = x + v * 0.5; out[n] = v - x * 0.5; i = (i + 1) % d; }
  }
  return out;
}
const wet = { L: reverb(send.L, [1687, 1801, 2053, 2251], [601, 199]), R: reverb(send.R, [1733, 1867, 1999, 2311], [617, 211]) };

// Tape stop: read the music with a playhead that decelerates to zero.
function tapeStop(x) {
  const out = Float32Array.from(x), s = Math.round(TAPE_STOP.at * SR), len = Math.round(TAPE_STOP.seconds * SR);
  let pos = s;
  for (let n = s; n < N; n++) {
    const p = (n - s) / len;
    if (p >= 1) { out[n] = 0; continue; }
    const i = Math.floor(pos), k = pos - i;
    out[n] = lerp(x[i], x[Math.min(N - 1, i + 1)], k) * Math.min(1, (1 - p) * 4);
    pos += (1 - p) ** 1.3;
  }
  return out;
}

// Drums and plucks sit forward under the beat; the reward scene is already exposed and stays at its own level.
const MUSIC_AT = (i) => (i > 17 * SR && i < 22.4 * SR ? 0.8 : 1.55);

const mix = {};
for (const ch of ['L', 'R']) {
  const played = new Float32Array(N);
  for (let i = 0; i < N; i++) played[i] = low[ch][i] * 0.6 + (music[ch][i] * MUSIC_AT(i) + wet[ch][i] * 0.8) * (0.45 + 0.55 * duck[i]);
  const m = tapeStop(played), hp = svf(0.7), out = new Float32Array(N);
  for (let i = 0; i < N; i++) out[i] = hp((m[i] + fx[ch][i] + amb[ch][i]) * DRIVE, 28).hp;
  mix[ch] = out;
}

// Soft knee first (transparent below 0.6), then a look-ahead limiter that holds the ceiling.
const knee = (x) => { const a = Math.abs(x); return a < 0.6 ? x : Math.sign(x) * (0.6 + 0.9 * Math.tanh((a - 0.6) / 0.9)); };
export function limit({ L, R }) {
  const look = Math.round(0.004 * SR), need = new Float32Array(N + look).fill(1);
  for (let i = 0; i < N; i++) { L[i] = knee(L[i]); R[i] = knee(R[i]); need[i] = Math.min(1, CEILING / Math.max(1e-9, Math.abs(L[i]), Math.abs(R[i]))); }
  const min = new Float32Array(N), q = []; // sliding minimum over the look-ahead window
  for (let i = 0, head = 0; i < N + look; i++) {
    while (q.length > head && need[q[q.length - 1]] >= need[i]) q.pop();
    q.push(i);
    if (i - look >= 0) { while (q[head] < i - look) head++; min[i - look] = need[q[head]]; }
  }
  let g = 1, most = 0; const rel = Math.exp(-1 / (0.09 * SR)), att = 1 - Math.exp(-5 / look);
  for (let i = 0; i < N; i++) {
    g = min[i] < g ? g + (min[i] - g) * att : min[i] + (g - min[i]) * rel;
    const s = Math.min(g, CEILING / Math.max(1e-9, Math.abs(L[i]), Math.abs(R[i])));
    most = Math.max(most, -20 * Math.log10(s));
    L[i] *= s; R[i] *= s;
  }
  return most;
}

export function writeAudio(path) {
  const reduction = limit(mix);
  const buf = Buffer.alloc(44 + N * 8);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 8, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(3, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 8, 28); buf.writeUInt16LE(8, 32); buf.writeUInt16LE(32, 34);
  buf.write('data', 36); buf.writeUInt32LE(N * 8, 40);
  let peak = 0;
  for (let i = 0; i < N; i++) {
    if (!Number.isFinite(mix.L[i] + mix.R[i])) throw new Error(`audio: invalid sample at ${(i / SR).toFixed(3)} s`);
    peak = Math.max(peak, Math.abs(mix.L[i]), Math.abs(mix.R[i]));
    buf.writeFloatLE(mix.L[i], 44 + i * 8); buf.writeFloatLE(mix.R[i], 48 + i * 8);
  }
  fs.writeFileSync(path, buf);
  return { peakDb: 20 * Math.log10(peak), reductionDb: reduction };
}
