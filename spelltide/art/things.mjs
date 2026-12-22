// Items, map objects and interface icons, drawn with the same renderer as the creatures.
import { Model, draw, rx, rz, ry } from './render.mjs';
import { ITEMS } from '../src/items.mjs';

const { sin, cos, PI } = Math, TAU = 2 * PI, W = '#ffffff', GOLD = '#ffcb3d', WOOD = '#8a5a34', STONE = '#8f8a9c', DARK = '#241c34';
const L = { flat: true, id: 'lit' };
const ring = (m, r, w, c, o = {}, z = 0, tilt = 0) => { const n = Math.ceil(r * 5); for (let i = 0; i < n; i++) { const a = i / n * TAU; m.ball([cos(a) * r, sin(a) * r * sin(tilt), z + sin(a) * r * cos(tilt)], w, c, { id: 'ring', ...o }); } return m; };
const box = (m, [x0, y0, z0], [x1, y1, z1], c, o = {}, s = 1.6) => { for (let x = x0; x <= x1 + 0.01; x += s) for (let y = y0; y <= y1 + 0.01; y += s) for (let z = z0; z <= z1 + 0.01; z += s) if (x === x0 || x + s > x1 || y === y0 || y + s > y1 || z === z0 || z + s > z1) m.ball([x, y, z], s * 1.05, c, { id: 'box', ...o }); return m; };

