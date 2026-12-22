// Headless playtest: opens the built page, starts a run and lets a simple bot steer while the clock runs fast.
// usage: node test/run.mjs [wizard 1-4] [minutes] [portrait|landscape] [speed] [screenshot folder] [place id]
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire('/')(process.env.PLAYWRIGHT || 'playwright')); }
const [wiz = '1', mins = '4', orient = 'portrait', speed = '8', shots = '', place = ''] = process.argv.slice(2);
const page0 = 'file://' + path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html');
const b = await chromium.launch(), ctx = await b.newContext({ viewport: orient === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: +process.env.DSF || 1 });
const page = await ctx.newPage(), errs = new Map(), note = m => errs.set(m, (errs.get(m) || 0) + 1);
page.on('pageerror', e => note('pageerror ' + (e.stack || e).slice(0, 500))); page.on('console', m => { if (m.type() === 'error') note('console ' + m.text().slice(0, 500)); });
page.on('requestfailed', r => note('missing file ' + r.url().slice(-80)));
page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) note('network ' + r.url().slice(0, 120)); });
const shot = async n => { if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, `${orient}-${wiz}-${n}.png`) }); } };
const finish = async (code, msg) => { console.log(msg); for (const [m, n] of errs) console.log(n + 'x', m); await b.close(); process.exit(errs.size ? 1 : code); };
await page.goto(page0);
try { await page.waitForSelector('#scr-menu:not(.hidden)', { timeout: 9000 }); } catch { await shot('boot'); await finish(1, 'menu did not open'); }
await page.waitForTimeout(600); await shot('menu');
await page.tap(`#st-wizards button:nth-child(${wiz})`);
if (place) await page.evaluate(p => { G.DB.save.regions.best = Object.fromEntries(G.Regions.ALL.map(r => [r.id, 40])); G.Regions.select(p); }, place);
await page.tap('#st-start'); await page.waitForTimeout(700); await shot('start');
await page.evaluate(k => G.Game.testSpeed(k), +speed);
if (process.env.GOD) await page.evaluate(() => { G.Game.player.constructor.prototype.hurt = () => {}; });   // GOD=1 keeps the wizard alive to reach late screens.
const seen = {}, t0 = Date.now(); let last = null, nextShot = 30;
while (Date.now() - t0 < 75000) {
  last = await page.evaluate(() => {
    const g = G.Game, p = g.player, open = [...document.querySelectorAll('.scr:not(.hidden)')].map(e => e.id);
    const o = { state: g.state, t: g.st.time | 0, open, lvl: p?.level, hp: p?.hp | 0, max: p?.maxHp | 0, kills: p?.kills, dex: p?.dex, moves: p?.moves.map(m => m.name + m.lvl + (m.evolved ? '*' : '')).join(', '), items: p && Object.keys(p.items).length, foes: G.EnemyMgr.all().length, x: p?.x | 0, y: p?.y | 0 };
    if (g.state === 'playing' && p) {   // Steer away from the crowd and toward gems.
      let vx = 0, vy = 0; for (const e of G.EnemyMgr.all()) { const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) + 1; if (d < 170) { vx += dx / d / d * 90; vy += dy / d / d * 90; } }
      const a = g.st.time * 0.35; vx += Math.cos(a) * 0.55; vy += Math.sin(a) * 0.55; const n = Math.hypot(vx, vy) || 1; window.__v = [vx / n, vy / n]; if (!G.Touch.__bot) { G.Touch.__bot = 1; const old = G.Touch.vector; G.Touch.vector = () => window.__v || old(); }
    }
    return o;
  });
  for (const id of last.open) if (!seen[id]) { seen[id] = last.t || 1; await page.waitForTimeout(350); await shot(id); }
  if (last.state === 'levelup') await page.evaluate(() => { document.querySelector('#cards .card')?.click(); });
  else if (last.open.includes('scr-pick')) await page.evaluate(() => { const c = [...document.querySelectorAll('#pick-cards .card:not([disabled])')]; c[c.length * Math.random() | 0]?.click(); setTimeout(() => { const f = [...document.querySelectorAll('#pick-foot .btn:not([disabled])')]; (f.find(b => b.classList.contains('gold')) || f[0])?.click(); }, 120); });
  else if (last.open.includes('scr-bond')) await page.evaluate(() => { (document.querySelector('#bond-cards .card') || document.querySelector('#bond-skip'))?.click(); });
  else if (last.open.includes('scr-rift-intro')) await page.evaluate(() => document.querySelector('#rift-intro-enter').click());
  else if (last.state === 'over' || last.state === 'ui') break;
  if (last.t > nextShot) { await shot('t' + nextShot); nextShot += 60; }
  if (last.t > mins * 60) { await page.evaluate(() => G.Game.togglePause()); await page.waitForTimeout(300); await shot('pause'); await page.evaluate(() => document.querySelector('#btn-quit').click()); await page.waitForTimeout(500); await shot('over'); break; }
  if ([...errs.values()].some(n => n >= 3)) break;
  await page.waitForTimeout(110);
}
await finish(0, JSON.stringify(last) + '\nscreens ' + JSON.stringify(seen));
