#!/usr/bin/env node
// Assembles clips/01.mp4 ... clips/08.mp4 into short.mp4. Timing lives in timeline.mjs.
//
//   node assemble-short.mjs                 1080x1920 short.mp4
//   node assemble-short.mjs --16x9          1920x1080 short-16x9.mp4
//   node assemble-short.mjs --animatic      stands in title cards for clips you do not have yet
//   options: --clips <dir>  --out <file>  --stills (save check frames to stills/)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { FPS, DURATION, SHOTS, CAPTIONS, SHAKES, STILLS } from './timeline.mjs';
import { writeAudio } from './audio.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FRAMES = FPS * DURATION;
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const die = (msg) => { console.error(`\n${msg}\n`); process.exit(1); };

let opt;
try {
  opt = parseArgs({ options: {
    '16x9': { type: 'boolean' }, animatic: { type: 'boolean' }, stills: { type: 'boolean' },
    clips: { type: 'string', default: path.join(HERE, 'clips') }, out: { type: 'string' },
  } }).values;
} catch (e) { die(e.message); }

const wide = !!opt['16x9'];
const [W, H] = wide ? [1920, 1080] : [1080, 1920];
const UNIT = Math.min(W, H) / 1080;
// Frames are prepared slightly oversize so the impact shake never shows an edge.
const M = 2 * Math.ceil(Math.max(0, ...SHAKES.map((s) => s.px)) * UNIT / 2 + 1);
// YouTube Shorts draws its title bar over the bottom 350 px and its buttons over the right 190 px.
const SAFE = wide ? { bottom: 90, side: 240 } : { bottom: 350, side: 190 };

for (const f of ['300', '400'])
  GlobalFonts.registerFromPath(path.join(HERE, `node_modules/@fontsource/inter/files/inter-latin-${f}-normal.woff2`), `Inter${f}`);

const probe = (file) => JSON.parse(execFileSync('ffprobe',
  ['-v', 'error', '-show_streams', '-show_format', '-count_packets', '-of', 'json', file], { encoding: 'utf8', maxBuffer: 1e8 }));

// ---------- shots ----------
const clipPath = (id) => path.join(opt.clips, `${id}.mp4`);
function planShots() {
  const list = [], missing = [];
  let start = 0;
  for (const shot of SHOTS) {
    const useParts = shot.parts && !fs.existsSync(clipPath(shot.id)) && shot.parts.some((p) => fs.existsSync(clipPath(p.id)));
    for (const s of useParts || (shot.parts && opt.animatic && !fs.existsSync(clipPath(shot.id))) ? shot.parts : [shot]) {
      const a = Math.round(start * FPS), b = Math.round(s.end * FPS);
      if (b <= a) die(`timeline.mjs: shot ${s.id} ends before it starts.`);
      const has = fs.existsSync(clipPath(s.id));
      if (!has) missing.push(s.id);
      list.push({ ...s, start, first: a, frames: b - a, file: has ? clipPath(s.id) : null });
      start = s.end;
    }
  }
  if (Math.round(start * FPS) !== FRAMES) die(`timeline.mjs: shots end at ${start} s, expected ${DURATION} s.`);
  if (missing.length && !opt.animatic)
    die(`Missing clips: ${missing.map((i) => `${i}.mp4`).join(', ')}\nLooked in ${path.resolve(opt.clips)}\n`
      + 'Generate them from PROMPTS.md, or run with --animatic to preview timing and sound without them.');
  return { list, missing };
}

