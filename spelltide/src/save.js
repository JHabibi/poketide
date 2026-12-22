/* Local save for Spelltide: one JSON record in this browser. The field names follow what the engine reads.
   If storage is blocked, for example in a private window, progress lasts until the page closes. */
G.DB = (() => {
  const KEY = 'spelltide.save.v1';
  const blank = () => ({ v: 1, name: 'Wizard', created: Date.now(), updated: 0, coins: 0, owned: {}, shiny: {}, fav: {}, partner: 1, starter: 1, partnerShiny: false, pstart2: {}, tickets: { t1: 0, t10: 0 }, legends: {}, arenas: {},
    itemsFound: {}, evoMoves: {}, ach: {}, missions: {}, profile: { favs: [], title: '' }, lab: {}, labV: 1, itemsUnlocked: {}, archive: [], koByDex: {}, regionBest: {}, research: {}, researchKo: {}, seen: {}, pban: {}, pbind: {}, speciesUpg: {}, settings: {},
    stats: { runs: 0, bestTime: 0, bestLevel: 0, totalKills: 0, pulls: 0, coinsEarned: 0, shinies: 0, bossesTotal: 0, riftWins: 0, evolutions: 0, missionsDone: 0, groupRuns: 0, bestGroupTime: 0, ballsOpened: 0, burned: 0, slowed: 0, minis: 0, lastDustDay: 0 }, tutorial: false });
  let save = blank(), persistent = true;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.v === 1) save = Object.assign(blank(), s, { stats: Object.assign(blank().stats, s.stats) });
  } catch { persistent = false; }
  for (const d of [1, 2, 3, 4]) save.owned[d] = save.owned[d] || { at: 1 };
  if (!save.owned[save.partner]) save.partner = 1;
  const subs = [];
  function commit() {
    save.updated = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(save)); persistent = true; } catch { persistent = false; }
    subs.forEach(f => f());
    return persistent;
  }
  return { get save() { return save; }, get persistent() { return persistent; }, commit, flush: commit, guest: true, loggedIn: true, user: 'Wizard', nameAccount: false, syncState: 'local', foreign: false, heldTab: false, storedCopy: null,
    owns: d => !!save.owned[d], ownsShiny: () => false, speciesOf: d => d, onSync: f => subs.push(f), onCommit() {}, ready: async () => true,
    /** Erase all progress and start over. */
    reset() { save = blank(); for (const d of [1, 2, 3, 4]) save.owned[d] = { at: 1 }; commit(); } };
})();