// Item shapes: front view, centred on z = 10, about 20 units tall.
const S = {
  gem: (m, a, b) => { m.limb([0, 0, 13], [0, 0, 5], 7, 1.4, a); m.ball([0, 0, 13.4], [7, 5, 3.4], a); m.ball([-2.4, 4, 14.6], [2, 1.4, 1.6], b, L); m.ball([1.8, 5, 10], [0.9, 1, 2.6], b, L); },
  crystal: (m, a, b) => { m.limb([0, 0, 3], [0, 0, 19], 3.4, 1, a); m.limb([-3, 1, 3], [-7, 1, 13], 2.6, 0.8, b, { id: 'c2' }); m.limb([3, 1, 3], [7, 1, 14], 2.6, 0.8, a, { id: 'c3' }); m.limb([-0.9, 3.4, 8], [-0.9, 2.4, 14], 0.7, 0.5, W, L); },
  orb: (m, a, b) => { m.ball([0, 0, 10], 7.6, a); m.ball([-2.6, 6.4, 12.8], [2.2, 1.6, 2], b, L); m.ball([2, 6.6, 7.6], [1.2, 1, 1], b, L); ring(m, 8.4, 0.9, GOLD, { id: 'or' }, 3.4, 1.2); },
  potion: (m, a, b) => { m.ball([0, 0, 7.6], [7.2, 6.4, 6.4], a); m.limb([0, 0, 13], [0, 0, 16.4], 2.6, 2.6, '#cfe0ee', { id: 'neck' }); m.ball([0, 0, 18.4], [2.8, 2.8, 1.7], WOOD, { id: 'cork' }); m.ball([-2.6, 5.4, 10], [1.6, 1.2, 2], b, L); m.ball([2.4, 6, 6], 0.9, b, L); },
  heart: (m, a, b) => { for (const s of [-1, 1]) m.limb([s * 3.4, 0, 13.4], [0, 0, 4.6], 4.6, 1.4, a, { id: 'h' }); m.ball([-4, 4, 14.6], [1.6, 1.2, 1.6], W, L); m.limb([0, 3, 17], [0, 1, 21], 2.4, 0.7, b, L); },
  rune: (m, a, b) => { for (let z = 4; z <= 17; z += 1.6) m.ball([0, 0, z], [6.6 - Math.abs(z - 10) * 0.25, 2.6, 2], STONE, { id: 'slab' }); m.limb([-2.4, 3.4, 6], [-2.4, 3.4, 15], 0.9, 0.9, a, L); m.limb([-2.4, 3.4, 15], [2.6, 3.4, 11.4], 0.9, 0.9, a, L); m.limb([2.6, 3.4, 11.4], [-2.4, 3.4, 9], 0.9, 0.9, a, L); m.ball([2.4, 3.6, 6], 1, b, L); },
  crown: (m, a, b) => { ring(m, 7, 1.6, a, { id: 'cr' }, 6, PI / 2); for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + PI / 2; m.limb([cos(q) * 7, sin(q) * 7, 7], [cos(q) * 7.8, sin(q) * 7.8, 14.5], 2, 0.6, a, { id: 'cr' }); m.ball([cos(q) * 7.8, sin(q) * 7.8, 15.4], 1.1, b, L); } },
  glove: (m, a, b) => { m.limb([0, 0, 3], [0, 0, 7], 4.4, 4, b, { id: 'cuff' }); m.ball([0, 0, 11.4], [5.6, 4, 5], a); for (const x of [-4, -1.4, 1.4, 4]) m.limb([x, 1, 14], [x * 1.05, 2, 18], 1.6, 1.4, a, { id: 'f' + x }); m.limb([5, 1, 9], [8, 2, 12.6], 1.8, 1.5, a, { id: 'th' }); },
  scarf: (m, a, b) => { ring(m, 6.2, 2.5, a, { id: 's' }, 13, PI / 2.6); m.limb([4.6, 4, 10], [6.8, 4, 2], 2.4, 2.8, a, { id: 't1' }); m.limb([2.6, 5, 10], [1.4, 5, 4], 2.2, 2.5, a, { id: 't2' }); m.limb([4.6, 6.6, 3.4], [8.4, 6, 3.2], 0.8, 0.8, b, L); m.limb([-0.6, 7.2, 5], [3.2, 7.2, 5], 0.8, 0.8, b, L); },
  belt: (m, a, b) => { ring(m, 8, 2, a, { id: 'b' }, 10, PI / 2.5); for (const [x, z] of [[-3, 8], [3, 8], [-3, 3], [3, 3]]) m.ball([x, 9, z + 1], 1, b, { id: 'bk' }); m.limb([-3, 9, 9], [3, 9, 9], 1, 1, b, { id: 'bk' }); m.limb([-3, 9, 4], [3, 9, 4], 1, 1, b, { id: 'bk' }); m.limb([-3, 9, 4], [-3, 9, 9], 1, 1, b, { id: 'bk' }); m.limb([3, 9, 4], [3, 9, 9], 1, 1, b, { id: 'bk' }); },
  robe: (m, a, b) => { m.limb([0, 0, 15], [0, 0, 3], 3.4, 7, a); for (const s of [-1, 1]) m.limb([s * 3, 0, 15], [s * 8.4, 1, 8], 2.4, 2.8, a, { id: 'sl' + s }); m.limb([0, 4, 14], [0, 7, 3.4], 0.9, 0.9, b, L); ring(m, 3, 1, b, { id: 'col' }, 17, PI / 2.4); },
  book: (m, a, b) => { for (let z = 4; z <= 17; z += 1.5) for (let x = -5.4; x <= 5.5; x += 1.5) { m.ball([x, 1.6, z], 1.2, a, { id: 'cv' }); if (x > -4) m.ball([x + 0.8, -1, z - 0.4], 1.1, b, { id: 'pg' }); } m.limb([-6, 0, 4], [-6, 0, 17], 1.7, 1.7, a, { id: 'sp' }); m.ball([0.4, 2.9, 10.6], [2.6, 0.8, 2.6], GOLD, { id: 'em' }); m.ball([0.4, 3.6, 10.6], 1.2, '#4b9bff', L); },
  star: (m, a, b) => { for (let i = 0; i < 5; i++) { const q = PI / 2 + i * TAU / 5; m.limb([0, 0, 10.4], [cos(q) * 9, 0, 10.4 + sin(q) * 9], 3.8, 0.7, a, { id: 'st' }); } m.ball([-1.4, 3.6, 12.4], [1.3, 0.8, 1.6], b, L); },
  hourglass: (m, a, b) => { for (const z of [2.6, 18]) m.ball([0, 0, z], [6.4, 5, 1.6], a, { id: 'e' + z }); m.limb([0, 0, 16], [0, 0, 10.4], 4.6, 1.2, '#dcecff', { id: 'gl' }); m.limb([0, 0, 4.6], [0, 0, 10], 4.6, 1.2, b, { id: 'gl2' }); for (const s of [-1, 1]) m.limb([s * 5.6, 0, 3], [s * 5.6, 0, 18], 0.9, 0.9, a, { id: 'p' + s }); },
  feather: (m, a, b) => { for (let i = 0; i <= 12; i++) { const k = i / 12; m.ball([-4 + k * 9, 0, 5 + k * 13], [3.6 * sin(0.5 + k * 2.4) + 0.5, 1, 2.2], k > 0.72 ? b : a, { rot: ry(-0.6), id: 'fe' }); } m.limb([-7, 1.4, 1.6], [4, 1.4, 17], 0.6, 0.5, '#8a7a90', { id: 'qu' }); },
  ring: (m, a, b) => { ring(m, 5.8, 1.6, a, { id: 'rg' }, 7.6, 0.25); m.ball([0, 0.6, 15.6], [3.4, 2.8, 3], b, { id: 'gm' }); m.ball([-1, 3, 16.8], 0.9, W, L); },
  bread: (m, a, b) => { m.limb([-5, 0, 8], [5, 0, 10], 5, 5, a); for (const x of [-4, 0, 4]) m.limb([x - 1.4, 3.6, 13], [x + 1.4, 5, 10.4], 0.9, 0.9, b, { id: 'cut' }); },
  helm: (m, a, b) => { m.ball([0, 0, 9.6], [7, 6.4, 7], a); m.ball([0, 5, 6], [4.4, 2.6, 2.4], DARK, { flat: true, id: 'fc' }); m.limb([0, 6.6, 12], [0, 7.4, 4.4], 1.2, 1, a, { id: 'ns' }); for (const [x, z, q] of [[0, 16, 0], [-5, 14, -1], [5, 14, 1]]) m.limb([x, 0, z], [x + q * 2.6, 0, z + 5], 1.7, 0.4, b, { id: 'sp' + x }); },
  coin: (m, a, b) => { m.ball([0, 0, 10], [8, 2.4, 8], a); ring(m, 6.4, 0.8, '#d8962c', { id: 'rm' }, 10, 0.0); m.limb([0, 2.8, 7], [0, 2.8, 13], 1.3, 1.3, b, { id: 'mk' }); m.limb([-2.4, 2.8, 10], [2.4, 2.8, 10], 1.1, 1.1, b, { id: 'mk' }); },
  hat: (m, a, b) => { m.ball([0, 0, 5], [10, 8, 1.8], a); m.limb([0, 0, 6], [1, -1, 14], 5.4, 2.6, a, { id: 'ht' }); m.limb([1, -1, 14], [5, -1, 18], 2.6, 0.8, a, { id: 'ht' }); m.ball([0, 0.4, 7.4], [5.8, 5.4, 1.2], b, { id: 'bd' }); },
  wand: (m, a, b) => { m.limb([-7, 0, 2.6], [4, 0, 14], 1.7, 1.2, a); m.ball([5.4, 0, 15.6], 3, b, L); m.ball([4.6, 2.6, 16.8], 1, W, L); m.ball([-3.4, 0.6, 6.4], [2.2, 2, 1], GOLD, { rot: ry(-0.8), id: 'gd' }); },
  dagger: (m, a, b) => { m.limb([-6.4, 0, 3], [-3, 0, 6.6], 1.7, 1.5, WOOD, { id: 'hl' }); m.limb([-5, 0.4, 9.6], [0, 0.4, 4.4], 1.3, 1.3, b, { id: 'gd' }); m.limb([-1.6, 0, 8], [7, 0, 17], 2.3, 0.5, a, { id: 'bl' }); },
  candle: (m, a, b) => { m.ball([0, 0, 3], [6.6, 5.4, 1.4], GOLD, { id: 'ds' }); m.limb([0, 0, 4], [0, 0, 11.6], 3, 2.8, a); m.ball([-2, 2, 9], [1, 1, 2.4], a, { id: 'dr' }); m.limb([0, 0.6, 14.4], [0, 0, 19.6], 2, 0.5, b, L); m.ball([0, 2.4, 14.6], [0.9, 0.7, 1.4], W, L); },
  bomb: (m, a, b) => { m.ball([0, 0, 8.4], 7, a); m.ball([-2.4, 5.6, 11.4], [1.7, 1.2, 1.5], '#8a8aa0', L); m.limb([0, 0, 15.4], [3.6, 0, 18.4], 1.2, 0.8, WOOD, { id: 'fs' }); m.ball([4.4, 0.6, 19.4], 1.7, b, L); },
  root: (m, a, b) => { m.limb([0, 0, 12], [0.6, 0, 5], 4, 3, a); m.limb([-1.6, 0, 6], [-5, 0, 1.4], 1.9, 0.6, a, { id: 'l1' }); m.limb([1.8, 0, 6], [4.8, 0, 1], 1.9, 0.6, a, { id: 'l2' }); m.limb([3, 0, 9], [7.4, 0, 7], 1.4, 0.5, a, { id: 'l3' }); for (const q of [-1, 0, 1]) m.limb([0, 0, 14], [q * 5, 0, 19.6 - Math.abs(q) * 2], 1.6, 1.4, b, { id: 'lf' + q }); for (const s of [-1, 1]) m.ball([s * 1.6, 3.8, 10.6], 0.7, DARK, L); },
  charm: (m, a, b) => { m.ball([0, 0, 8.4], [6.4, 3.4, 6.4], a); ring(m, 6.4, 1.1, GOLD, { id: 'fr' }, 8.4, 0.05); m.ball([-1.8, 3.2, 10.6], [1.6, 0.9, 1.8], b, L); m.ball([1.8, 3.2, 6.4], 0.9, b, L); ring(m, 2, 0.8, GOLD, { id: 'lp' }, 17, 0.2); },
  bowl: (m, a, b) => { m.limb([0, 0, 4], [0, 0, 9], 4, 7.6, a); m.ball([0, 0, 11.4], [7.4, 6.8, 1.4], b, { id: 'st' }); m.ball([-2, 1, 12.6], [1.6, 1.4, 0.8], '#ffd88a', { id: 'x' }); m.ball([2.6, 0, 12.6], [1.4, 1.4, 0.8], '#5fcb6a', { id: 'y' }); m.limb([1, -2, 15], [2.4, -2, 19.4], 0.8, 0.4, '#e8e8f4', L); },
  boot: (m, a, b) => { m.limb([-2, 0, 15], [-2, 0, 5], 3.7, 3.6, a); m.limb([-2, 0, 4.4], [5, 0, 3.8], 3.6, 3, a, { id: 'ft' }); m.ball([-2, 0, 16], [4.4, 4, 1.7], b, { id: 'cf' }); m.limb([-5, -1, 9], [-9.6, -2, 14], 1.8, 0.5, W, { id: 'wg' }); m.limb([-5, -1, 7], [-9.6, -2, 9.6], 1.5, 0.5, W, { id: 'wg' }); },
  pouch: (m, a, b) => { m.ball([0, 0, 7.4], [7.2, 6, 6.4], a); m.ball([0, 0, 13.4], [3.2, 3, 1.4], GOLD, { id: 'tie' }); m.limb([0, 0, 14.6], [0, 0, 17], 2.6, 4, a, { id: 'top' }); m.ball([0, 6, 7.6], [2.8, 0.8, 2.8], b, { id: 'mk' }); },
  claw: (m, a, b) => { for (let i = 0; i < 3; i++) { const x = -5 + i * 5; let p = [x, 0, 4]; for (let k = 0; k <= 10; k++) { const q = k / 10; m.ball([x + 3.4 * q * q, 0, 4 + q * 14], 2.4 * (1 - q) + 0.4, k > 6 ? b : a, { id: 'cl' + i }); } } m.limb([-6, 0, 4], [6, 0, 4], 2.4, 2.4, '#8a5a34', { id: 'pw' }); },
  shield: (m, a, b) => { for (let i = 0; i <= 12; i++) { const k = i / 12; m.ball([0, 0, 17 - k * 14.6], [7.4 * Math.sqrt(1 - k * k * 0.98), 2.4, 1.6], a, { id: 'sh' }); } m.limb([0, 2.6, 16], [0, 2.6, 5], 1.4, 1, b, { id: 'x' }); m.limb([-5.4, 2.4, 11.6], [5.4, 2.4, 11.6], 1.3, 1.3, b, { id: 'x' }); },
  key: (m, a, b) => { ring(m, 3.6, 1.4, a, { id: 'k' }, 15, 0.1); m.limb([0, 0, 11], [0, 0, 2], 1.4, 1.3, a, { id: 'k' }); m.limb([0, 0, 3], [4, 0, 3], 1.2, 1.2, a, { id: 'k' }); m.limb([0, 0, 6.4], [3.2, 0, 6.4], 1.2, 1.2, a, { id: 'k' }); m.ball([0, 0, 15], 1.3, b, L); },
  eye: (m, a, b) => { for (let i = 0; i <= 14; i++) { const x = -8.4 + i * 1.2; m.ball([x, 0, 10], [1.4, 2, 5.4 * Math.sqrt(Math.max(0.02, 1 - (x / 8.8) ** 2))], b, { id: 'wh' }); } m.ball([0, 1.6, 10], [3.8, 1.6, 4], a, { id: 'ir' }); m.ball([0, 3, 10], [1.2, 1, 2.6], DARK, L); m.ball([-1.6, 3.4, 11.8], 0.8, W, L); for (const x of [-5, 0, 5]) m.limb([x, 0, 15.4 - Math.abs(x) * 0.24], [x * 1.3, 0, 19], 0.9, 0.5, a, { id: 'la' + x }); },
  hammer: (m, a, b) => { m.limb([-6, 0, 2], [2.4, 0, 12.4], 1.5, 1.5, b, { id: 'hd' }); m.limb([-1.6, 0, 17], [7, 0, 9.4], 4, 4, a); m.limb([1.6, 2.6, 16.6], [5, 2.6, 13.4], 0.8, 0.8, GOLD, L); },
  spike: (m, a, b) => { m.ball([0, 0, 10], 5, a); for (let i = 0; i < 10; i++) { const q = i * TAU / 10; m.limb([cos(q) * 4, i % 2 ? 2.4 : -0.6, 10 + sin(q) * 4], [cos(q) * 9.4, i % 2 ? 3 : -0.6, 10 + sin(q) * 9.4], 1.6, 0.3, b, { id: 'k' + i }); } m.limb([0, 4, 10], [1, 9.4, 11], 1.7, 0.4, b, { id: 'kc' }); },
  moon: (m, a, b) => { for (let i = 0; i <= 26; i++) { const k = i / 26, q = PI * 0.28 + k * PI * 1.44; m.ball([cos(q) * 6 + 1.4, 0, 10 + sin(q) * 6.4], [0.5 + 3 * sin(k * PI), 0.5 + 2.4 * sin(k * PI), 0.5 + 3 * sin(k * PI)], a, { id: 'mo' }); } m.ball([4.4, 0, 11], 1.2, b, L); m.ball([-5, 2.6, 8.6], 0.9, b, L); }
};