function readClip(shot) {
  const info = probe(shot.file), v = info.streams.find((s) => s.codec_type === 'video');
  if (!v) die(`${shot.file} has no video stream.`);
  const seconds = Number(v.duration ?? info.format.duration), need = shot.frames / FPS;
  const have = (seconds - shot.in) / shot.speed;
  if (!(have > 0.05)) die(`${shot.id}.mp4 is ${seconds.toFixed(2)} s long, but timeline.mjs skips the first ${shot.in} s.`);
  let { speed } = shot; const notes = [];
  if (have < need - 1 / FPS) { // short clip: slow it down a little, then hold the last frame
    const k = Math.max(0.8, have / need); speed *= k;
    const held = need - have / k;
    notes.push(`${have.toFixed(2)} s for a ${need.toFixed(2)} s slot, slowed to ${speed.toFixed(2)}x${held > 0.04 ? `, last frame held ${held.toFixed(2)} s` : ''}`);
  }
  const rotated = [90, 270].includes(Math.abs(v.side_data_list?.find((d) => d.rotation)?.rotation ?? 0));
  const [w, h] = rotated ? [v.height, v.width] : [v.width, v.height];
  const kept = Math.min((W / H) / (w / h), (w / h) / (W / H));
  const blur = wide && w / h < 1; // a vertical clip in a wide frame sits over a blurred copy of itself
  if (!blur && kept < 0.75) notes.push(`${w}x${h} source, ${Math.round((1 - kept) * 100)}% cropped away`);
  // Untagged files are BT.709 at HD sizes and BT.601 below, which is how players read them too.
  const matrix = v.color_space && v.color_space !== 'unknown' && v.color_space !== 'gbr' ? null : Math.min(w, h) >= 720 ? 'bt709' : 'bt601';
  return { speed, blur, matrix, notes };
}

// ---------- title cards for the animatic ----------
function slate(shot, file) {
  const c = createCanvas(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1a2e'); g.addColorStop(1, '#49719c');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.textAlign = 'center'; x.fillStyle = '#ffaa3b'; x.font = `${200 * UNIT}px Inter300`; x.fillText(shot.id, W / 2, H * 0.42);
  x.fillStyle = '#fff'; x.font = `${54 * UNIT}px Inter300`; x.fillText(shot.title, W / 2, H * 0.42 + 110 * UNIT);
  x.fillStyle = 'rgba(255,255,255,.6)'; x.font = `${34 * UNIT}px Inter400`;
  x.fillText(`${shot.start.toFixed(1)} – ${shot.end.toFixed(1)} s   placeholder, no clip yet`, W / 2, H * 0.42 + 175 * UNIT);
  if (!wide) { // show what the Shorts interface covers
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, H - SAFE.bottom, W, SAFE.bottom); x.fillRect(W - SAFE.side, H * 0.45, SAFE.side, H * 0.55 - SAFE.bottom);
  }
  fs.writeFileSync(file, c.toBuffer('image/png'));
}

// ---------- grade ----------
// A 3D LUT that leans cool pixels toward the night palette and warm pixels toward amber.
// Strong local colour (pink frosting, red collar) is mostly left alone.
function writeLut(file) {
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
  const ramp = [[0, '#060c18'], [0.1, '#0d1a2e'], [0.42, '#49719c'], [0.76, '#bccfe4'], [1, '#fbfcff']].map(([p, c]) => [p, hex(c)]);
  const night = (y) => { let i = 1; while (i < ramp.length - 1 && y > ramp[i][0]) i++; const [a, p] = ramp[i - 1], [b, q] = ramp[i]; return mix(p, q, (y - a) / (b - a)); };
  const amber = hex('#ffaa3b'), luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const n = 33, rows = [];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) {
    let c = [r, g, b].map((v) => v / (n - 1));
    const y = luma(c), sat = Math.max(...c) - Math.min(...c), warmth = c[0] - c[2];
    const warm = smooth(warmth / 0.45) * smooth((c[1] - c[2]) / 0.2 + 0.1);       // orange and yellow, not pink
    const cool = (1 - smooth((warmth + 0.02) / 0.22)) * (1 - 0.6 * smooth((sat - 0.45) / 0.4));
    c = mix(c, night(y), 0.32 * cool);
    c = mix(c, amber.map((v) => v * y / luma(amber)), 0.16 * warm);
    c = c.map((v) => clamp(v)).map((v) => v + 0.07 * (v * v * (3 - 2 * v) - v));   // gentle contrast
    rows.push(c.map((v) => clamp(v).toFixed(5)).join(' '));
  }
  fs.writeFileSync(file, `LUT_3D_SIZE ${n}\n${rows.join('\n')}\n`);
}

