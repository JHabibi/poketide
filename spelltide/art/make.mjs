// Draws every sprite of the game into art/out and writes art/out/meta.json (geometry the engine needs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { draw, sheet, png } from './render.mjs';
import { build, HOVER } from './creatures.mjs';
import { CAST } from './cast.mjs';
import { objects, items, ui } from './things.mjs';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out');
// Frames and durations (in 1/60 s) per animation.
const ANIMS = { Idle: [4, 11], Walk: [6, 5], Attack: [6, 4], Shoot: [6, 4], Charge: [4, 5], Hurt: [2, 7], Faint: [5, 8] };
const only = process.argv[2], meta = { sprites: {}, items: [], objects: [], ui: [] };

function portrait(o) {
  const base = o.size || 1, m = build(o, 'Idle', 0), z = (o.kind === 'wizard' ? 1.55 : 1.5) / base; m.move({ scale: [z, z, z] });
  const f = draw(m, o.kind === 'wizard' ? 0 : 1, 96, 48, 72), S = f.S;
  let l = S, r = 0, t = S, b = 0; f.px.forEach((c, i) => { if (c) { const x = i % S, y = (i / S) | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } });
  const cx = (l + r) >> 1, h = b - t, w = 40, top = o.kind === 'wizard' ? t + 8 : (t + b - w) >> 1, px = [];
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const X = cx - 20 + x, Y = top + y, c = X >= 0 && Y >= 0 && X < S && Y < S ? f.px[Y * S + X] : null, g = 34 + ((40 - y) >> 2) * 3; px.push(c || [g, g + 6, g + 44]); }
  return png(w, w, px);
}

function drawCreature(o) {
  const dir = path.join(out, 'pokemon', String(o.dex)); fs.mkdirSync(dir, { recursive: true });
  const a = {};
  for (const [name, [n, d]] of Object.entries(ANIMS)) {
    const frames = Array.from({ length: 8 }, (_, row) => Array.from({ length: n }, (_, i) => draw(build(o, name, name === 'Faint' ? i / (n - 1) : name === 'Attack' || name === 'Shoot' ? (i + 0.5) / n : i / n), row, 96, 48, 66)));
    const s = sheet(frames);
    fs.writeFileSync(path.join(dir, name + '.png'), s.png);
    a[name] = { w: s.w, h: s.h, n, r: 8, d: new Array(n).fill(d), ax: s.ax, ay: s.ay };
  }
  fs.writeFileSync(path.join(dir, 'portrait.png'), portrait(o));
  return { s: a.Idle.w > 34 ? 2 : a.Idle.w > 20 ? 1 : 0, a, ...(HOVER.has(o.kind) ? { hv: 1 } : {}) };
}

if (!isMainThread) { for (const i of workerData) parentPort.postMessage([CAST[i].dex, drawCreature(CAST[i])]); }
else {
  // One worker per core; each takes every n-th creature.
  const list = CAST.map((o, i) => i).filter(i => !only || only.split(',').includes(String(CAST[i].dex))), n = Math.min(os.cpus().length, list.length);
  if (only) Object.assign(meta.sprites, JSON.parse(fs.readFileSync(path.join(out, 'meta.json'), 'utf8')).sprites);
  if (only !== 'things') await Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => {
    const w = new Worker(new URL(import.meta.url), { workerData: list.filter((_, i) => i % n === k), argv: process.argv.slice(2) });
    w.on('message', ([dex, m]) => { meta.sprites[dex] = m; }).on('error', no).on('exit', ok);
  })));
  for (const [kind, set] of [['objects', objects()], ['items', items()], ['ui', ui()]]) {
    fs.mkdirSync(path.join(out, kind), { recursive: true });
    for (const [id, img] of Object.entries(set)) { fs.writeFileSync(path.join(out, kind, id + '.png'), png(img.w, img.h, img.px)); if (!id.includes('@')) meta[kind].push(id); }
  }
  fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta));
}