// Map objects stand on the ground: origin at the feet.
const chest = (open, c, trim, glow) => m => {
  box(m, [-7, -4.4, 1.4], [7.4, 4.4, 6.2], c, { id: 'bx' }); for (const x of [-7, 0, 7.4]) m.limb([x, 5, 1.4], [x, 5, 7], 1.1, 1.1, trim, { id: 'tr' });
  if (open) { box(m, [-7, -6.6, 8], [7.4, -4.6, 14.4], c, { id: 'ld' }); m.ball([0, 0, 7.4], [6.2, 3.6, 1.3], glow, L); m.ball([-2.6, 1, 9], 1.2, W, L); m.ball([3, 0, 10.6], 0.9, glow, L); }
  else { for (let x = -7; x <= 7.5; x += 1.6) m.ball([x, 0, 8.4], [1.4, 5.6, 4], Math.abs(x) > 6 || Math.abs(x) < 1 ? trim : c, { id: 'ld' }); m.ball([0, 6, 7.4], [1.7, 1, 2], glow, L); }
};
const altar = (c, g, on) => m => { m.ball([0, 0, 1.6], [10, 7.4, 2], STONE, { id: 'b1' }); m.limb([0, 0, 3], [0, 0, 11], 5, 4, STONE, { id: 'b2' }); m.ball([0, 0, 12.6], [7.6, 6, 1.8], STONE, { id: 'b3' }); for (const z of [5, 8.6]) m.ball([0, 4.8, z], [1.6, 0.7, 1.2], on ? g : c, L); if (on) { m.limb([0, 0, 15.6], [0, -1, 24], 4.4, 0.8, g, L); m.ball([0, 3, 16.6], [2, 1.4, 2.6], W, L); } else m.ball([0, 0, 15.4], [2.6, 2.6, 2.6], c, { id: 'st' }); };
const O = {
  pokeball: chest(0, WOOD, GOLD, '#fff0a0'), 'pokeball-open': chest(1, WOOD, GOLD, GOLD), 'pokeball-free': chest(0, '#3f7ad0', '#e8ecff', '#ffffff'), 'pokeball-free-open': chest(1, '#3f7ad0', '#e8ecff', '#c9f6ff'),
  'pokeball-cursed': chest(0, '#5a2f6e', '#d83c5c', '#ff5f6d'), 'pokeball-cursed-open': chest(1, '#5a2f6e', '#d83c5c', '#ff8aa0'), 'gold-chest': chest(0, '#e8a82c', '#fff0a0', '#ffffff'),
  'altar-summon': altar('#6a5a9a', '#b46cff', 0), 'altar-summon-on': altar('#6a5a9a', '#c88aff', 1), 'altar-challenge': altar('#a03c48', '#ff4d5e', 0), 'altar-challenge-on': altar('#a03c48', '#ff6a4d', 1),
  goldrock: m => { m.ball([0, 0, 5], [9, 7, 6.6], STONE); m.ball([-4.6, 2, 4], [5, 4.6, 4.8], STONE, { id: 'r2' }); for (const [x, y, z, r] of [[2, 6, 7, 2.4], [-5, 6, 5.4, 1.8], [5.6, 4, 9, 1.7], [-1, 4, 11, 1.8]]) m.ball([x, y, z], r, GOLD, { id: 'g' + x }); },
  'goldrock-broken': m => { for (const [x, y, r] of [[-6, 0, 3], [0, 2, 2.4], [6, -1, 3.2], [2, -3, 2.2]]) m.ball([x, y, r * 0.6], [r, r, r * 0.8], STONE, { id: 'r' + x }); m.ball([-2, 4, 1], 1.1, GOLD, { id: 'g' }); },
  'price-tag': m => { m.limb([-5, 0, 10], [5, 0, 10], 4.6, 4.6, '#f4ead0', { id: 'tg' }); m.ball([-6.4, 4.4, 10], 1.2, DARK, L); m.ball([2, 4.2, 10], [2.6, 1, 2.6], GOLD, { id: 'cn' }); },
  arrow: m => { m.limb([0, 0, 19], [0, 0, 10], 2.4, 2.4, GOLD, { id: 'a' }); m.limb([0, 0, 2], [-6.4, 0, 9.4], 0.8, 2.2, GOLD, { id: 'a' }); m.limb([0, 0, 2], [6.4, 0, 9.4], 0.8, 2.2, GOLD, { id: 'a' }); m.limb([0, 0, 3], [0, 0, 10], 1.6, 4.4, GOLD, { id: 'a' }); },
  'meowth-stall': m => { box(m, [-12, 0, 1], [12, 5, 8], WOOD, { id: 'ct' }, 2); for (const s of [-1, 1]) m.limb([s * 12, 0, 2], [s * 12, 0, 22], 1.1, 1.1, '#6a4428', { id: 'p' + s }); for (let i = -6; i <= 6; i++) m.limb([i * 2.2, -5, 24], [i * 2.2, 6, 20.6], 1.5, 1.5, i % 2 ? '#3f6f5a' : '#f4ead0', { id: 'aw' + i }); S.potion; for (const [x, c] of [[-7, '#e8384c'], [-2, '#4b9bff'], [3, '#5fcb6a'], [8, GOLD]]) { m.ball([x, 3, 11], [1.9, 1.9, 2.2], c, { id: 'b' + x }); m.limb([x, 3, 13], [x, 3, 14.4], 0.8, 0.8, W, { id: 'n' + x }); } },
  'ditto-marker': chest(0, '#a86a34', GOLD, '#ff5f6d'), 'snorlax-marker': m => { m.ball([0, 0, 6], [9, 7, 7], '#6f8a72'); m.ball([0, 3, 12], [5, 4, 4], '#e0b896', { id: 'hd' }); for (const s of [-1, 1]) m.ball([s * 1.8, 6.6, 12], [1.2, 0.5, 0.5], DARK, L); }
};
// Interface icons.
const U = {
  gold: m => S.coin(m, GOLD, '#fff6d0'), stardust: m => { for (const [x, z, r] of [[0, 9, 1], [-6, 16, 0.5], [6, 15, 0.55]]) for (let i = 0; i < 4; i++) { const q = i * PI / 2; m.limb([x, 0, z], [x + cos(q) * 8 * r, 0, z + sin(q) * 8 * r], 2.4 * r, 0.4, '#c9a8ff', L); m.ball([x, 2, z], 1.7 * r, W, L); } },
  reroll: m => { for (let i = 0; i < 26; i++) { const q = 0.5 + i / 26 * TAU * 0.8; m.ball([cos(q) * 6.4, 0, 10 + sin(q) * 6.4], 1.7, '#8fd0ff', { id: 'a' }); } m.limb([4.4, 1, 12.6], [9.6, 1, 14.8], 2.8, 0.6, '#8fd0ff', { id: 'a' }); m.limb([5, 1, 14], [7.4, 1, 18], 2.4, 0.6, '#8fd0ff', { id: 'a' }); },
  skip: m => { for (const x of [6, -1.4]) { m.limb([x, 0, 16], [x - 5.6, 0, 10], 1.9, 1.9, '#d8dcf0', { id: 'a' }); m.limb([x, 0, 4], [x - 5.6, 0, 10], 1.9, 1.9, '#d8dcf0', { id: 'a' }); } },
  banish: m => { ring(m, 7, 1.7, '#ff5f6d', { id: 'r' }, 10, 0); m.limb([-4.8, 0, 14.8], [4.8, 0, 5.2], 1.7, 1.7, '#ff5f6d', { id: 'r' }); }
};
for (const [k, c] of Object.entries({ common: '#9aa8bd', uncommon: '#5fd08a', rare: '#5fb0ff', epic: '#c47bff', legendary: '#ffcb3d' })) U['rarity-' + k] = m => S.gem(m, c, W);

