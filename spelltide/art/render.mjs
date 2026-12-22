// Tiny software renderer: ellipsoids seen from a tilted orthographic camera, shaded into flat colour bands
// with a dark outline. Every creature becomes an eight-direction pixel sprite sheet.
import zlib from 'node:zlib';

const PITCH = 36 * Math.PI / 180, CP = Math.cos(PITCH), SP = Math.sin(PITCH);
const RAY = [0, CP, -SP];                                  // World: x right, y away from the viewer, z up.
const LIGHT = norm([-0.5, -0.55, 0.85]);
export const OUTLINE = [27, 21, 40];

function norm(v) { const m = Math.hypot(...v) || 1; return v.map(x => x / m); }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const ramps = new Map();
/** Four bands per colour: shadows drift to violet, highlights to warm white. */
function ramp(h) {
  let r = ramps.get(h);
  if (!r) { const c = hex(h); r = [mix(c, [38, 22, 66], 0.56), mix(c, [52, 32, 84], 0.28), c, mix(c, [255, 246, 214], 0.36)]; ramps.set(h, r); }
  return r;
}

// 3x3 matrices, row major.
const mul = (a, b) => [0, 1, 2].map(i => [0, 1, 2].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
const app = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
export const rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
export const ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
export const rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** A part list. Model space: x to the creature's right, y forward, z up; units are art pixels. */
export class Model {
  constructor() { this.parts = []; }
  /** Ellipsoid. o: { rot, flat (no shading), id (outline group) } */
  ball(c, r, color, o = {}) { this.parts.push({ c, r: typeof r === 'number' ? [r, r, r] : r, color, rot: o.rot || I, flat: !!o.flat, id: o.id ?? color }); return this; }
  /** Tapered limb from a to b. */
  limb(a, b, ra, rb, color, o = {}) {
    const n = o.n || Math.max(3, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (Math.min(ra, rb) * 0.7 + 0.5)));
    for (let i = 0; i <= n; i++) { const k = i / n; this.ball(a.map((v, j) => v + (b[j] - v) * k), ra + (rb - ra) * k, color, o); }
    return this;
  }
  /** Apply rotation, scale and offset to all parts added so far. */
  move({ rot = I, scale = [1, 1, 1], off = [0, 0, 0], pivot = [0, 0, 0] }) {
    for (const p of this.parts) {
      p.c = app(rot, p.c.map((v, i) => (v - pivot[i]) * scale[i])).map((v, i) => v + pivot[i] + off[i]);
      p.r = p.r.map((v, i) => v * scale[i]);
      p.rot = mul(rot, p.rot);
    }
    return this;
  }
}

/** Draw a model facing direction row 0..7 into an indexed-colour frame. */
export function draw(model, row, S = 72, ax = 36, ay = 52) {
  const ang = Math.PI / 2 - row * Math.PI / 4, yaw = rz(-ang - Math.PI / 2), px = new Array(S * S).fill(null);
  const zb = new Float32Array(S * S).fill(1e9), ids = new Array(S * S).fill(null);
  for (const p of model.parts) {
    if (Math.min(...p.r) < 0.05) continue;
    const c = app(yaw, p.c), R = mul(yaw, p.rot), inv = p.r.map(v => 1 / (v * v));
    const A = [0, 1, 2].map(i => [0, 1, 2].map(j => R[i][0] * inv[0] * R[j][0] + R[i][1] * inv[1] * R[j][1] + R[i][2] * inv[2] * R[j][2]));
    const Ad = app(A, RAY), dd = RAY[0] * Ad[0] + RAY[1] * Ad[1] + RAY[2] * Ad[2], rm = Math.max(...p.r) + 1;
    const sx = c[0] + ax, sy = ay - (c[2] * CP + c[1] * SP), rp = p.flat ? [p.color].map(hex)[0] : ramp(p.color);
    for (let y = Math.max(0, Math.floor(sy - rm)); y <= Math.min(S - 1, sy + rm); y++) for (let x = Math.max(0, Math.floor(sx - rm)); x <= Math.min(S - 1, sx + rm); x++) {
      // A point on the plane through the origin that projects to this pixel, relative to the part's centre.
      const u = x + 0.5 - ax, v = ay - y - 0.5, o = [u - c[0], v * SP - c[1], v * CP - c[2]];
      const Ao = app(A, o), b = o[0] * Ad[0] + o[1] * Ad[1] + o[2] * Ad[2], cc = o[0] * Ao[0] + o[1] * Ao[1] + o[2] * Ao[2] - 1;
      const D = b * b - dd * cc;
      if (D < 0) continue;
      const t = (-b - Math.sqrt(D)) / dd, i = y * S + x;
      if (t >= zb[i]) continue;
      zb[i] = t; ids[i] = p.id;
      if (p.flat) { px[i] = rp; continue; }
      const n = norm(app(A, o.map((q, j) => q + t * RAY[j]))), l = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
      px[i] = rp[l > 0.86 ? 3 : l > 0.34 ? 2 : l > -0.12 ? 1 : 0];
      px[i].dark = rp[0];
    }
  }
  // Outline: empty pixels touching the body, and the far side of large depth steps between different parts.
  const out = px.slice();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy, j = Y * S + X;
      if (X < 0 || Y < 0 || X >= S || Y >= S || !px[j]) continue;
      if (!px[i]) { out[i] = OUTLINE; break; }
      if (ids[i] !== ids[j] && zb[i] - zb[j] > 1.6 && px[i].dark) { out[i] = px[i].dark; break; }
    }
  }
  return { S, ax, ay, px: out };
}

/** Pack frames[row][col] into one sheet, trimmed to a box shared by every frame; returns { png, w, h, ax, ay }. */
export function sheet(frames) {
  const { S, ax, ay } = frames[0][0];
  let l = S, r = 0, t = S, b = 0;
  for (const f of frames.flat()) for (let i = 0; i < f.px.length; i++) if (f.px[i]) { const x = i % S, y = (i / S) | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const half = Math.max(ax - l, r + 1 - ax); l = Math.max(0, ax - half); r = Math.min(S - 1, ax + half - 1);
  const w = r - l + 1, h = b - t + 1, W = w * frames[0].length, H = h * frames.length, img = new Array(W * H).fill(null);
  frames.forEach((row, ri) => row.forEach((f, ci) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img[(ri * h + y) * W + ci * w + x] = f.px[(t + y) * S + l + x]; }));
  return { png: png(W, H, img), w, h, ax: ax - l, ay: ay - t };
}

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function chunk(type, data) {
  const b = Buffer.concat([Buffer.from(type), data]); let c = 0xffffffff;
  for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8);
  const o = Buffer.alloc(b.length + 8); o.writeUInt32BE(data.length, 0); b.copy(o, 4); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 4); return o;
}
/** Indexed PNG (transparent index 0); falls back to an error past 255 colours. */
export function png(w, h, px) {
  const pal = [[0, 0, 0]], idx = new Map(), raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = px[y * w + x]; if (!c) continue;
    const k = c.join(); let i = idx.get(k);
    if (i === undefined) { i = pal.length; if (i > 255) throw Error('Too many colours'); idx.set(k, i); pal.push([c[0], c[1], c[2]]); }
    raw[y * (w + 1) + 1 + x] = i;
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', Buffer.from(pal.flat())), chunk('tRNS', Buffer.from([0])), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
