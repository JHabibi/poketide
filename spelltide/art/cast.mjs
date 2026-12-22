// The cast of Spelltide: names, stats and looks. Ids 1-999 are wizards, 1001+ monsters, 2001+ tide guardians,
// 3001+ rift wardens. The ids 52, 97, 132, 143 and 493 are fixed by the engine for its map characters and finale.
//
// bst places a monster in the engine's waves (180-330 opening ... 530-620 late). role picks its behaviour.

/** Elements in engine order. The engine keeps its own type ids; `name` is what the player reads. */
export const ELEMENTS = {
  normal: { name: 'Basic', color: '#c9c2b4' }, fire: { name: 'Fire', color: '#ff7b3d' }, water: { name: 'Water', color: '#4b9bff' },
  grass: { name: 'Nature', color: '#5fcb6a' }, electric: { name: 'Lightning', color: '#ffd33d' }, ice: { name: 'Ice', color: '#7fe0f0' },
  poison: { name: 'Blight', color: '#a6c94a' }, flying: { name: 'Air', color: '#b9d2ff' }, psychic: { name: 'Arcane', color: '#e070ff' },
  rock: { name: 'Earth', color: '#c89a5c' }, ghost: { name: 'Shadow', color: '#8068d8' }, fairy: { name: 'Light', color: '#fff0a0' }
};

const W = { fire: ['#c8382c', '#ff9a3d'], ice: ['#3f8fd0', '#c9f6ff'], flying: ['#8fa9d8', '#ffffff'], rock: ['#8a6238', '#7ec25a'] };
const TRIM = { electric: '#ffd33d', fairy: '#fff0a0', rock: '#c89a5c', water: '#3f7bff', flying: '#dfeaff', ghost: '#8a5cff', grass: '#5fcb6a', psychic: '#e070ff', ice: '#8fe8ff', fire: '#ff7b3d', poison: '#a6c94a' };
const wizard = (dex, name, types, stage, look) => ({ dex, name, types, stage, kind: 'wizard', wizard: true, ...look });

/** Base wizards. `second` lists the elements offered at level 10: [element, adept, archmage]. */
export const WIZARDS = [
  { dex: 1, name: 'Ember', el: 'fire', start: 'ember', hp: 112, spd: 108, atk: 1.08, blurb: 'Hot-headed fire apprentice. Hits hard and sets things alight.',
    second: [['electric', 'Stormfire Adept', 'Archmage of Storms'], ['rock', 'Magma Adept', 'Archmage of Magma'], ['fairy', 'Sunfire Adept', 'Archmage of Dawn']] },
  { dex: 2, name: 'Rime', el: 'ice', start: 'ice-shard', hp: 120, spd: 104, atk: 1.0, blurb: 'Quiet ice apprentice. Slows whatever comes close.',
    second: [['water', 'Tidefrost Adept', 'Archmage of Tides'], ['flying', 'Blizzard Adept', 'Archmage of Blizzards'], ['ghost', 'Black Ice Adept', 'Archmage of Midnight']] },
  { dex: 3, name: 'Gale', el: 'flying', start: 'air-slash', hp: 100, spd: 122, atk: 1.0, blurb: 'Restless air apprentice. The fastest of the four, and the frailest.',
    second: [['electric', 'Thunder Adept', 'Archmage of Thunder'], ['psychic', 'Aether Adept', 'Archmage of Aether'], ['ice', 'Hail Adept', 'Archmage of the North']] },
  { dex: 4, name: 'Flint', el: 'rock', start: 'rock-throw', hp: 142, spd: 96, atk: 1.04, blurb: 'Stubborn earth apprentice. Slow, sturdy, and good at knocking things back.',
    second: [['grass', 'Verdant Adept', 'Archmage of the Wild'], ['fire', 'Forge Adept', 'Archmage of the Forge'], ['poison', 'Blight Adept', 'Archmage of Rot']] }
];

const mon = (dex, name, kind, type, bst, hp, spd, role, look = {}) => ({ dex, name, kind, types: [type].flat(), bst, hp, spd, role, ...look });

