// Creature builders. Each takes a cast entry and a pose { anim, t } (t runs 0..1 over the animation) and returns a Model.
import { Model, rx, ry, rz } from './render.mjs';

const { sin, cos, PI, max } = Math, TAU = PI * 2;
const DARK = '#1f1830', WHITE = '#ffffff', SKIN = '#f0c49a';
const FLAT = { flat: true, id: 'face' };

/** Pose numbers shared by every builder. */
function pose({ anim, t }) {
  const walk = anim === 'Walk', idle = anim === 'Idle', hit = anim === 'Attack' || anim === 'Shoot';
  const swing = hit ? (t < 0.35 ? -t / 0.35 : t < 0.6 ? -1 + (t - 0.35) / 0.25 * 2 : 1 - (t - 0.6) / 0.4) : 0;   // -1 wind-up, +1 strike
  return { walk, hit, swing, shoot: anim === 'Shoot', step: walk ? sin(t * TAU) : 0, bob: walk ? Math.abs(sin(t * TAU)) : idle ? 0.5 + 0.5 * sin(t * TAU) : 0,
    charge: anim === 'Charge' ? 0.6 + 0.4 * sin(t * TAU) : 0, phase: t * TAU, wave: k => sin(t * TAU + k) };
}
const eyes = (m, x, y, z, r = 1, c = DARK, tall = 1.5) => { for (const s of [-1, 1]) m.ball([s * x, y, z], [r, r * 0.7, r * tall], c, FLAT); };

