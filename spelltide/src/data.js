/* Turns the cast (art/cast.mjs) and the drawn sheets (art/out/meta.json) into the tables the engine reads. */
(() => {
  const { CAST, WIZARDS } = G.CAST_DATA;
  // Which place each element's monsters favour, by the engine's region number.
  const HOME = { grass: 1, ghost: 2, flying: 2, water: 3, ice: 4, normal: 5, psychic: 5, poison: 6, fairy: 6, electric: 7, rock: 8, fire: 9 };
  const wizardOf = c => WIZARDS.find(w => w.dex === c.base) || { hp: 120, spd: 110, atk: 1.1 };
  G.DEX = CAST.map(c => {
    const w = c.wizard ? wizardOf(c) : c;
    return { dex: c.dex, name: c.name, types: c.types, hp: w.hp, spd: w.spd, atk: w.atk || 1, bst: c.bst || 1, gen: HOME[c.types[0]] || 1,
      rarity: c.wizard || c.boss || c.leg || c.npc ? 5 : c.bst < 300 ? 1 : c.bst < 420 ? 2 : c.bst < 530 ? 3 : 4,
      ...(c.leg ? { leg: true } : {}), ...(c.boss ? { boss: true } : {}), ...(c.role ? { role: c.role } : {}), ...(c.minion ? { minion: c.minion } : {}) };
  });
  G.DEX_BY = Object.fromEntries(G.DEX.map(p => [p.dex, p]));
  G.SPRITE_META = G.PACK_META.sprites;
  G.ITEM_ART = { items: G.PACK_META.items, objects: G.PACK_META.objects, ui: G.PACK_META.ui };
  G.STARTERS = WIZARDS.map(w => ({ dex: w.dex, start: w.start, traits: [] }));
  G.STARTER_BY = Object.fromEntries(G.STARTERS.map(s => [s.dex, s]));
  G.startMoveOf = dex => (G.STARTER_BY[dex] || {}).start || G.Moves.startFor(G.DEX_BY[dex]);
  G.start2Bans = () => []; G.start2Allowed = () => false; G.startMove2Of = () => null; G.cleanStart2 = () => {};
  /** Elements offered at level 10, as form ids. */
  G.WIZARD_BRANCHES = Object.fromEntries(WIZARDS.map(w => [w.dex, w.second.map((_, i) => w.dex * 10 + i + 1)]));

  // Places: the engine's nine terrain shapes under Spelltide's own names.
  G.PLACES = { kanto: ['Whispering Wood', 'Old forest with winding paths. Nature monsters gather here.'], johto: ['Fallen Abbey', 'Broken walls and restless dead.'], hoenn: ['Twin Rivers', 'Water cuts the land into islands.'],
    sinnoh: ['Frostfell', 'Snowfields and pines, home of ice beasts.'], unova: ['Lamplight Quarter', 'The empty streets around the old academy.'], kalos: ['The Queen’s Garden', 'Clipped hedges, and something is eating them.'],
    alola: ['Saltglass Coast', 'Palms, tide pools and lightning storms.'], galar: ['Stormwatch Keep', 'Ring courts guarded by stone.'], paldea: ['Starfall Crater', 'Crystals grow where the star hit. It still burns.'] };
  for (const r of G.Regions?.ALL || []) r.name = G.PLACES[r.id][0];
})();