/** Trim a drawn frame to its content and centre it in a square of side n (bottom-aligned for map objects). */
function fit(f, n, bottom) {
  let l = 1e9, r = -1, t = 1e9, b = -1; f.px.forEach((c, i) => { if (c) { const x = i % f.S, y = (i / f.S) | 0; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } });
  const w = r - l + 1, h = b - t + 1; if (w > n || h > n) throw Error('Icon too large: ' + w + 'x' + h + ' > ' + n);
  const ox = (n - w) >> 1, oy = bottom ? n - h : (n - h) >> 1, px = new Array(n * n).fill(null);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[(oy + y) * n + ox + x] = f.px[(t + y) * f.S + l + x];
  return { w: n, h: n, px };
}
function render(fn, n, scale, front, bottom) {
  const m = new Model(); fn(m); if (front) m.move({ rot: rx(36 * PI / 180) });   // Tip the model back so the camera sees it face on.
  m.move({ scale: [scale, scale, scale] }); const S0 = n * 2 + 24;
  try { return fit(draw(m, 0, S0, S0 / 2, S0 * 0.72 | 0), n, bottom); } catch (e) { if (scale < 0.5) throw e; return render(fn, n, scale * 0.93, front, bottom); }
}
export function objects() {
  const o = {}; for (const [k, fn] of Object.entries(O)) { const n = k === 'meowth-stall' ? 48 : 32, flat = k === 'arrow' || k === 'price-tag'; o[k] = render(fn, n, 1.6, flat, !flat); o[k + '@2x'] = render(fn, n * 2, 3.2, flat, !flat); }
  return o;
}
export function items() { const o = {}; for (const [id, d] of Object.entries(ITEMS)) if (d) o[id] = render(m => S[d[1]](m, d[2], d[3]), 32, 1.5, true); return o; }
export function ui() { const o = {}; for (const [id, fn] of Object.entries(U)) o[id] = render(fn, 32, 1.5, true); return o; }
export { rz };