// ---------- snow and captions, drawn as one transparent layer ----------
const hash = (n, s) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(s + 0x7f4a7c15, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };

function flakeSprite(kind) { // a few overlapping soft dabs, so flakes read as brushed paint and not as dots
  const s = 96, c = createCanvas(s, s), x = c.getContext('2d');
  for (let i = 0; i < 5; i++) {
    const a = hash(i, kind) * TAU, d = 4 + hash(i, kind + 9) * 13, r = 13 + hash(i, kind + 21) * 15;
    x.save(); x.translate(s / 2 + Math.cos(a) * d, s / 2 + Math.sin(a) * d);
    x.rotate(hash(i, kind + 33) * TAU); x.scale(1, 0.55 + 0.4 * hash(i, kind + 45));
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, `rgba(236,243,255,${(0.5 * Math.exp(-4.2 * (k / 6) ** 2) * (1 - (k / 6) ** 4)).toFixed(4)})`);
    x.fillStyle = g; x.fillRect(-s, -s, 2 * s, 2 * s); x.restore();
  }
  return c;
}
const sprites = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => flakeSprite(k * 101));
const flakes = Array.from({ length: Math.round(300 * (W * H) / (1080 * 1920)) }, (_, i) => {
  const z = hash(i, 1) ** 4; // mostly fine and distant, a few large and close
  return {
    x: hash(i, 2), y: hash(i, 3), z, rank: hash(i, 4), size: (6 + 7 * hash(i, 10) + 48 * z) * UNIT, alpha: 0.6 + 0.4 * hash(i, 5) - 0.45 * z,
    falls: Math.round(3 + 5 * z + 2 * hash(i, 6)), drift: -Math.round(1 + 2 * z), // whole crossings in 32 s, so the snow loops
    sway: (8 + 22 * hash(i, 7)) * UNIT, swayN: Math.round(6 + 8 * hash(i, 8)), phase: hash(i, 9), sprite: sprites[i % 8],
  };
});
function drawSnow(x, t, density) {
  const pad = 40 * UNIT, u = t / DURATION, wrap = (v) => v - Math.floor(v);
  for (const f of flakes) {
    const a = f.alpha * clamp((density - f.rank) * 8 + 0.5);
    if (a <= 0.01) continue;
    const px = wrap(f.x + f.drift * u) * (W + 2 * pad) - pad + Math.sin(TAU * (f.swayN * u + f.phase)) * f.sway;
    const py = wrap(f.y + f.falls * u) * (H + 2 * pad) - pad;
    x.globalAlpha = a; x.drawImage(f.sprite, px - f.size, py - f.size, f.size * 2, f.size * 2);
  }
  x.globalAlpha = 1;
}

const FONT = 58 * UNIT, LEADING = 74 * UNIT;
function wrapCaption(x, text) {
  const max = W - 2 * SAFE.side, lines = [''];
  for (const word of text.split(' ')) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (lines.at(-1) && x.measureText(next).width > max) lines.push(word); else lines[lines.length - 1] = next;
  }
  const worst = Math.max(...lines.map((l) => x.measureText(l).width));
  if (worst > max) die(`Caption "${text}" is wider than the safe area (${Math.round(worst)} of ${max} px).`);
  return lines;
}
function drawCaptions(x, t) {
  for (const c of CAPTIONS) {
    if (t < c.from || t >= c.to) continue;
    x.font = `${FONT}px Inter400`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const lines = wrapCaption(x, c.text), base = H - SAFE.bottom - (wide ? 0 : 50) - (lines.length - 1) * LEADING;
    x.save();
    x.globalAlpha = smooth((t - c.from) / 0.14 + 0.15) * smooth((c.to - t) / 0.18);
    x.fillStyle = '#fff';
    // Most captions land on pale snow, so the soft shadow is built up in layers, wide to tight.
    for (const [blur, alpha, dy] of [[70, 0.85, 4], [70, 0.85, 4], [30, 0.8, 3], [30, 0.8, 3], [8, 0.75, 2]]) {
      x.shadowColor = `rgba(8,20,42,${alpha})`; x.shadowBlur = blur * UNIT; x.shadowOffsetY = dy * UNIT;
      lines.forEach((l, i) => x.fillText(l, W / 2, base + i * LEADING));
    }
    x.restore();
  }
}

