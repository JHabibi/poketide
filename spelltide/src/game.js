/* Spelltide's run loop. It drives the engine modules in the order js/game.js does, for one local player:
   no groups, duels, daily runs or uploads. States: ui, playing, levelup, choice, riftintro, paused, over. */
G.Game = (() => {
  const TICKET_DUST = 25, TICKET10_DUST = 100;   // Stardust for the engine's rare ticket drops.
  let cv, ctx, dpr = 1, w = 0, h = 0, state = 'ui', time = 0, last = 0, pl = null, region = null, regionLevel = 0;
  let pending = 0, deathT = 0, frameDt = 0, speedK = 1, epoch = 0, won = 0, bondDeferred = false, mapPaused = false, keyGuard = false;
  let flashT = 0, flashDur = 0.4, flashCol = '#fff', openItem = null, bonusDust = 0, errs = 0;
  const queue = [], st = { get time() { return time; } };

  function init() {
    cv = document.getElementById('game'); ctx = cv.getContext('2d');
    resize(); addEventListener('resize', resize);
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (cv.clientWidth !== w || cv.clientHeight !== h) resize(); }).observe(cv);
    G.Touch.init(cv);
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
    addEventListener('blur', () => autoPause());
    G.RunUI.wirePause(resume, quit);
    G.Settings.on(k => { if (k === 'battery') resize(); });
    G.Camera.setZoom(G.Settings.get('viewZoom') / 100, true);
    G.Settings.on((k, v) => { if (k === 'viewZoom') G.Camera.setZoom(v / 100, state !== 'playing'); });
    Backdrop.init();
    last = performance.now(); requestAnimationFrame(loop);
  }
  function resize() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1) * (G.Settings.get('battery') ? 0.75 : 1);
    w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    G.Camera.resize(w, h, dpr);
  }

  // Pausing.
  function autoPause() { G.Touch.reset(); if (state === 'playing') { state = 'paused'; G.RunUI.showPause(); } }
  function resume() { if (state !== 'paused' || document.hidden) return; state = 'playing'; G.UI.hideAll(); }
  function togglePause() { if (state === 'playing') { state = 'paused'; G.RunUI.showPause(); G.Audio.sfx('pause'); } else if (state === 'paused') resume(); }
  function toggleMap() {
    if (G.HudMap.open) { G.HudMap.closeBig(); if (state === 'paused' && mapPaused) state = 'playing'; mapPaused = false; return; }
    if (state !== 'playing' || !pl || !G.Settings.get('minimap')) return;
    state = 'paused'; mapPaused = true; G.Audio.sfx('pause'); G.HudMap.openBig();
  }

  // Run lifecycle.
  function startRun() {
    epoch++; const save = G.DB.save, old = pl, mon = G.DEX_BY[save.partner], perks = G.Upgrades.perks(G.Eco.lab(save));
    G.UI.hideAll(); G.UI.chrome(false);
    G.FX.clear(); G.FXStage3?.preload(); G.Projectiles.clear(); G.Combat.clearFields(); G.EnemyMgr.clear(); G.Pickups.clear();
    region = G.Regions.ensure(save).selected; regionLevel = 0;
    G.Spawner.reset(region); G.Rift.reset(); G.Judgment.reset(); G.Events.reset(); G.Weather.reset(); G.Path.clear(); G.Hazards.clear();
    G.World.reset(Math.floor(Math.random() * 1e6), region); G.World.setBiome(G.Tiles.REGION_BIOMES[region], true);
    time = 0; pending = 0; deathT = 0; won = 0; bonusDust = 0; bondDeferred = false; queue.length = 0; openItem = null; flashT = 0;
    G.World.setRegionTime(0);
    pl = new G.Player(mon, perks, false, { critical: true });
    G.Eco.resetRunCounters(pl);
    pl.mods.partner = { dmg: mon.atk - 1 }; pl.refreshStats(); pl.hp = pl.maxHp;
    G.RunStats.reset(); G.Balls.reset(); G.MapObj.reset(pl);
    pl.addMove(G.startMoveOf(mon.dex));
    pl.banned = new Set((save.pban && save.pban[mon.dex] || []).slice(0, perks.bans));
    if (perks.startMoves >= 2) {
      const pool = G.Moves.poolFor(mon).filter(id => !pl.hasMove(id) && !pl.banned.has(id) && G.Moves.BY_ID[id].kind !== 'buff');
      if (pool.length) pl.addMove(G.U.pick(pool));
      pl.setActive(0);
    }
    G.Camera.x = pl.x; G.Camera.y = pl.y; G.Camera.shake = 0;
    G.Sprites.preload([mon.dex], 8000, false);
    G.Audio.music(G.BIOME_MUSIC[0]);
    state = 'playing';
    if (old) old.disposeVisuals();
  }
  function quit() { if (state !== 'ui' && state !== 'over') endRun(false); }
  function endRun(dead, victory = false) {
    if (state === 'over' || !pl) return;
    G.Moves12Bridge?.clear(pl); G.RiftIntro.reset();
    G.Regions.record(region, pl.level);
    state = 'over'; G.Touch.reset();
    G.Audio.music(null); G.Audio.sfx(dead ? 'gameover' : 'back');
    const save = G.DB.save, judge = G.Judgment.summary();
    const r = G.Eco.settleRunRewards(save, pl, time, { region, evRegion: region, shinies: 0, hardK: G.MapObj.hard ? G.MapObj.hardK : null, judge, bank: null, afterJudge: () => G.Judgment.reset() });
    if (bonusDust) { save.coins += bonusDust; r.coins += bonusDust; if (r.dustRun) r.dustRun.dust += bonusDust; }
    G.DB.commit('run');
    const me = pl, retire = () => { if (pl !== me) return false; me.disposeVisuals(); pl = null; return true; };
    G.RunUI.showOver({ dead, timeUp: false, victory, time, level: pl.level, kills: pl.kills, bosses: pl.bosses, coins: r.coins, record: r.record, t1: 0, t10: 0, judge,
      moves: pl.moves.slice(), caught: [], stats: G.RunStats.summary(pl), portrait: G.RunUI.portraitHtml(pl), dust: r.dustRun, eco: r.runEnd, items: { ...pl.items }, gold: pl.coins, tkSrc: {}, mastery: null,
      breakdown: Object.entries(r.parts).filter(([, v]) => v).map(([k, v]) => `${G.L('end.part.' + k)} +${v}`).join(' · ') },
    () => { if (retire()) toMenu(); }, () => { if (retire()) startRun(); });
  }
  function toMenu() { state = 'ui'; G.UI.hideAll(); Backdrop.restore(); G.UI.chrome(true); G.Audio.menuMusic(); G.Menu.open(); }

  // Level-ups and choices.
  function maybeLevelUp() {
    if (pending <= 0 || state !== 'playing' || pl.evolving || pl.dead) return;
    pending--; state = 'levelup'; G.Touch.reset(); G.Audio.sfx('levelup');
    G.RunUI.showLevelUp(pl.level, G.LevelUp.offer(pl), card => { G.Audio.sfx('confirm'); if (card) card.apply(pl); state = 'playing'; next(); }, false, {});
  }
  function next() { if (state === 'playing' && !openItem && queue.length) openChoice(queue.shift()); }
  /** Show a choice screen (chests, shop, altars, promotion). show(done) calls done() once when it closes. */
  function openChoice(show) {
    if (!pl || pl.dead) return;
    if (openItem || state !== 'playing' || G.UI.isOpen('scr-levelup')) { queue.push(show); return; }
    state = 'choice'; G.Touch.reset();
    const token = openItem = {};
    show(() => { if (openItem !== token) return; openItem = null; keyGuard = true; if (state === 'choice') state = 'playing'; next(); });
  }
  function offerBond(quiet = false) {
    if (!pl || pl.evolving || pl.bonds <= 0 || pl.dead || state !== 'playing' || G.Rift.inArena) return;
    if (['scr-bond', 'scr-pause', 'scr-item', 'scr-levelup'].some(G.UI.isOpen)) return;
    if (bondDeferred) { if (quiet) return; bondDeferred = false; }
    const opt = pl.bondOptions();
    if (!opt) { if (!quiet) G.Spawner.say(G.L('text.5e9022b129'), 3, true); return; }
    state = 'choice'; G.Touch.reset(); G.Audio.sfx('levelup');
    const end = () => { if (state === 'choice') state = 'playing'; next(); };
    G.RunUI.showBond(opt, picked => {
      const group = pl.fuse(picked, opt.group);
      G.Audio.sfx('legend'); G.FX.ring(pl.x, pl.y, 8, 130, '#ff8ad8', 0.8, 6); G.FX.burst(pl.x, pl.y - pl.bodyH * 0.5, '#ffb3e6', 40, 240);
      G.Spawner.say(G.L('text.fd20e6e50b') + group.length + G.L('text.d0ec820ead'), 2.6, true); end();
    }, () => { bondDeferred = true; G.Spawner.say(G.L('bond.kept'), 2.6, true); end(); });
  }
  function grantLevels(n) {
    if (!pl) return; let need = pl.xpNext - pl.xp;
    for (let i = 1; i < n; i++) need += G.Player.xpFor(pl.level + i);
    pending += pl.gainXp(need / (pl.xpMul || 1) + 0.001);
  }

  // Pickups.
  const SFX = { egg: 'legend', xp: 'xp', xpBig: 'xp', coin: 'coin', heal: 'heal', bomb: 'break', magnet: 'confirm', ticket: 'shiny', ticket10: 'legend', item: 'legend' };
  function onCollect(p, who = pl, pull = true) {
    G.Audio.sfx(SFX[p.kind]);
    const over = (t, c, big) => G.FX.dmgText(who.x, who.y - who.bodyH - 6, t, c, big);
    switch (p.kind) {
      case 'xp': case 'xpBig': pending += pl.gainXp(p.value); break;
      case 'coin': over('+' + G.Balls.gold(pl, p.value), '#ffd23f'); break;
      case 'item': G.Balls.open({ free: true, boost: p.value | 0 }); break;
      case 'ticket': case 'ticket10': { const n = p.kind === 'ticket' ? TICKET_DUST : TICKET10_DUST; bonusDust += n; over('+' + n + ' stardust', '#c9a8ff', true); G.FX.ring(who.x, who.y, 6, 50, '#c9a8ff', 0.4, 3); break; }
      case 'heal': pl.heal(pl.maxHp * 0.3); G.FX.ring(who.x, who.y, 6, 60, '#5fe08a', 0.4, 3); break;
      case 'magnet': if (pull) G.Pickups.pullAll(); G.FX.ring(who.x, who.y, 10, 420, '#ff9ed8', 0.6, 4); break;
      case 'bomb':
        G.Camera.kick(0.8); G.FX.ring(who.x, who.y, 20, G.Camera.baseOuterRadius(), '#ff7b3d', 0.5, 6);
        for (const e of G.EnemyMgr.all()) if (G.Camera.baseSees(e.x, e.y, 0)) e.hurt(60 + pl.level * 14, '#ff7b3d', e.x - who.x, e.y - who.y, 160);
    }
  }
  function collectRiftPickups(all = false) { if (!pl || pl.dead) return false; G.Pickups.settle([pl], (p, who) => onCollect(p, who, false), all); return true; }

  function keys() {
    const tap = k => G.Input.tap(k);
    if (keyGuard) { keyGuard = false; return; }
    if (state === 'riftintro') return;
    if (G.Judgment.cinematic && state === 'playing') { if (['space', 'enter', 'escape'].some(tap)) G.Judgment.skip(); return; }
    if (state === 'levelup') {
      if (tap('keyb')) G.RunUI.toggleBan();
      if (tap('keyr')) G.RunUI.reroll();
      if (tap('keys') && G.RunUI.openFor() > 0.5) G.RunUI.skip();
      for (let i = 0; i < 4; i++) if (tap('digit' + (i + 1)) || tap('numpad' + (i + 1))) G.RunUI.pick(i);
      return;
    }
    if (state === 'ui' || state === 'over' || G.UI.isOpen('scr-bond') || G.UI.isOpen('scr-item')) return;
    if (tap('space') && state === 'playing') pl.dash();
    if ((G.HudMap.open && (tap('keym') || tap('escape'))) || (tap('keym') && state === 'playing')) { toggleMap(); return; }
    if (tap('escape') || tap('keyp')) { if (G.UI.isOpen('scr-info')) G.Menu.closeInfo(); else togglePause(); }
  }

  // Main loop.
  function loop(ts) {
    requestAnimationFrame(loop);
    try { frame(ts); errs = 0; }
    catch (e) {
      if (errs < 3) console.error('[Spelltide] frame failed:', e);
      G.Input.endFrame();
      // Three seconds of failing frames: save the run rather than leave a frozen screen.
      if (++errs === 180 && pl && state !== 'ui' && state !== 'over') { G.UI.hideAll(); try { endRun(false); } catch { toMenu(); } }
    }
  }
  function frame(ts) {
    const real = (ts - last) / 1000 || 0, dt = Math.min(1 / 30, real); last = ts;
    if (state === 'playing') G.Settings.sample(real);
    frameDt = state === 'playing' ? dt : 0;
    keys();
    if (state === 'playing') next();
    for (let i = 0; i < speedK && state === 'playing'; i++) update(dt);
    if (pl && state !== 'ui' && state !== 'playing') { G.FX.update(dt * 0.25); pl.anim.update(dt * 0.25); }
    if (pl && state !== 'ui') render(); else Backdrop.render(dt);
    G.UI.tick(dt); G.Input.endFrame();
  }
  function update(dt) {
    if (pl.evolving) { pl.tickEvolution(dt); G.FX.update(dt); G.Camera.follow(pl.x, pl.y, dt); if (!pl.evolving) maybeLevelUp(); return; }
    if (flashT > 0) flashT -= dt;
    if (G.Judgment.cinematic) { G.Judgment.cineTick(dt); pl.anim.update(dt); G.World.update(dt, G.Camera); G.FX.update(dt); G.Audio.music(G.Judgment.music); return; }
    if (won === epoch) { won = 0; endRun(false, true); return; }
    if (pl.dead && !G.Rift.inArena) {
      deathT += dt; pl.update(dt); G.EnemyMgr.update(dt * 0.3, pl); G.FX.update(dt); G.Camera.follow(pl.x, pl.y, dt);
      if (deathT > 1.3) { deathT = 0; endRun(true); }
      return;
    }
    time += dt; G.World.setRegionTime(time);
    pl.update(dt); G.Camera.follow(pl.x, pl.y, dt); G.World.update(dt, G.Camera);
    const all = [pl];
    G.Path.update(dt, all); G.Spawner.update(dt, all, time); G.EnemyMgr.update(dt, all); G.EnemyMgr.rebuildGrid();
    G.FX.owned(true); G.Combat.tick(dt, pl, time); G.Projectiles.update(dt, pl, G.EnemyMgr.all()); G.Combat.resolve(dt, pl, time); G.Combat.updateFields(dt); G.FX.owned(false);
    G.Pickups.update(dt, all, onCollect);
    if (pl.evolving || G.EvoBranch.holds(pl)) return;
    G.Hazards.update(dt); G.Interact.update(dt, pl); G.MapObj.update(dt, pl, time); G.Rift.update(dt, pl, time);
    if (state === 'riftintro') return;
    G.Judgment.update(dt, pl, time); G.Events.update(dt, all, time); G.Weather.update(dt, time, pl); G.FX.update(dt);
    G.Audio.music(G.Judgment.active ? G.Judgment.music : G.Rift.inArena ? 'rift' : G.EnemyMgr.bossAlive() ? 'boss' : G.BIOME_MUSIC[0]);
    if (pl.level > regionLevel) { regionLevel = pl.level; G.Regions.record(region, pl.level); }
    maybeLevelUp();
    if (pl.bonds > 0) offerBond(true);
  }

  // Rendering.
  function drawScene(extra) {
    const t = performance.now() / 1000, cam = G.Camera, run = pl && state !== 'ui', items = [];
    G.World.drawGround(ctx, cam); G.World.drawLiquid(ctx, cam, t); G.Hazards.draw(ctx);
    if (!G.Settings.get('hideAttacks')) G.Combat.drawGroundFields(ctx);
    G.FX.drawUnder(ctx); G.Pickups.draw(ctx);
    for (const p of G.World.visibleProps(cam)) items.push({ y: p.flat ? p.y - 4000 : p.y, prop: p });
    const add = e => { if (e) items.push({ y: e.y, ent: e }); };
    for (const e of G.EnemyMgr.drawables(cam)) add(e);
    extra.forEach(add); add(G.Rift.drawable());
    if (run) { add(G.Judgment.drawable()); G.Events.drawables().forEach(add); G.MapObj.drawables().forEach(add); }
    items.sort((a, b) => a.y - b.y);
    for (const it of items) if (it.prop) G.World.drawProp(ctx, it.prop, t); else it.ent.draw(ctx);
  }
  function begin() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.imageSmoothingEnabled = false; ctx.save(); ctx.scale(G.Camera.scale, G.Camera.scale); G.Camera.apply(ctx); }
  function render() {
    begin(); drawScene([]);
    G.Projectiles.draw(ctx); if (!G.Settings.get('hideAttacks')) G.Combat.drawAirFields(ctx);
    G.FX.draw(ctx); pl.draw(ctx); G.Judgment.drawAir(ctx); ctx.restore();
    G.Weather.draw(ctx, w, h, frameDt); G.World.drawVignette(ctx, w, h); pl.drawEvolution(ctx, w, h);
    if (!G.Judgment.cinematic) { G.HUD.draw(ctx, w, h, pl, st); G.MapObj.drawScreen(ctx, w, h); }
    G.Judgment.drawOverlay(ctx, w, h); G.Touch.draw(ctx);
    if (flashT > 0 && !G.Settings.get('reduceMotion')) { ctx.save(); ctx.globalAlpha = Math.min(1, flashT / flashDur * 1.4) * (G.Settings.get('calm') ? 0.3 : 1); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, w, h); ctx.restore(); }
  }

  /* Menu backdrop: the real world with monsters wandering through it. */
  const Backdrop = (() => {
    let list = [], t = 0, ready = false;
    const cast = G.DEX.filter(p => p.dex > 1000 && p.dex < 2000).map(p => p.dex);
    function spawn(dex, k) {
      const anim = new G.Sprites.Animator(dex, 1, false, G.Sprites.createScope()), r = G.Sprites.bodyRadius(dex); let x = 0, y = 0;
      for (let i = 0; i < 20; i++) { x = G.Camera.x + G.U.fxRand(-1, 1) * G.Camera.w * k; y = G.Camera.y + G.U.fxRand(-1, 1) * G.Camera.h * k; if (G.World.isFree(x, y, r)) break; }
      return { dex, anim, x, y, r, vx: 0, vy: 0, t: 0, draw(c) { G.Sprites.drawShadow(c, this.dex, this.x, this.y); this.anim.draw(c, this.x, this.y); } };
    }
    function fill() { list.forEach(o => o.anim.dispose()); list = G.U.fxPickN(cast, 14).map(d => spawn(d, 0.6)); }
    function world() { const r = G.Regions.ensure(G.DB.save).selected; G.World.reset(4242, r); G.World.setBiome(G.Tiles.REGION_BIOMES[r], true); G.World.setRegionTime(0); G.Camera.x = G.Camera.y = 0; }
    function step(dt) {
      t += dt; G.World.update(dt, G.Camera);
      G.Camera.x += Math.cos(t * 0.05) * 14 * dt; G.Camera.y += Math.sin(t * 0.037) * 10 * dt; G.Camera.follow(G.Camera.x, G.Camera.y, dt);
      for (const o of list) {
        if ((o.t -= dt) <= 0) { o.t = G.U.fxRand(1, 3.5); const a = G.U.fxRandom() * 6.2832, s = G.U.fxRandom() < 0.55 ? G.U.fxRand(25, 55) : 0; o.vx = Math.cos(a) * s; o.vy = Math.sin(a) * s; if (!s && G.U.fxRandom() < 0.3) o.anim.play('Attack'); }
        o.x += o.vx * dt; o.y += o.vy * dt; G.World.collide(o);
        const mv = Math.abs(o.vx) + Math.abs(o.vy) > 1; if (mv) o.anim.dir = G.Sprites.dirFromAngle(Math.atan2(o.vy, o.vx));
        o.anim.loop(mv ? 'Walk' : 'Idle'); o.anim.update(dt);
        if (!G.Camera.sees(o.x, o.y, 120)) { const n = spawn(o.dex, 0.7); o.anim.dispose(); Object.assign(o, n); }
      }
    }
    return { init() { world(); fill(); ready = true; }, restore() { G.FX.clear(); G.Projectiles.clear(); G.Combat.clearFields(); G.EnemyMgr.clear(); G.Pickups.clear(); world(); fill(); },
      render(dt) { if (!ready) return; step(dt); begin(); drawScene(list); ctx.restore(); G.World.drawVignette(ctx, w, h); } };
  })();

  return { init, startRun, quit, togglePause, toggleMap, autoPause, toMenu, openChoice, offerBond, grantLevels, collectRiftPickups, backdrop: () => Backdrop.restore(),
    everyone: () => pl ? [pl] : [], flash(c, d = 0.4) { flashCol = c; flashT = flashDur = d; }, levelXp() {}, finaleWon() { won = epoch; },
    riftIntro(on) { if (on) { state = 'riftintro'; flashT = 0; } else if (state === 'riftintro') state = 'playing'; G.Touch.reset(); G.Input.endFrame(); },
    daily: null, event: null, duel: null, endless: null, training: false, localExtractionActive: false, megaEvolutionPaused: false, acquireMegaPause: () => null,
    /** Test hooks: simulation steps per frame, clock jump. */
    testSpeed(k) { speedK = k; }, testTime(t) { time = t; },
    get runEpoch() { return epoch; }, get state() { return state; }, get player() { return pl; }, st };
})();
