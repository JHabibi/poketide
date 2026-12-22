// Builds Spelltide: an allow-list of PokéTide engine scripts plus the files in src/, packed into one HTML file.
// Nothing from assets/pokemon, assets/objects or assets/items is read: art comes from art/make.mjs.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { CAST, WIZARDS, ELEMENTS } from './art/cast.mjs';
import { ENGINE, PATCHES, CSS } from './engine.mjs';
import { rewrite, OVERRIDES, FRANCHISE } from './src/text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '..'), dist = path.join(here, 'dist');
const read = p => fs.readFileSync(p, 'utf8');

/** English catalog of the engine: run only its lang files in a sandbox and collect every registered string. */
function catalog() {
  const en = {};
  const self = {};
  const ctx = vm.createContext({ G: { I18n: { register: (l, v) => { if (l === 'en') Object.assign(en, v); }, add() {} }, L: k => k, U: { TYPE_COLOR: {}, TYPE_NAME: {} } }, self, window: self });
  const html = read(path.join(root, 'index.html'));
  for (const [, s] of html.matchAll(/<script[^>]+src="(js\/data\/(?:lang-|item-texts-en)[^"]+)"/g)) {
    try { vm.runInContext(read(path.join(root, s)), ctx); } catch (e) { if (process.argv.includes('--debug')) console.log('skipped', s, e.message); }
  }
  return en;
}

function engineSource(file) {
  let s = read(path.join(root, file));
  for (const [from, to] of PATCHES[file] || []) {
    if (from instanceof RegExp ? !from.test(s) : !s.includes(from)) throw Error(`Patch target not found in ${file}: ${String(from).slice(0, 80)}`);
    s = from instanceof RegExp ? s.replace(from, to) : s.replaceAll(from, () => to);
  }
  // Every asset path goes through G.asset, which serves the packed data URLs.
  return s.replace(/`(assets\/[^`]*)`/g, 'G.asset(`$1`)').replace(/(?<!")'(assets\/[^']*\.png)'/g, "G.asset('$1')");
}

const parts = [];
for (const e of ENGINE) parts.push(`/* ${e} */\n` + (e.startsWith('src/') ? read(path.join(here, e)) : engineSource(e)));
const code = parts.join('\n;\n');

// Keep only strings the packed code can ask for: literal keys and the dynamic prefixes ('item.' + id).
const all = Object.assign(catalog(), OVERRIDES), html0 = read(path.join(here, 'src/index.html')), used = {};
const lits = new Set([...(code + html0).matchAll(/['"`]([\w.-]{3,})['"`]/g)].map(m => m[1]));
const pre = [...lits].filter(k => k.endsWith('.')).concat([...code.matchAll(/'([\w-]+\.[\w.-]+)' ?\+|`([\w-]+\.[\w.-]+)\$\{/g)].map(m => m[1] || m[2])).concat([...code.matchAll(/`([\w.-]+\.)\$\{/g)].map(m => m[1]));
for (const [k, v] of Object.entries(all)) if (lits.has(k) || pre.some(p => k.startsWith(p))) used[k] = k in OVERRIDES ? OVERRIDES[k] : rewrite(v);
const left = Object.entries(used).filter(([, v]) => FRANCHISE.test(v));
if (left.length) { console.error('Franchise words left in', left.length, 'strings'); for (const [k, v] of left) console.error(' ', k, '=>', v.slice(0, 160)); if (!process.argv.includes('--loose')) process.exit(1); }

// Pack art, effect sheets and fonts.
const pack = {}, b64 = (f, mime) => `data:${mime};base64,` + fs.readFileSync(f).toString('base64');
const walk = (d, f = '') => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), f + e.name + '/') : [f + e.name]) : [];
for (const f of walk(path.join(here, 'art/out'))) if (f.endsWith('.png')) pack['assets/' + f] = b64(path.join(here, 'art/out', f), 'image/png');
for (const f of walk(path.join(root, 'assets/vfx'))) if (f.endsWith('.png') && f !== 's3-ball.png') pack['assets/vfx/' + f] = b64(path.join(root, 'assets/vfx', f), 'image/png');
let css = CSS.map(f => read(path.join(root, f))).join('\n') + '\n' + read(path.join(here, 'src/spelltide.css'));
css = css.replace(/url\((['"]?)\.\.\/(assets\/[^'")]+)\1\)/g, (m, q, f) => {
  if (/PixelifyPS/.test(f)) return `url("${b64(path.join(root, f), 'font/ttf')}")`;
  return pack[f] ? `url("${pack[f]}")` : 'none';
}).replace(/@font-face\s*{[^}]*src:\s*none[^}]*}/g, '');
css = (await transform(css, { loader: 'css', minify: true })).code;

const meta = read(path.join(here, 'art/out/meta.json'));
const head = `window.G={};G.PACK=${JSON.stringify(pack)};G.asset=p=>G.PACK[p]||p;G.PACK_META=${meta};G.CAST_DATA=${JSON.stringify({ CAST, WIZARDS, ELEMENTS })};G.EN=${JSON.stringify(used)};`;
const min = await transform(code, { loader: 'js', minify: !process.argv.includes('--debug'), legalComments: 'none', target: 'safari15', charset: 'utf8' });
const js = (head + '\n' + min.code).replace(/<\/script/gi, '<\\/script');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'index.html'), html0.replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('dist/index.html', (fs.statSync(path.join(dist, 'index.html')).size / 1048576).toFixed(2), 'MB,', Object.keys(used).length, 'strings,', Object.keys(pack).length, 'images');
