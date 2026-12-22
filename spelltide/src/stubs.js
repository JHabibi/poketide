/* Spelltide runs one player on one device. The engine's online, collection and event systems are left out;
   these inert stand-ins answer the calls that remain in the shared run code. */
(() => {
  const no = () => false, none = () => {}, list = () => [];
  G.Coop = { active: false, isHost: false, players: () => (G.Game?.player ? [G.Game.player] : []), mates: list, puppets: list, members: [], scaleHp: v => v ?? 1, scaleRate: v => v ?? 1, xpFactor: () => 1,
    broadcast: none, enemyShot: none, enemyAdded: none, enemyGone: none, pickupAdded: none, pickupGone: none, propBroken: none, hit: none, hurtShown: none, status: none, cast: none, say: none, toHost: none,
    holdStart: none, holdEnd: none, localPicked: none, shinyCaught: none, a1EncounterGate: () => false, a1EncounterMark: none, startPending: false, levelPending: false, ANIMS: [], PICK_MS: 15000 };
  G.Mega = { pick: () => null, arm: none, riftLegend: () => null, coopStats: () => null, reset: none, update: none, drawables: list };
  G.MEGA = { ballBoost: 0 }; G.MEGAS = []; G.MEGA_PLAYER = { hp: 1 };
  G.MegaPassives = { enemyControl: () => null, modifiers: () => ({}), recordDash: none, takeDamage: (p, d) => d, finishDamage: none, stop: none, update: none, prepareHit: none, finishHit: none };
  G.C8MegaClaims = { participating: no, waiting: null, waitingEncounter: null, active: no, current: null, arm: none, encounter: () => null, nextRift: () => null, defeated: none };
  G.Eggs = { drop: none, walk: none, cargo: list, collect: none, noteJudgment: none, begin: none, finish: () => null };
  G.Research = { applyRun: () => ({ rows: [] }), need: () => 1, source: () => null };
  G.Mastery = { record: () => null, count: () => 0, titles: list, gold: no };
  G.MasteryUI = { drawHud: none, runLine: () => '' };
  G.Copies = { count: () => 1, recycleOn: no, setRecycle: none, add: () => ({ copies: 1 }) };
  G.Gacha = { RARITY_COLOR: { 1: '#9aa8bd', 2: '#5fd08a', 3: '#5fb0ff', 4: '#c47bff', 5: '#ffcb3d' }, RARITY_NAME: { 1: 'Common', 2: 'Uncommon', 3: 'Rare', 4: 'Epic', 5: 'Legendary' } };
  G.Ranking = { periodIds: () => ({ d: 0, w: 0 }), runStarted: none };
  G.Social = { me: null, room: null, setPlaying: none, publishProfile: none };
  G.PCUI = null; G.EVOLUTIONS = {};
  // Promotion levels, bonuses and the timing of the transformation scene.
  G.EVOLUTION = { levels: [10, 20], hp: 1.1, damage: 1.1, duration: 3.4, swapAt: 2.1, lift: 82, riseTime: 1.35, settleAt: 2.65, impactTime: 0.5, auraRadius: 112, beamWidth: 54, particles: 28, rays: 20, flickerHz: 5, wash: 0.2, impactWash: 0.6 };
  G.STARTERS = []; G.STARTER_BY = {};
  G.SettingsUI = { isOpen: false, open: none, close: none };
  G.Progress = { event: none, kill: none, checkAch: list, titles: list }; G.Stars = { of: () => 0, mods: () => ({}) };
  G.Ping = { send: none };
})();
// The engine's one-row top band keeps the clock clear of the pause button on phones.
G.UnifiedUI = { enabled: () => true };