export const MONSTERS = [
  mon(1001, 'Moss Slime', 'slime', 'grass', 200, 82, 92, 'chase', { c: ['#5fbf4e'] }),
  mon(1002, 'Cave Bat', 'bat', 'flying', 215, 80, 114, 'chase', { c: ['#5b4a7a', '#8a5f9e'] }),
  mon(1003, 'Spore Cap', 'mushroom', 'grass', 235, 90, 88, 'ranged', { c: ['#d9493f', '#f3e3c8'] }),
  mon(1004, 'Rattlebone', 'skeleton', 'ghost', 250, 88, 98, 'chase', { c: ['#e8e0cc', '#7a6a58'] }),
  mon(1005, 'Dust Rat', 'beast', 'normal', 260, 84, 116, 'charger', { c: ['#8f7a66', '#d6b8a0'], size: 0.8 }),
  mon(1006, 'Cinder Wisp', 'wisp', 'fire', 275, 82, 106, 'ranged', { c: ['#ff8a3d', '#ffe08a'] }),
  mon(1007, 'Bog Healer', 'mushroom', 'poison', 290, 96, 92, 'healer', { c: ['#7ea23a', '#e6ecc0'] }),
  mon(1008, 'Pebble Imp', 'golem', 'rock', 300, 104, 88, 'shielder', { c: ['#8f8578', '#ffb45c'], size: 0.72 }),
  mon(1009, 'Frost Slime', 'slime', 'ice', 310, 98, 94, 'chase', { c: ['#74cdea'] }),
  mon(1010, 'Silkback', 'spider', 'poison', 325, 92, 108, 'zoner', { c: ['#4f4560', '#a6c94a'] }),
  mon(1011, 'Hearth Imp', 'imp', 'fire', 335, 94, 110, 'charger', { c: ['#c8402f', '#ffb347'] }),
  mon(1012, 'Watcher', 'eye', 'psychic', 350, 92, 102, 'beamer', { c: ['#b25ad0', '#f6f0ff'] }),
  mon(1013, 'Gloom', 'ghost', 'ghost', 365, 94, 104, 'ranged', { c: ['#7e74c8', '#2b2350'] }),
  mon(1014, 'Grave Caller', 'mage', 'ghost', 380, 98, 92, 'summoner', { c: ['#4a3d66', '#9cf0c0'], minion: 1004 }),
  mon(1015, 'Tide Slime', 'slime', 'water', 390, 106, 98, 'fan', { c: ['#3f7be0'] }),
  mon(1016, 'Bramble Hound', 'beast', 'grass', 400, 106, 120, 'charger', { c: ['#4e7a3c', '#b7d16a'], spikes: true }),
  mon(1017, 'Rust Knight', 'knight', 'normal', 410, 122, 92, 'tank', { c: ['#8a8f9e', '#b5532f'] }),
  mon(1018, 'Spark Wisp', 'wisp', 'electric', 420, 98, 118, 'beamer', { c: ['#ffd33d', '#ffffff'] }),
  mon(1019, 'Powder Imp', 'imp', 'fire', 430, 100, 112, 'bomber', { c: ['#40374e', '#ff7b3d'], bomb: true }),
  mon(1020, 'Night Bat', 'bat', 'ghost', 440, 100, 126, 'summoner', { c: ['#3a2f5c', '#ff5f6d'], minion: 1002 }),
  mon(1021, 'Stonehide', 'golem', 'rock', 455, 128, 86, 'jumper', { c: ['#9c7a54', '#8fe06a'] }),
  mon(1022, 'Runaway Tome', 'tome', 'psychic', 465, 104, 112, 'fan', { c: ['#7a3fb0', '#f4ead0'] }),
  mon(1023, 'Snow Wolf', 'beast', 'ice', 475, 110, 124, 'charger', { c: ['#c4dcec', '#5fa8d8'] }),
  mon(1024, 'Venom Weaver', 'spider', 'poison', 485, 112, 108, 'zoner', { c: ['#5a7a2c', '#e8f08a'] }),
  mon(1025, 'Hexer', 'mage', 'psychic', 495, 106, 104, 'healer', { c: ['#8a2f6e', '#ffb0f0'] }),
  mon(1026, 'Barrow Knight', 'knight', 'ghost', 505, 128, 98, 'shielder', { c: ['#4e5470', '#8a5cff'] }),
  mon(1027, 'Prism Eye', 'eye', 'fairy', 515, 110, 106, 'beamer', { c: ['#e8c65a', '#fffbe6'] }),
  mon(1028, 'Magma Brute', 'golem', ['rock', 'fire'], 530, 134, 90, 'jumper', { c: ['#4a3a40', '#ff7b2d'] }),
  mon(1029, 'Wraith', 'ghost', 'ghost', 540, 116, 118, 'ranged', { c: ['#c8d8f0', '#3f2f70'] }),
  mon(1030, 'Storm Drake', 'drake', ['electric', 'flying'], 550, 120, 122, 'beamer', { c: ['#5a6fd0', '#ffd33d'] }),
  mon(1031, 'Rotwood', 'ent', ['grass', 'poison'], 560, 138, 86, 'tank', { c: ['#6b4c34', '#a6c94a'] }),
  mon(1032, 'Ash Drake', 'drake', 'fire', 575, 124, 116, 'zoner', { c: ['#a8322c', '#ffb347'] }),
  mon(1033, 'Void Tome', 'tome', 'ghost', 590, 118, 114, 'fan', { c: ['#2c2448', '#b48aff'] }),
  mon(1034, 'Glacier Golem', 'golem', 'ice', 605, 142, 88, 'charger', { c: ['#7fb8d8', '#ffffff'] })
];

