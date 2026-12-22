/* Title screen: wizard and place selection, tower upgrades, settings, help and credits. */
G.Menu = (() => {
  const $ = id => document.getElementById(id), W = G.CAST_DATA.WIZARDS, EL = G.CAST_DATA.ELEMENTS;
  const el = t => `<span class="type" style="background:${EL[t].color}">${EL[t].name}</span>`;
  let place = 0;

  function open() { G.UI.show('scr-menu'); place = Math.max(0, G.Regions.ALL.findIndex(r => r.id === G.Regions.ensure(G.DB.save).selected)); paint(); }
  function paint() {
    const s = G.DB.save, box = $('st-wizards'); box.innerHTML = '';
    for (const w of W) {
      const b = document.createElement('button'); b.className = 'st-wiz' + (s.partner === w.dex ? ' on' : ''); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', s.partner === w.dex);
      b.style.setProperty('--el', EL[w.el].color);
      b.innerHTML = `<img src="${G.Sprites.portraitSrc(w.dex, false)}" width="40" height="40" alt=""><b>${w.name}</b>${el(w.el)}`;
      b.onclick = () => { s.partner = s.starter = w.dex; G.DB.commit(); G.Audio.sfx('select'); paint(); };
      box.append(b);
    }
    const w = W.find(x => x.dex === s.partner);
    $('st-about').innerHTML = `<p>${w.blurb}</p><p class="st-start-spell">Starts with <b>${G.Moves.BY_ID[w.start].name}</b>. At level 10 adds ${w.second.map(x => el(x[0])).join(' ')}</p>`;
    const r = G.Regions.ALL[place], st = G.Regions.ensure(s), ok = G.Regions.unlocked(r.id, st), need = G.Regions.need(r.id);
    $('st-place').innerHTML = `<b>${G.PLACES[r.id][0]}</b><span>${ok ? G.PLACES[r.id][1] + (st.best[r.id] ? ` Best level ${st.best[r.id]}.` : '') : `Locked. Reach level ${need.level} in ${G.PLACES[need.prev.id][0]}.`}</span>`;
    $('st-place').classList.toggle('locked', !ok); $('st-start').disabled = !ok;
    $('st-record').textContent = s.stats.runs ? `Longest night ${G.U.mmss(s.stats.bestTime)}, highest level ${s.stats.bestLevel}, ${s.stats.totalKills.toLocaleString('en')} monsters defeated` : '';
  }
  function step(d) {
    place = (place + d + G.Regions.ALL.length) % G.Regions.ALL.length; const r = G.Regions.ALL[place];
    if (G.Regions.select(r.id)) G.Game.backdrop();
    paint();
  }
  function info(title, html) { $('info-title').textContent = title; $('info-body').innerHTML = html; $('scr-info').classList.remove('hidden'); $('info-body').scrollTop = 0; }
  function closeInfo() { $('scr-info').classList.add('hidden'); if (G.UI.isOpen('scr-menu')) paint(); }

  function how() {
    info('How to play', `<ul>
      <li>Move with your thumb anywhere on the screen, or with WASD or the arrow keys. Your spells cast themselves at the nearest monsters.</li>
      <li>Dash with the round button, or with Space. You take no damage while dashing.</li>
      <li>Collect the gems monsters drop. Each level offers a new spell, a stronger spell or a stat.</li>
      <li>At level 10 you choose a second element, which opens its spells. At level 20 you become an archmage.</li>
      <li>A spell at top level evolves when you also have the stat it names.</li>
      <li>Gold opens chests and pays Magpie the Peddler. Bosses arrive every three minutes.</li>
      <li>Rifts lead to a duel with a warden. Beat one to bind two of your spells so they fire together.</li>
      <li>Every run earns stardust for permanent upgrades in the tower.</li></ul>
      <h3>Which element beats which</h3><div class="st-chart">${Object.keys(EL).map(t => { const s = Object.entries(G.Types.CHART[t]).filter(([, v]) => v > 1).map(([k]) => el(k)).join(' '); return s ? `<div>${el(t)}<span>is strong against</span><span>${s}</span></div>` : ''; }).join('')}</div>`);
  }
  const SET = [['battery', 'Battery saver'], ['minimap', 'Minimap'], ['calm', 'Softer flashes'], ['reduceMotion', 'Reduce motion'], ['hideAttacks', 'Hide my spell effects'], ['skipCinematics', 'Skip cutscenes']];
  function settings() {
    info('Settings', `<div id="set-sound"></div>${SET.map(([k, n]) => `<label class="st-check"><input type="checkbox" data-k="${k}" ${G.Settings.get(k) ? 'checked' : ''}><span>${n}</span></label>`).join('')}
      <label class="st-check"><span>Camera distance</span><select id="set-zoom">${G.Settings.VIEW_ZOOMS.map(z => `<option value="${z}" ${G.Settings.get('viewZoom') === z ? 'selected' : ''}>${z}%</option>`).join('')}</select></label>
      <p class="st-note">${G.DB.persistent ? 'Progress is saved in this browser.' : 'This browser blocks saving, so progress lasts until you close the page.'}</p><button id="set-reset" class="btn small">Erase progress</button>`);
    G.UI.soundControls($('set-sound'));
    $('info-body').querySelectorAll('[data-k]').forEach(i => { i.onchange = () => G.Settings.set(i.dataset.k, i.checked); });
    $('set-zoom').onchange = e => G.Settings.set('viewZoom', +e.target.value);
    let armed = false;
    $('set-reset').onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Tap again to erase everything'; return; } G.DB.reset(); closeInfo(); if (G.Game.state === 'ui') open(); };
    $('set-reset').hidden = G.Game.state !== 'ui';
  }
  function credits() { info('Credits', $('st-credits-text').innerHTML); }

  function init() {
    $('st-prev').innerHTML = '&lsaquo;'; $('st-next').innerHTML = '&rsaquo;';
    $('st-prev').onclick = () => step(-1); $('st-next').onclick = () => step(1);
    $('st-start').onclick = () => G.Game.startRun();
    $('st-tower').onclick = () => G.LabUI.open(); $('st-how').onclick = how; $('st-set').onclick = settings; $('st-credits').onclick = credits;
    $('info-close').onclick = closeInfo; $('btn-pause-settings').onclick = settings;
    document.addEventListener('click', e => { const b = e.target.closest('[data-back]'); if (b) open(); });
    addEventListener('keydown', e => { if (e.key === 'Enter' && G.Game.state === 'ui' && G.UI.isOpen('scr-menu') && !G.UI.isOpen('scr-info') && document.activeElement === document.body && !$('st-start').disabled) G.Game.startRun(); });
  }
  return { init, open, closeInfo };
})();

(async () => {
  G.I18n.startDom();
  try { await Promise.race([document.fonts.load('16px Pixelify'), new Promise(r => setTimeout(r, 1500))]); } catch { /* system font */ }
  await G.Moves12Bridge.ready();
  G.UI.initChrome(); G.Menu.init(); G.Game.init();
  await Promise.race([G.Sprites.preload([1, 2, 3, 4], 3000), new Promise(r => setTimeout(r, 2500))]);
  document.getElementById('boot').remove();
  G.UI.chrome(true); G.Audio.menuMusic(); G.Menu.open();
})();