const B = {
  wizard(o, p) {
    const m = new Model(), [robe, sash] = o.c, st = o.stage, b = p.bob * 0.7, k = 1 + st * 0.07, step = p.step;
    for (const s of [-1, 1]) m.ball([s * 2.1, 0.6 + s * step * 2.4, 1 + max(0, s * step) * 1.4], [1.7, 2.4, 1.2], '#4a3428', { id: 'boot' + s });
    m.limb([0, 0, 2.6], [0, 0, 9.5 + b], 5.3 + st * 0.5, 3.2, robe);
    m.ball([0, 0, 2.6], [5.7 + st * 0.6, 5.3 + st * 0.5, 1.3], o.trim, { id: 'hem' });
    m.ball([0, 0.2, 6.4 + b], [4.9 + st * 0.4, 4.7 + st * 0.4, 1.3], sash, { id: 'sash' });
    if (st > 0) { for (const s of [-1, 1]) m.ball([s * 4.2, -0.2, 9.8 + b], [2.3, 2.5, 1.7], o.trim, { id: 'pad' + s }); }
    if (st > 1) m.limb([0, -3.6, 9.5 + b], [0, -6 - p.wave(0) * 0.6 - p.step, 1.8], 3.4, 5, o.trim, { id: 'cape' });
    // Head and hat.
    const hz = 13.6 + b;
    m.ball([0, 1.2, hz - 0.4], [4.6, 4.3, 4.2], SKIN, { id: 'head' });
    eyes(m, 1.9, 5.3, hz - 0.9, 0.95);
    if (o.beard || st > 1) { m.limb([0, 3.8, hz - 3.6], [0, 4.8, hz - 7.6], 2.9, 0.9, o.beard || '#e6e0ee', { id: 'beard' }); }
    else m.ball([0, 5.2, hz - 3], [1, 0.5, 0.4], '#b0605a', FLAT);
    m.ball([0, -1.1, hz + 2.9], [7 + st * 0.6, 6.4 + st * 0.6, 1.1], robe, { id: 'brim' });
    m.ball([0, -0.8, hz + 3.9], [4.5, 4.4, 1.3], o.trim, { id: 'band' });
    const tip = 8.5 + st * 1.4, fl = p.wave(0.8) * 0.7 - p.step * 0.6;
    m.limb([0, -0.8, hz + 4.4], [0.3 + fl * 0.4, -1.4, hz + 4 + tip * 0.6], 4, 2.1, robe, { id: 'hat' });
    m.limb([0.3 + fl * 0.4, -1.4, hz + 4 + tip * 0.6], [1.6 + fl, -3.8, hz + 3.4 + tip], 2.1, 0.7, robe, { id: 'hat' });
    if (st > 0) m.ball([1.6 + fl, -3.8, hz + 3.4 + tip], 1.1, o.gem, { flat: true, id: 'star' });
    // Arms; the right hand holds the staff and thrusts it forward on a cast.
    const f = p.swing, up = p.charge * 5 + (p.shoot ? max(0, f) * 3 : 0);
    const hand = [6.8 - max(0, f) * 1.6, 1.8 + f * 5 + step * 1.2, 7.8 + b + up + max(0, -f) * 3];
    m.limb([3.4, 0.4, 9.2 + b], hand, 1.8, 1.7, robe, { id: 'armR' }); m.ball(hand, 1.5, SKIN, { id: 'handR' });
    const lh = [-5.4, 1.4 - step * 1.6 + p.charge * 2, 7.2 + b + p.charge * 5];
    m.limb([-3.4, 0.4, 9.2 + b], lh, 1.8, 1.7, robe, { id: 'armL' }); m.ball(lh, 1.4, SKIN, { id: 'handL' });
    const lean = max(0, f) * 5, top = [hand[0] + 0.6, hand[1] + lean, hand[2] + 8.5 - max(0, f) * 3];
    m.limb([hand[0], hand[1] - lean * 0.7, Math.max(0.6, hand[2] - 7)], top, 0.75, 0.75, '#7a5230', { id: 'staff' });
    m.ball([top[0], top[1], top[2] + 1.6], (st > 1 ? 2.5 : 2) + p.charge * 0.8 + max(0, f) * 0.8, o.gem, { flat: true, id: 'gem' });
    m.ball([top[0] - 0.7, top[1] + 1.6, top[2] + 2.6], 0.8, WHITE, { flat: true, id: 'gem' });
    return m.move({ scale: [k, k, k] });
  },

  slime(o, p) {
    const m = new Model(), sq = p.walk ? p.bob : 0.5 - 0.3 * p.wave(0) + p.charge * -0.5, h = 7 + sq * 3 - max(0, p.swing) * 1.5, w = 8.6 - sq * 1.2 + max(0, p.swing) * 1.4;
    const z = (p.walk ? p.bob * 2.5 : 0);
    m.ball([0, 0, h * 0.62 + z], [w, w * 0.92, h], o.c[0]);
    m.ball([0, 0, 1.4 + z], [w * 1.08, w, 2.2], o.c[0]);
    eyes(m, 2.8, w * 0.8, h * 0.85 + z, 1.2); m.ball([0, w * 0.88, h * 0.5 + z], [1.5, 0.6, 0.6 + max(0, p.swing) * 1.6], '#4a1f3a', FLAT);
    m.ball([-w * 0.42, w * 0.2, h * 1.35 + z], [1.7, 1.2, 1], WHITE, { flat: true, id: 'shine' });
    if (o.crown) { const cz = h * 1.6 + z; m.ball([0, 0, cz], [4.6, 4.6, 1.5], '#ffcb3d', { id: 'crown' }); for (let i = 0; i < 6; i++) m.limb([cos(i * TAU / 6) * 4, sin(i * TAU / 6) * 4, cz], [cos(i * TAU / 6) * 4.6, sin(i * TAU / 6) * 4.6, cz + 3.6], 1.3, 0.6, '#ffcb3d', { id: 'crown' }); m.ball([0, 4.6, cz + 0.4], 1, '#ff4d5e', { flat: true, id: 'ruby' }); }
    return m;
  },

  bat(o, p) {
    const m = new Model(), fl = sin(p.phase * (p.walk ? 1 : 1)) , z = 11 + p.wave(1) * 1.4;
    m.ball([0, p.swing * 2, z], [4.4, 4.2, 4.4], o.c[0]);
    for (const s of [-1, 1]) {
      const e = [s * 11, -1.4, z + 2 + fl * 5], mid = [s * 6.5, -0.6, z + 2.4 + fl * 2.6];
      m.limb([s * 3, -0.4, z + 1], mid, 1.4, 1.1, o.c[1], { id: 'wing' + s }); m.limb(mid, e, 1.1, 0.7, o.c[1], { id: 'wing' + s });
      for (const q of [0.35, 0.65, 1]) { const a = [s * (3 + 8 * q), -0.8, z + 1 + fl * 5 * q * q]; m.limb(a, [a[0] - s * 1.2, a[1] - 1, a[2] - 5 * (1.1 - q * 0.45)], 1.4, 0.5, o.c[1], { id: 'wing' + s }); }
      m.limb([s * 2, 0, z + 3], [s * 3.2, 0, z + 7.5], 1.6, 0.6, o.c[0], { id: 'ear' + s });
      m.ball([s * 1, 4 + p.swing * 2, z - 2], [0.5, 0.5, 1], WHITE, FLAT);
    }
    eyes(m, 1.8, 3.8 + p.swing * 2, z + 0.8, 1, '#ffd84a', 1.2);
    return m;
  },

  mushroom(o, p) {
    const m = new Model(), b = p.bob, s = max(0, p.swing);
    for (const q of [-1, 1]) m.ball([q * 2.4, q * p.step * 2, 0.9], [1.7, 2, 1.1], o.c[1], { id: 'foot' + q });
    m.limb([0, 0, 2], [0, 0, 7 + b], 4, 3.4, o.c[1]); eyes(m, 1.6, 3.7, 6 + b, 0.9);
    const z = 9.4 + b - s * 1.4, w = 8.6 + s * 1.2 - p.charge;
    m.ball([0, 0, z], [w, w, 2.4], o.c[1], { id: 'gill' }); m.ball([0, 0, z + 1.4], [w, w, 5.2 - s], o.c[0], { id: 'cap' });
    for (const [a, r, zz] of [[0.6, 5.4, 4.4], [2.4, 5.6, 4.2], [4.3, 5.2, 4.6], [5.5, 6.4, 3], [1.6, 7, 2.4], [3.4, 7, 2.6]]) m.ball([cos(a) * r, sin(a) * r, z + zz - s], [1.5, 1.5, 1], '#fff6e0', { id: 'dot' + a });
    return m;
  },

  skeleton(o, p) {
    const m = new Model(), c = o.c[0], b = p.bob * 0.6, f = p.swing;
    for (const s of [-1, 1]) { m.limb([s * 1.6, 0, 6 + b], [s * 2, s * p.step * 2.6, 0.9], 1.1, 1.1, c, { id: 'leg' + s }); m.ball([s * 2, 0.8 + s * p.step * 2.6, 0.8], [1.3, 2, 0.8], c, { id: 'leg' + s }); }
    m.limb([0, 0, 6 + b], [0, 0, 11 + b], 1.3, 1.2, c); for (const z of [8, 9.7, 11.2]) m.ball([0, 0.2, z + b], [3.4 - (11.2 - z) * 0.2, 2.2, 0.65], c, { id: 'rib' + z });
    m.ball([0, 0, 6 + b], [2.6, 1.8, 1.2], o.c[1], { id: 'belt' });
    m.ball([0, 0.4, 15.4 + b], [4, 3.9, 3.7], c, { id: 'skull' }); m.ball([0, 1.6, 12.6 + b], [2.6, 2.2, 1.3], c, { id: 'jaw' });
    eyes(m, 1.7, 3.9, 15.2 + b, 1.15, '#2a1838', 1.2);
    const h = [4.8, 2 + f * 4, 8 + b + max(0, -f) * 6 + p.charge * 5]; m.limb([3.2, 0, 11 + b], h, 1, 1, c, { id: 'armR' });
    m.limb([h[0], h[1], h[2]], [h[0] + 0.6, h[1] + 2 + max(0, f) * 6, h[2] + 7.5 - max(0, f) * 5], 1, 0.6, '#aab4c4', { id: 'blade' });
    m.limb([-3.2, 0, 11 + b], [-4.8, 1.4 - p.step * 2, 7 + b], 1, 1, c, { id: 'armL' });
    return m;
  },

  beast(o, p) {
    const m = new Model(), [c, d] = o.c, b = p.bob * 0.8, r = p.swing * 2.4;
    for (const [x, y, s] of [[-2.8, 5, 1], [2.8, 5, -1], [-2.8, -5, -1], [2.8, -5, 1]]) m.limb([x, y, 5 + b], [x, y + s * p.step * 3, 0.9], 1.6, 1.3, c, { id: 'leg' + x + y });
    m.limb([0, -5, 6.6 + b], [0, 4.5 + r * 0.4, 7.2 + b], 3.8, 4.2, c); m.limb([0, -4, 5.6 + b], [0, 4, 5.8 + b], 3, 3.2, d, { id: 'belly' });
    const h = [0, 9 + r, 10.4 + b - max(0, p.swing) * 1.5]; m.ball(h, [3.9, 3.9, 3.5], c, { id: 'head' }); m.limb([h[0], h[1] + 2.4, h[2] - 1], [0, h[1] + 5.6, h[2] - 1.5], 2, 1.3, d, { id: 'snout' }); m.ball([0, h[1] + 6.7, h[2] - 0.9], 0.9, DARK, FLAT);
    eyes(m, 2.1, h[1] + 3.1, h[2] + 1, 0.85, '#ffe04a', 1.2);
    for (const s of [-1, 1]) m.limb([s * 2.2, h[1] - 0.6, h[2] + 2.4], [s * 3, h[1] - 1.4, h[2] + 6], 1.5, 0.5, c, { id: 'ear' + s });
    m.limb([0, -8, 8 + b], [p.wave(0) * 2.5, -13, 11 + b], 1.9, 0.8, d, { id: 'tail' });
    if (o.spikes) for (const y of [-6, -3, 0, 3]) m.limb([0, y, 10 + b], [0, y - 1.4, 14.5 + b], 1.4, 0.4, d, { id: 'sp' + y });
    return m;
  },

  wisp(o, p) {
    const m = new Model(), z = 9 + p.wave(0) * 1.2, g = 1 + p.charge * 0.2 + max(0, p.swing) * 0.2;
    m.ball([0, 0, z], 5.6 * g, o.c[0], { flat: true, id: 'glow' });
    for (let i = 0; i < 3; i++) { const w = p.wave(i * 2.1) * 1.5; m.limb([(i - 1) * 3, -1, z + 2.5], [(i - 1) * 3.6 + w, -2.4, z + 9 + (i === 1 ? 3.5 : 0) + p.wave(i) * 1.2], 3, 0.7, o.c[0], { flat: true, id: 'glow' }); }
    m.ball([0, 4.4 * g, z - 0.2], [4, 3, 4], o.c[1], { flat: true, id: 'core' }); eyes(m, 1.7, 7.6 * g, z, 1.05, DARK, 1.6);
    return m;
  },

  golem(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.bob * 0.7, f = p.swing;
    for (const s of [-1, 1]) m.limb([s * 3.6, 0, 6 + b], [s * 4, s * p.step * 2.6, 1.8], 2.6, 2.9, c, { id: 'leg' + s });
    m.ball([0, 0, 11.4 + b], [7.4, 5.8, 6.2], c); m.ball([-2.4, 2.6, 14 + b], [3.6, 3, 2.8], c, { id: 'slab' }); m.ball([0, 5.5, 11 + b], [2.1, 0.9, 2.1], g, { flat: true, id: 'core' });
    m.ball([0, 1.6, 18 + b], [3.9, 3.6, 3.2], c, { id: 'head' }); eyes(m, 1.6, 4.9, 18.2 + b, 1, g, 0.9);
    for (const s of [-1, 1]) { const up = max(0, -f) * 8 + p.charge * 7, h = [s * (9.8 - max(0, f) * 3), 1.5 + max(0, f) * 7 - s * p.step * 2, 5.5 + b + up]; m.limb([s * 7, 0, 14.5 + b], h, 2.8, 2.4, c, { id: 'arm' + s }); m.ball(h, 3.5, c, { id: 'fist' + s }); m.ball([s * 7, 0, 16.4 + b], [2.7, 2.7, 1.5], g, { id: 'moss' + s }); }
    return m;
  },

  spider(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.bob * 0.6, r = max(0, p.swing) * 3;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 4 - i * 2.6, a = (i - 1.5) * 3.4, st = (i % 2 ? 1 : -1) * s * p.step; const k = [s * 7, y - a * 0.5 + st, 9.5 + b + max(0, st)], e = [s * 11, y - a + st * 2.4, 0.6 + max(0, st) * 2]; m.limb([s * 2.6, y * 0.6, 5.5 + b], k, 0.95, 0.8, c, { id: 'l' + s + i }); m.limb(k, e, 0.8, 0.55, c, { id: 'l' + s + i }); }
    m.ball([0, -5, 7.6 + b + p.charge * 2], [5.4, 6, 5], c); m.ball([0, -6, 11 + b + p.charge * 2], [2.4, 3.4, 1.9], g, { id: 'mark' });
    m.ball([0, 3 + r, 6 + b], [3.7, 3.7, 3.2], c, { id: 'head' }); for (const [x, z, q] of [[1.3, 7.2, 1], [2.7, 6.4, 0.7]]) eyes(m, x, 6.1 + r, z + b, q, g, 1);
    for (const s of [-1, 1]) m.limb([s * 1.3, 6 + r, 4.4 + b], [s * 1.1, 7.5 + r, 2.6 + b], 0.8, 0.4, '#f0e8d8', { id: 'fang' + s });
    return m;
  },

  imp(o, p) {
    const m = new Model(), [c, d] = o.c, b = p.bob, f = p.swing;
    for (const s of [-1, 1]) m.limb([s * 1.8, 0, 5 + b], [s * 2.2, s * p.step * 2.6, 0.9], 1.6, 1.4, c, { id: 'leg' + s });
    m.ball([0, 0, 7.6 + b], [4, 3.4, 4.4], c); m.ball([0, 1.8, 7 + b], [2.7, 2.2, 3.2], d, { id: 'belly' });
    m.ball([0, 0.6, 14 + b], [4.8, 4.4, 4.2], c, { id: 'head' }); eyes(m, 2, 4.6, 14.2 + b, 1.15, '#ffe95a', 1.2); m.ball([0, 4.8, 11.9 + b], [1.8, 0.5, 0.5], DARK, FLAT);
    for (const s of [-1, 1]) { m.limb([s * 3, 0, 17 + b], [s * 4.6, 0.6, 21.5 + b], 1.4, 0.5, d, { id: 'horn' + s }); m.limb([s * 4.4, 0, 14 + b], [s * 7.8, -0.6, 15.6 + b], 1.4, 0.4, c, { id: 'ear' + s }); const h = [s * 5.6, 2 + (s > 0 ? f * 4 : 0), 7 + b + (s > 0 ? max(0, -f) * 5 : 0) + p.charge * 4]; m.limb([s * 3.4, 0, 9.5 + b], h, 1.3, 1.4, c, { id: 'arm' + s }); }
    m.limb([0, -3, 5 + b], [p.wave(0) * 2.4, -8.5, 8 + b], 1, 0.7, c, { id: 'tail' });
    if (o.bomb) { m.ball([0, 1.5, 22.5 + b], 4, '#3a3a4a', { id: 'bomb' }); m.limb([0, 1.5, 26 + b], [1.6, 1.5, 28.4 + b], 0.7, 0.6, '#d8c8a0', { id: 'fuse' }); m.ball([1.8, 1.8, 29 + b], 1.3 + p.wave(0) * 0.4, '#ffcb3d', { flat: true, id: 'spark' }); }
    return m;
  },

  eye(o, p) {
    const m = new Model(), [c, w] = o.c, z = 13 + p.wave(0) * 1.3, g = p.charge * 0.8 + max(0, p.swing);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.5, k = p.wave(i * 1.3) * 1.4; m.limb([cos(a) * 3.4, sin(a) * 3.4, z - 4], [cos(a) * 4.4 + k, sin(a) * 4.4, z - 11.4], 1.3, 0.5, c, { id: 't' + i }); }
    m.ball([0, 0, z], 7.2, c); m.ball([0, 2.4, z], [5.7, 5.6, 5.6], w, { id: 'white' }); m.ball([0, 5.6 + g * 0.4, z], [3.2 + g * 0.4, 2.8, 3.4 + g * 0.4], c, { flat: true, id: 'iris' }); m.ball([0, 7.4 + g * 0.6, z], [1.3, 1.3, 2.2], DARK, FLAT); m.ball([-1.3, 8.2 + g * 0.4, z + 1.5], 0.7, WHITE, { flat: true, id: 'shine' });
    for (const x of [-4, 0, 4]) m.limb([x, 0, z + 6], [x * 1.4, -1, z + 10], 1.1, 0.5, c, { id: 'h' + x });
    return m;
  },

  ghost(o, p) {
    const m = new Model(), [c, d] = o.c, z = 7 + p.wave(0) * 1.2, f = max(0, p.swing);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5; m.limb([cos(a) * 3.6, sin(a) * 3.6 - 0.5, z], [cos(a) * 4 + p.wave(i * 1.5) * 1.2, sin(a) * 4 - 1.5, z - 5.4], 2.6, 0.7, c, { id: 'body' }); }
    m.limb([0, 0, z], [0, f, z + 7.5], 6.2, 5.2, c, { id: 'body' }); eyes(m, 2.2, 5.3 + f, z + 7.8, 1.4, d, 1.7); m.ball([0, 5.8 + f, z + 3.6], [1.5 + f, 0.7, 1.3 + f * 1.4 + p.charge], d, FLAT);
    for (const s of [-1, 1]) m.limb([s * 5, 1, z + 4], [s * 7.6, 4 + f * 3, z + 4 + f * 3 + p.charge * 4 + p.wave(s) * 0.8], 1.9, 1.3, c, { id: 'arm' + s });
    return m;
  },

  mage(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.wave(0) * 0.7 + 1, f = p.swing;
    m.limb([0, 0, 2 + b], [0, 0, 10 + b], 5.4, 3.2, c); m.ball([0, 0, 1.7 + b], [5.9, 5.4, 1.2], g, { id: 'hem' });
    m.ball([0, 0, 14.4 + b], [4.9, 4.7, 4.9], c, { id: 'hood' }); m.limb([0, -1.5, 17 + b], [0, -4.4, 20 + b], 3, 0.8, c, { id: 'hood' }); m.ball([0, 2.4, 14 + b], [3.5, 2.8, 3.5], '#1a1228', { flat: true, id: 'void' }); eyes(m, 1.5, 5, 14.4 + b, 1, g, 1);
    for (const s of [-1, 1]) { const h = [s * 6, 2.6 + max(0, f) * 3, 8.6 + b + p.charge * 5 + Math.abs(f) * 4]; m.limb([s * 3.2, 0, 10 + b], h, 1.8, 2.2, c, { id: 'arm' + s }); m.ball([h[0], h[1] + 1.4, h[2] + 0.4], 1.4 + (p.charge + Math.abs(f)) * 0.9, g, { flat: true, id: 'orb' + s }); }
    if (o.crown) for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + 0.45; m.limb([cos(a) * 4.2, sin(a) * 4.2, 17.6 + b], [cos(a) * 5, sin(a) * 5, 22.6 + b], 1.1, 0.4, g, { id: 'ice' + i }); }
    return m;
  },

  knight(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.bob * 0.7, f = p.swing;
    for (const s of [-1, 1]) { m.limb([s * 2.3, 0, 6 + b], [s * 2.6, s * p.step * 2.6, 1.2], 1.9, 1.8, c, { id: 'leg' + s }); m.ball([s * 2.6, 1 + s * p.step * 2.6, 1], [1.9, 2.6, 1.1], c, { id: 'leg' + s }); }
    m.limb([0, 0, 6.6 + b], [0, 0, 11.4 + b], 4.1, 5, c); m.limb([0, 3.6, 10 + b], [0, 4.4, 4.6 + b], 2.2, 2, g, { id: 'tabard' });
    m.ball([0, 0, 16.8 + b], [4, 4, 4.3], c, { id: 'helm' }); m.ball([0, 3.5, 16.8 + b], [2.9, 1.2, 0.8], '#140e20', FLAT); eyes(m, 1.3, 4.6, 16.8 + b, 0.6, g, 1); m.limb([0, 0.6, 21 + b], [p.wave(0) * 0.8, -5.4, 20.4 + b], 1.7, 0.9, g, { id: 'plume' });
    for (const s of [-1, 1]) m.ball([s * 5, 0, 12.6 + b], [2.5, 2.6, 2.1], c, { id: 'pad' + s });
    const h = [6.4, 2 + f * 4, 8 + b + max(0, -f) * 7 + p.charge * 6]; m.limb([5, 0, 11.6 + b], h, 1.5, 1.6, c, { id: 'armR' }); m.limb(h, [h[0] + 0.8, h[1] + 2 + max(0, f) * 9, h[2] + 11 - max(0, f) * 8], 1.2, 0.7, '#d4dcea', { id: 'sword' }); m.ball(h, [2.3, 1.2, 0.9], g, { id: 'guard' });
    m.limb([-5, 0, 11.6 + b], [-6, 3, 8.6 + b], 1.5, 1.4, c, { id: 'armL' }); m.ball([-6, 5, 8.4 + b], [3.8, 1.2, 4.6], g, { id: 'shield' }); m.ball([-6, 6, 8.4 + b], [1.3, 0.7, 1.5], c, { id: 'boss' });
    return m;
  },

  tome(o, p) {
    const m = new Model(), [c, pg] = o.c, z = 11 + p.wave(0) * 1.4, open = 0.55 + 0.28 * sin(p.phase) + max(0, p.swing) * 0.5;
    for (const s of [-1, 1]) {
      const at = (u, v, h) => { const a = open - 0.2; return [s * (u * cos(a) - h * sin(a) * 0.6), v, z + u * sin(a) + h]; };
      for (let u = 0.6; u <= 8.4; u += 1.3) for (let v = -5.6; v <= 5.7; v += 1.4) { m.ball(at(u, v, 0), [1.2, 1.2, 0.8], c, { id: 'cover' + s }); if (u < 8 && Math.abs(v) < 5) m.ball(at(u, v, 1.5), [1.1, 1.1, 0.9], pg, { id: 'page' + s }); }
      m.ball(at(4, 1, 2.6), [1.2, 1.3, 0.7], c, { flat: true, id: 'rune' }); m.ball(at(4, -2.4, 2.6), [1.6, 0.5, 0.6], c, { flat: true, id: 'rune' });
    }
    m.limb([0, -5.6, z - 0.6], [0, 5.8, z - 0.6], 1.3, 1.3, c, { id: 'spine' }); eyes(m, 1.9, 6.8, z + 1.4, 1.15, c === '#2c2448' ? '#d8a8ff' : '#ffe04a', 1.3);
    return m;
  },

  drake(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.bob, f = p.swing, fl = sin(p.phase);
    for (const [x, y, s] of [[-3.2, 3.4, 1], [3.2, 3.4, -1], [-3.4, -4, -1], [3.4, -4, 1]]) m.limb([x, y, 5.6 + b], [x * 1.15, y + 0.6 + s * p.step * 2.6, 1.1], 2, 1.5, c, { id: 'leg' + x + y });
    m.limb([0, -4.5, 7.4 + b], [0, 3.6, 8.4 + b], 4.8, 4.8, c); m.limb([0, -3, 5.6 + b], [0, 5, 7 + b], 3.4, 3.6, g, { id: 'belly' });
    const h = [0, 9.4 + f * 3, 16.4 + b - max(0, f) * 3 + p.charge * 2]; m.limb([0, 4.4, 10.5 + b], h, 3.4, 2.8, c, { id: 'neck' }); m.ball(h, [3.8, 4, 3.4], c, { id: 'head' }); m.limb([0, h[1] + 2.6, h[2] - 0.8], [0, h[1] + 6.4, h[2] - 1.5], 2.3, 1.6, c, { id: 'head' }); eyes(m, 2.6, h[1] + 2.9, h[2] + 0.9, 0.95, '#fff27a', 1.2); if (p.charge || f > 0) m.ball([0, h[1] + 7.6, h[2] - 1.6], 1.8, g, { flat: true, id: 'fire' });
    for (const s of [-1, 1]) {
      m.limb([s * 2, h[1] - 1.6, h[2] + 2.4], [s * 3.4, h[1] - 5.4, h[2] + 6.4], 1.3, 0.5, g, { id: 'horn' + s });
      const e = [s * 15.5, -5, 17 + b + fl * 4], q = [s * 8, -1.4, 17.5 + b + fl * 2.4]; m.limb([s * 3.4, 0, 12 + b], q, 1.6, 1.2, c, { id: 'w' + s }); m.limb(q, e, 1.2, 0.6, c, { id: 'w' + s });
      for (const k of [0, 0.3, 0.6, 0.9]) { const a = q.map((v, i) => v + (e[i] - v) * k); m.limb(a, [a[0] - s * 1.6, a[1] - 4.6 + k * 2, a[2] - 6.6 + k * 3.4], 2, 0.8, g, { id: 'mem' + s }); }
      m.limb(q, [s * 4.4, -3, 11 + b], 2, 1.6, g, { id: 'mem' + s });
    }
    m.limb([0, -8, 7.4 + b], [p.wave(0) * 3, -15.5, 4.6 + b], 3.2, 1, c, { id: 'tail' }); m.ball([p.wave(0) * 3.3, -17, 5.2 + b], [2, 2, 2], g, { id: 'tip' }); for (const y of [-6, -2.4, 1.2]) m.limb([0, y, 12 + b], [0, y - 1.6, 16 + b], 1.2, 0.4, g, { id: 'sp' + y });
    return m;
  },

  ent(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.bob * 0.7, f = p.swing;
    for (const [x, y, s] of [[-4, 0, 1], [4, 0, -1], [0, -3, 0]]) m.limb([x * 0.6, y * 0.4, 5 + b], [x * 1.3, y + s * p.step * 2.6, 0.9], 2.6, 1.6, c, { id: 'leg' + x });
    m.limb([0, 0, 4.6 + b], [0, 0, 16 + b], 5, 4.4, c); eyes(m, 2, 4.5, 13.4 + b, 1.2, g, 1.1); m.ball([0, 5, 9.6 + b], [2.1, 0.7, 1 + max(0, f) + p.charge], '#23141c', FLAT);
    for (const s of [-1, 1]) { const h = [s * (10.6 - max(0, f) * 3), 2 + max(0, f) * 6 - s * p.step * 1.6, 6.6 + b + max(0, -f) * 9 + p.charge * 7]; m.limb([s * 4, 0, 13 + b], h, 2, 1.7, c, { id: 'arm' + s }); for (const q of [-1, 0, 1]) m.limb(h, [h[0] + q * 1.6, h[1] + 1.8, h[2] - 3], 0.9, 0.5, c, { id: 'arm' + s }); m.ball([s * 6.2, 0, 14.8 + b], [2.6, 2.4, 1.7], g, { id: 'lf' + s }); }
    for (const [x, y, z, r] of [[0, 0, 20, 5.6], [-5, 0.6, 18.6, 4], [5, 0, 19, 4.2], [0, -4, 19, 4.2], [1.6, 2.6, 23.4, 3.4]]) m.ball([x + p.wave(x) * 0.4, y, z + b], [r, r, r * 0.86], g, { id: 'leaf' + x });
    return m;
  },

  peddler(o, p) {
    const m = new Model(), [c, g] = o.c, b = p.bob * 0.7;
    for (const s of [-1, 1]) m.ball([s * 2.2, 0.8 + s * p.step * 2, 1], [1.7, 2.3, 1.1], '#4a3428', { id: 'boot' + s });
    m.limb([0, 0, 2.6], [0, 0, 9.4 + b], 5, 3.6, c); m.ball([0, -5.6, 11 + b], [6.2, 3.8, 7], '#8a5a34', { id: 'pack' }); m.limb([-6, -5.6, 17.6 + b], [6, -5.6, 17.6 + b], 1.8, 1.8, '#d8b088', { id: 'roll' }); m.ball([3.6, -2.4, 9 + b], 1.8, g, { flat: true, id: 'lamp' });
    m.ball([0, 0.6, 13.4 + b], [4.1, 3.9, 3.8], '#3a3a4c', { id: 'head' }); m.limb([0, 3.6, 12.8 + b], [0, 8, 11.6 + b], 1.4, 0.5, g, { id: 'beak' }); eyes(m, 2, 4, 14.2 + b, 0.95, WHITE, 1.1); m.ball([0, 0, 16.4 + b], [6.6, 6.4, 1], c, { id: 'brim' }); m.limb([0, 0, 17 + b], [0, -0.6, 20.4 + b], 3.8, 2.6, c, { id: 'hat' }); m.ball([0, 0, 17.4 + b], [4, 3.9, 0.9], g, { id: 'band' });
    for (const s of [-1, 1]) m.limb([s * 3.6, 0.4, 9 + b], [s * 5.2, 3 + s * p.wave(0), 7.4 + b], 1.6, 1.3, c, { id: 'arm' + s });
    return m;
  },
  thief(o, p) { const m = B.imp({ c: o.c }, p); m.ball([0, -4.6, 9.5 + p.bob], [4.4, 3.8, 4.8], '#b8863a', { id: 'sack' }); return m; },

  mimic(o, p) {
    const m = new Model(), [c, g] = o.c, j = 0.25 + max(0, p.swing) * 0.6 + p.charge * 0.5 + p.bob * 0.12, h = p.walk ? p.bob * 3 : 0;
    const box = (z0, col, tag, tilt) => { for (let x = -6; x <= 6; x += 2) for (let y = -4; y <= 4; y += 2) for (let z = 0; z <= 4; z += 2) { const yy = y + 4; m.ball([x, -4 + yy * cos(tilt) - z * sin(tilt), z0 + yy * sin(tilt) + z * cos(tilt) + h], 1.7, Math.abs(x) === 6 || (z === 4 && tag === 'lid') ? g : col, { id: tag }); } };
    box(2, c, 'box', 0); box(8.6, c, 'lid', j);
    for (let x = -4; x <= 4; x += 2) m.limb([x, 4.8, 7.4 + h], [x, 5.4, 9.6 + h], 0.9, 0.4, WHITE, { id: 'teeth' }); eyes(m, 2.6, 6 * cos(j), 11.6 + 8 * sin(j) + h, 1.4, '#ffe04a', 1.1); m.limb([0, 3, 7.6 + h], [p.wave(0) * 2, 8.5, 5 + h], 1.6, 1, '#d84a6a', { id: 'tongue' });
    return m;
  },

  giant(o, p) {
    const m = new Model(), [c, s] = o.c, b = p.bob * 1.2;
    m.ball([0, -1, 8 + b * 0.5], [10, 8, 8 + b * 0.6], c); m.ball([0, 4, 7.4 + b * 0.5], [6.6, 4.6, 5.6 + b * 0.6], s, { id: 'belly' }); m.ball([0, 2.6, 17.6 + b], [5.6, 5, 4.6], s, { id: 'head' }); m.ball([0, 0.4, 20 + b], [6, 5.2, 3.2], '#5a4030', { id: 'hair' }); m.ball([0, 7, 14.8 + b], [3.6, 1.8, 2.2], '#5a4030', { id: 'beard' });
    for (const q of [-1, 1]) { m.ball([q * 2.2, 7.4, 17.8 + b], [1.3, 0.5, 0.45], DARK, FLAT); m.limb([q * 8.6, 1, 12 + b], [q * 7, 6.6, 6.6], 2.8, 2.4, s, { id: 'arm' + q }); m.limb([q * 4.4, 5, 2.4], [q * 5.4, 10, 2.2], 2.8, 2.6, '#4a3428', { id: 'leg' + q }); }
    return m;
  }
};