/** Bosses: engine slots at 3, 6, 9, 12 and 15 minutes pick by bst. */
const boss = (dex, name, kind, type, bst, hp, spd, role, look) => ({ ...mon(dex, name, kind, type, bst, hp, spd, role, look), boss: true });
export const BOSSES = [
  boss(2001, 'Old King Slime', 'slime', 'grass', 500, 150, 92, 'chase', { c: ['#46a84a'], crown: true, size: 1.35 }),
  boss(2002, 'Brood Mother', 'spider', 'poison', 520, 140, 100, 'ranged', { c: ['#5b2f4a', '#ff5f6d'], size: 1.35 }),
  boss(2003, 'The Tollkeeper', 'knight', 'ghost', 550, 150, 96, 'chase', { c: ['#3b3f58', '#ffcb3d'], size: 1.35 }),
  boss(2004, 'Elder Rootfather', 'ent', 'grass', 575, 160, 88, 'chase', { c: ['#5a4028', '#7ed04e'], size: 1.35 }),
  boss(2005, 'Cinder Colossus', 'golem', ['rock', 'fire'], 598, 165, 90, 'chase', { c: ['#3e3036', '#ff6a1f'], size: 1.35 }),
  boss(2006, 'Tempest Drake', 'drake', ['electric', 'flying'], 640, 150, 122, 'charger', { c: ['#3f55b8', '#fff08a'], size: 1.35 }),
  boss(2007, 'The Lidless', 'eye', 'psychic', 680, 160, 104, 'ranged', { c: ['#8f2fae', '#fff0ff'], size: 1.4 })
];

/** Rift wardens. */
const warden = (dex, name, kind, type, look) => ({ ...mon(dex, name, kind, type, 670, 170, 112, 'chase', look), leg: true });
export const WARDENS = [
  warden(3001, 'Ignis, the Last Coal', 'drake', 'fire', { c: ['#e0452a', '#ffe08a'], size: 1.3 }),
  warden(3002, 'Skadi of the Long Winter', 'mage', 'ice', { c: ['#3f8fc8', '#eaffff'], size: 1.4, crown: true }),
  warden(3003, 'Hollow Oak', 'ent', ['grass', 'ghost'], { c: ['#3e2f3a', '#8af0b0'], size: 1.3 }),
  warden(3004, 'The Thunder Page', 'tome', 'electric', { c: ['#b8862a', '#fffbd0'], size: 1.5 }),
  warden(3005, 'Umbra', 'ghost', 'ghost', { c: ['#2f2450', '#d8b0ff'], size: 1.5 })
];

/** Map characters the engine looks up by id. They never join the waves. */
const npc = (dex, name, kind, type, look) => ({ ...mon(dex, name, kind, type, 1, 110, 100, 'chase', look), npc: true });
export const NPCS = [
  npc(52, 'Magpie the Peddler', 'peddler', 'normal', { c: ['#3f6f5a', '#ffcb3d'] }),
  npc(97, 'Dreaming Seer', 'mage', 'psychic', { c: ['#5a4fb0', '#ffd6ff'] }),
  npc(132, 'Mimic', 'mimic', 'normal', { c: ['#a86a34', '#ffcb3d'] }),
  npc(143, 'Snoring Giant', 'giant', 'rock', { c: ['#6f8a72', '#e0b896'], size: 1.35 }),
  npc(999, 'Magpie Thief', 'thief', 'normal', { c: ['#5a5f78', '#c8c8d8'] }),
  npc(1000, 'Golden Magpie', 'thief', 'normal', { c: ['#ffcb3d', '#fff6d0'] }),
  npc(493, 'The First Mage', 'wizard', ['psychic', 'fairy'], { stage: 2, c: ['#e8e4f8', '#ffd25e'], trim: '#ffd25e', gem: '#ffffff', beard: '#ffffff', size: 1.5 })
];

/** Every wizard form: base id b, adepts b*10+i, archmages b*100+i. */
export const FORMS = WIZARDS.flatMap(w => [
  wizard(w.dex, w.name, [w.el], 0, { c: W[w.el], trim: W[w.el][1], gem: ELEMENTS[w.el].color, base: w.dex }),
  ...w.second.flatMap(([el, adept, arch], i) => [
    wizard(w.dex * 10 + i + 1, adept, [w.el, el], 1, { c: W[w.el], trim: TRIM[el], gem: ELEMENTS[el].color, base: w.dex }),
    wizard(w.dex * 100 + i + 1, arch, [w.el, el], 2, { c: W[w.el], trim: TRIM[el], gem: ELEMENTS[el].color, base: w.dex })])]);

export const CAST = [...FORMS, ...MONSTERS, ...BOSSES, ...WARDENS, ...NPCS];