// ---------- FFmpeg graph ----------
function buildGraph(shots, lut) {
  const w = W + 2 * M, h = H + 2 * M, esc = lut.replace(/\\/g, '/').replace(/([:'])/g, '\\$1'), parts = [];
  shots.forEach((s, i) => {
    const mat = s.matrix ? `:in_color_matrix=${s.matrix}` : '', [fx, fy] = s.focus;
    const cover = `scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos${mat},format=gbrp,crop=${w}:${h}:(iw-ow)*${fx}:(ih-oh)*${fy}`;
    const time = `setpts=(PTS-STARTPTS)/${s.speed},fps=${FPS}`;
    const tail = `setsar=1,tpad=stop_mode=clone:stop=${s.frames},trim=end_frame=${s.frames},setpts=PTS-STARTPTS[v${i}]`;
    if (s.blur) parts.push(`[${i}:v]${time},split[b${i}][f${i}]`, `[b${i}]${cover},gblur=sigma=${36 * UNIT},eq=brightness=-0.08,format=gbrp[bg${i}]`,
      `[f${i}]scale=${w}:${h}:force_original_aspect_ratio=decrease:flags=lanczos${mat},format=gbrp[fg${i}]`, `[bg${i}][fg${i}]overlay=(W-w)/2:(H-h)/2:format=rgb,format=gbrp,${tail}`);
    else parts.push(`[${i}:v]${time},${cover},${tail}`);
  });
  const shake = (hz, phase) => SHAKES.map((s) =>
    `+between(t,${s.at - 0.001},${s.at + s.seconds})*${(s.px * UNIT).toFixed(1)}*exp(-${(4.5 / s.seconds).toFixed(3)}*(t-${s.at}))*cos(2*PI*${hz}*(t-${s.at})+${phase})`).join('');
  parts.push(`${shots.map((_, i) => `[v${i}]`).join('')}concat=n=${shots.length}:v=1:a=0,`
    + `crop=${W}:${H}:'${M}${shake(8.7, 0)}':'${M}${shake(7.1, 0.7)}',lut3d='${esc}':interp=tetrahedral,format=gbrp[base]`);
  // format=rgb, not gbrp: FFmpeg 6.1 compresses the colour range in overlay's gbrp mode.
  parts.push(`[base][${shots.length}:v]overlay=format=rgb:alpha=premultiplied:shortest=1,`
    + 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv[out]');
  return parts.join(';');
}

async function render(shots, lut, wav, out) {
  const args = ['-y', '-hide_banner', '-v', 'error'];
  for (const s of shots) args.push(...(s.file ? ['-ss', String(s.in), '-i', s.file] : ['-loop', '1', '-framerate', String(FPS), '-t', String(s.frames / FPS), '-i', s.card]));
  args.push('-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0', '-i', wav,
    '-filter_complex', buildGraph(shots, lut), '-map', '[out]', '-map', `${shots.length + 1}:a`, '-frames:v', String(FRAMES),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-bf', '2', '-g', String(FPS * 2),
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => { ff.on('error', rej); ff.on('close', (code) => (code ? rej(new Error(`ffmpeg exited with code ${code}`)) : res())); });
  done.catch(() => {}); ff.stdin.on('error', () => {}); // a broken pipe surfaces through the exit code
  const c = createCanvas(W, H), x = c.getContext('2d');
  for (let f = 0, k = 0; f < FRAMES && ff.exitCode === null; f++) {
    while (k < shots.length - 1 && f >= shots[k + 1].first) k++;
    x.clearRect(0, 0, W, H);
    drawSnow(x, f / FPS, shots[k].snow); drawCaptions(x, f / FPS);
    if (!ff.stdin.write(Buffer.from(c.data()))) await Promise.race([once(ff.stdin, 'drain'), done]);
    if (process.stdout.isTTY && f % 15 === 0) process.stdout.write(`\r  rendering ${Math.round(100 * f / FRAMES)}% `);
  }
  ff.stdin.end();
  await done;
  if (process.stdout.isTTY) process.stdout.write('\r                  \r');
}

// ---------- checks ----------
function verify(file) {
  const info = probe(file), v = info.streams.find((s) => s.codec_type === 'video'), a = info.streams.find((s) => s.codec_type === 'audio');
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vn', '-f', 'f32le', '-'], { maxBuffer: 1e9 });
  let peak = 0;
  for (let i = 0; i < pcm.length; i += 4) peak = Math.max(peak, Math.abs(pcm.readFloatLE(i)));
  const checks = [
    ['video', `${v?.codec_name} ${v?.width}x${v?.height} ${v?.pix_fmt}`, v?.codec_name === 'h264' && v.width === W && v.height === H && v.pix_fmt === 'yuv420p'],
    ['frame rate', `${v?.avg_frame_rate}`, v?.avg_frame_rate === `${FPS}/1`],
    ['frames', `${v?.nb_read_packets}`, Number(v?.nb_read_packets) === FRAMES],
    ['duration', `${Number(info.format.duration).toFixed(3)} s`, Math.abs(info.format.duration - DURATION) < 0.05],
    ['audio', `${a?.codec_name} ${a?.sample_rate} Hz, ${a?.channels} channels`, a?.codec_name === 'aac' && a.channels === 2],
    ['audio peak', `${(20 * Math.log10(peak)).toFixed(2)} dBFS after AAC`, peak > 0.05 && peak < 1],
  ];
  for (const [name, value, ok] of checks) console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(11)} ${value}`);
  return checks.every((c) => c[2]);
}

// ---------- run ----------
const { list: shots, missing } = planShots();
const out = path.resolve(opt.out ?? path.join(HERE, `${missing.length ? 'animatic' : 'short'}${wide ? '-16x9' : ''}.mp4`));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'inside-job-'));
let ok = false;
try {
  for (const s of shots) {
    if (s.file) Object.assign(s, readClip(s));
    else { s.card = path.join(tmp, `${s.id}.png`); s.speed = 1; slate(s, s.card); }
    console.log(`  ${s.id}  ${s.start.toFixed(2).padStart(5)} – ${s.end.toFixed(2).padStart(5)} s  ${s.file ? path.basename(s.file) : 'title card'}${s.notes?.length ? `  (${s.notes.join('; ')})` : ''}`);
  }
  const lut = path.join(tmp, 'grade.cube'), wav = path.join(tmp, 'mix.wav');
  writeLut(lut);
  const { peakDb, reductionDb } = writeAudio(wav);
  console.log(`  soundtrack peak ${peakDb.toFixed(1)} dBFS, limiter at most ${reductionDb.toFixed(1)} dB`);
  await render(shots, lut, wav, out);
  console.log(`\n${out}`);
  ok = verify(out);
  if (opt.stills) {
    const dir = path.join(HERE, 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (const t of STILLS) execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', out, '-frames:v', '1', '-q:v', '2', path.join(dir, `${t.toFixed(1).padStart(4, '0')}s.jpg`)]);
    console.log(`  stills in ${dir}`);
  }
} catch (e) { console.error(`\n${e.message}`); } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(ok ? 0 : 1);