/** Kinds whose art floats: the engine lets them cross rocks and water. */
export const HOVER = new Set(['bat', 'wisp', 'eye', 'ghost', 'tome']);

/** Build one frame: creature pose plus the whole-body motion of the animation. */
export function build(o, anim, t) {
  const p = pose({ anim, t }), m = B[o.kind](o, p), k = o.size || 1;
  if (k !== 1) m.move({ scale: [k, k, k] });
  if (p.hit) m.move({ rot: rx(-max(0, p.swing) * 0.16 + max(0, -p.swing) * 0.12), off: [0, p.swing * 1.6, 0] });
  if (p.charge) m.move({ scale: [1 + 0.05 * p.wave(0), 1, 1 - 0.07 * p.charge] });
  if (anim === 'Hurt') m.move({ rot: rx(0.28 * (1 - t)), off: [0, -2.4 * (1 - t), 0], scale: [1.06, 1, 0.92] });
  if (anim === 'Faint') { const q = Math.min(1, t * 1.25); m.move({ rot: rx(q * 1.35), scale: [1, 1, 1], off: [0, -q * 3, HOVER.has(o.kind) ? -q * 3 : 0] }); const s = t > 0.8 ? 0.75 : 1; if (s !== 1) m.move({ scale: [s, s, s] }); }
  return m;
}
export { ry, rz };
