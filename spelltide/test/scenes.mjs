// Visits the screens a short run rarely reaches: menus, rift, shop, final boss. usage: node test/scenes.mjs [portrait|landscape] [screenshot folder]
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = createRequire('/')(process.env.PLAYWRIGHT || 'playwright')); }
const [orient = 'portrait', dir = 'scenes'] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(), page = await (await b.newContext({ viewport: orient === 'portrait' ? { width: 390, height: 844 } : { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
const errs = new Set(); page.on('pageerror', e => errs.add((e.stack || e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error') errs.add(m.text().slice(0, 400)); });
const shot = n => page.screenshot({ path: path.join(dir, `${orient}-${n}.png`) }), wait = ms => page.waitForTimeout(ms), run = f => page.evaluate(f);
await page.goto('file://' + path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html'));
await page.waitForSelector('#scr-menu:not(.hidden)', { timeout: 9000 });
for (const id of ['how', 'set', 'credits']) { await page.tap('#st-' + id); await wait(250); await shot(id); await page.tap('#info-close'); }
await run(() => { G.DB.save.coins = 900; }); await page.tap('#st-tower'); await wait(400); await shot('tower');
await run(() => { const b = [...document.querySelectorAll('#scr-upgrades button')].find(b => !b.disabled && /\d/.test(b.textContent)); b?.click(); }); await wait(200); await shot('tower-buy');
const coins = await run(() => G.DB.save.coins); if (coins >= 900) errs.add('tower purchase did not spend stardust');
await run(() => { G.UI.hideAll?.(); G.Menu.open(); }); await page.tap('#st-start'); await wait(600);
await run(() => { G.Game.player.constructor.prototype.hurt = () => {}; G.Game.testSpeed(4); setInterval(() => { if (G.Game.state === 'levelup') document.querySelector('#cards .card')?.click(); }, 200); });
await run(() => { G.MapObj.debugPlace('meowth', 20, 0); setTimeout(() => G.MapObj.pressE(G.Game.player), 150); }); await wait(300); await shot('shop'); await run(() => { [...document.querySelectorAll('#pick-foot .btn')].pop()?.click(); });
await run(() => G.Rift.debugArena()); await wait(1500); await shot('rift'); await run(() => document.querySelector('#rift-intro-enter')?.click()); await wait(1500); await shot('rift2');
await run(() => { G.Rift.close?.(); G.Judgment.debugStart(); }); for (let i = 1; i < 6; i++) { await wait(900); await shot('finale' + i); }
await wait(5000); await shot('finale-late');
console.log(await run(() => JSON.stringify({ state: G.Game.state, judge: G.Judgment.active, open: [...document.querySelectorAll('.scr:not(.hidden)')].map(e => e.id) })));
await run(() => { delete G.Game.player.constructor.prototype.hurt; G.Game.player.dead = false; G.Game.togglePause(); }); await wait(300); await shot('pause');
await page.tap('#btn-quit'); await wait(600); await shot('over');
for (const e of errs) console.log('ERROR', e);
await b.close(); process.exit(errs.size ? 1 : 0);
