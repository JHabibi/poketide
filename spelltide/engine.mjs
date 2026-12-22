// Which PokéTide engine scripts Spelltide uses, and the small edits it makes to them at build time.
// The files under ../js stay untouched.
export const ENGINE = `
js/core/util.js js/core/proto-config.js js/core/i18n.js src/i18n-boot.js src/stubs.js src/spells.js js/data/regions.js js/core/settings.js js/systems/w4-9-presentation.js js/data/music.js src/data.js src/save.js
js/core/audio.js js/core/input.js js/core/gamepad.js js/core/touch.js js/core/sprites.js js/core/camera.js js/data/moves.js js/data/moves12.js js/data/moves12-register.js js/data/types.js js/data/enemies.js js/data/upgrades.js js/data/items.js
js/world/tiles.js js/world/world.js js/entities/vfx.js js/data/vfx-sheets.js js/entities/fx-sheets.js js/entities/fx.js js/entities/projectile.js js/entities/enemy.js js/entities/pickup.js js/entities/fx-moves.js js/data/passives-draft.js js/systems/stats.js js/core/sim-clock.js js/systems/combat12.js js/entities/player.js js/systems/combat.js js/ui/moves12-art.js js/systems/moves12-bridge.js js/systems/cast-mode.js js/systems/spawner.js
js/systems/levelup.js js/systems/autopick.js js/systems/run-stats.js js/systems/interact.js js/systems/economy.js js/systems/run-items.js js/systems/balls.js js/systems/map-objects.js js/systems/rift.js js/systems/boss-encounter.js js/systems/boss-view.js js/systems/judgment.js js/systems/events.js js/systems/weather.js js/systems/pathing.js js/systems/hazards.js
js/ui/icons.js src/icons-own.js js/ui/ui.js js/ui/cast-ui.js js/ui/hud-band.js js/ui/hud.js js/ui/hud-map.js js/ui/map-legend.js js/ui/hud-eco.js js/ui/item-icons.js js/ui/pick-ui.js js/systems/evo-branch.js js/ui/lab-ui.js js/ui/w4-6-damage-report.js js/ui/run-ui.js js/ui/rift-intro.js js/ui/moves-ui.js
src/after.js src/game.js src/menu.js`.trim().split(/\s+/);

export const PATCHES = {
  // A missing string shows as blank text and a console error; it must never stop a run.
  'js/core/i18n.js': [["throw new Error('Missing UI key: ' + key);", "{ console.error('Missing UI key: ' + key); return ''; }"]],
  'js/core/proto-config.js': [["G.GAME_NAME = 'PokéTide'", "G.GAME_NAME = 'Spelltide'"], ['G.UI_V2_CHOICE = true', 'G.UI_V2_CHOICE = false'], ["soon:['galar','paldea']", 'soon:[]'],
    ["site: 'https://poketide.com/'", "site: ''"], ["telegram: 'https://t.me/' + bot, discord: 'https://discord.gg/6HkrAkzfDB'", "telegram: '', discord: ''"], ["('poketidegame')", "('')"]],
  // One thumb anywhere on screen steers; the engine keeps the right half for buttons.
  'js/core/touch.js': [['p.x >= cv.clientWidth / 2', 'p.x >= cv.clientWidth']],
  'js/data/moves.js': [['  // Move pools by type; every species', '  G.SPELLTIDE.tune(RAW);\n  // Move pools by type; every species']],
  'js/data/moves12.js': [['  const evolved = {detonate', '  G.SPELLTIDE.tune12(rows);\n  const evolved = {detonate']],
  'js/data/enemies.js': [['const t = p.types, h = H(p.dex, 11);', 'if (p.role) return p.role; const t = p.types, h = H(p.dex, 11);'], ['d.minion = SUMMON[p.dex]', 'd.minion = p.minion'],
    ['const ok = p => !p.leg &&', 'const ok = p => p.boss &&']],
  'js/systems/events.js': [['gold ? 1000 : 52', 'gold ? 1000 : 999']],
  'js/systems/evo-branch.js': [['Object.freeze({ 133: Object.freeze([134, 135, 136, 196, 197, 470, 471, 700]) })', 'Object.freeze(G.WIZARD_BRANCHES)'], ['.concat(cardPortrait(dex))', '.map(G.asset).concat(cardPortrait(dex))']],
  'js/ui/moves-ui.js': [["    $('btn-partner-moves').onclick = openPartner;\n", '']],
  // The ball pickup sheet draws a franchise object, so its slot is dropped and the plain sparkle plays.
  'js/data/vfx-sheets.js': [[/"s3-ball": \{[^}]*\},? ?/, '']],
  'js/entities/fx-sheets.js': [['img.src = src;', 'img.src = G.asset(src);']],
  // Spells of the wizard's own elements come up more often than basic ones, and the first levels come sooner.
  'js/systems/levelup.js': [['G.U.pickN(pool, 6)', 'G.U.pickN(pool, 10)'], ["w: 10, type: 'new'", "w: d.type === 'normal' ? 6 : 18, type: 'new'"]],
  'js/entities/player.js': [['* 1.6) * 4 * k)', '* 1.6) * 4 * k * Math.min(1, 0.45 + level * 0.11))']],
  // Spell effects of this set use the shared drawn shapes, so nothing is fetched.
  'js/ui/moves12-art.js': [["try{contract=await json('assets/moves12/contract.json');}catch(error){errors.push('contract: '+error.message);}", '']],
  'js/ui/item-icons.js': [['src="assets/ui/${id}.png"', 'src="${G.asset(`assets/ui/${id}.png`)}"']],
  'js/ui/pick-ui.js': [[/ · (?=<kbd>)/g, ' '], ['src="assets/objects/gold-chest.png"', 'src="\' + G.asset(\'assets/objects/gold-chest.png\') + \'"']],
  'js/ui/ui.js': [[/const SCREENS = \[[^\]]*\]/, "const SCREENS = ['scr-rift-intro', 'scr-menu', 'scr-upgrades', 'scr-levelup', 'scr-pause', 'scr-over', 'scr-item', 'scr-bond', 'scr-pick', 'scr-info']"],
    ['    wireLegal();\n', ''], ['  function refreshCoins() {\n', "  function refreshCoins() {\n    $('coins').textContent = G.DB.save.coins.toLocaleString('en'); if ($('coins')) return;\n"]]
};

export const CSS = ['css/style.css', 'css/notice-kit.css', 'css/safe-area.css', 'css/touch-targets.css', 'css/eco.css', 'css/eco-kit.css', 'css/kit-select.css', 'css/kit-fields.css'];
