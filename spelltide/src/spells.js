/* Spelltide spellbook: which engine moves are kept, and what each is called here.
   id: [element, name, evolved name]. Damage, cooldown and behaviour stay in js/data/moves.js. */
G.SPELLTIDE = (() => {
  const SPELLS = {
    tackle: ['normal', 'Staff Strike', 'Staff Flurry'], 'quick-attack': ['normal', 'Blink Dash', 'Phase Dash'], 'swords-dance': ['normal', 'Battle Chant'], agility: ['normal', 'Haste'], harden: ['normal', 'Stoneskin'],
    'body-slam': ['normal', 'Shock Palm', 'Titan Palm'], 'hyper-voice': ['normal', 'Word of Power', 'Thunderous Word'], substitute: ['normal', 'Spell Totem', 'Twin Totems'], 'hyper-beam': ['normal', 'Mana Cannon', 'Mana Annihilator'], 'rapid-spin': ['normal', 'Whirling Staff', 'Staff Cyclone'],
    ember: ['fire', 'Firebolt', 'Fireball'], flamethrower: ['fire', 'Fire Breath', 'Inferno Breath'], 'fire-spin': ['fire', 'Ember Ring', 'Phoenix Ring'], 'heat-wave': ['fire', 'Flame Burst', 'Volcanic Burst'], 'will-o-wisp': ['fire', 'Fire Totem', 'Bonfire Totem'], 'flame-wheel': ['fire', 'Scorched Path', 'Blazing Path'], 'flame-charge': ['fire', 'Comet Dash', 'Meteor Dash'],
    'water-gun': ['water', 'Water Bolt', 'Scalding Bolt'], bubble: ['water', 'Tide Burst', 'Tidal Surge'], 'hydro-pump': ['water', 'Torrent', 'Leviathan Torrent'], 'aqua-ring': ['water', 'Healing Spring'], 'bubble-beam': ['water', 'Foam Spray', 'Riptide Spray'], whirlpool: ['water', 'Maelstrom', 'Abyssal Maelstrom'],
    'vine-whip': ['grass', 'Thorn Lash', 'Bramble Lash'], 'razor-leaf': ['grass', 'Leaf Blade', 'Twin Leaf Blades'], 'leaf-storm': ['grass', 'Petal Ring', 'Petal Tempest'], 'giga-drain': ['grass', 'Rooting Grove', 'Elder Grove'], 'seed-bomb': ['grass', 'Bursting Seed', 'Seed Volley'], 'energy-ball': ['grass', 'Seeker Spore', 'Spore Swarm'], 'solar-beam': ['grass', 'Sunlance', 'Solstice Lance'], 'attack-order': ['grass', 'Bee Swarm', 'Queen’s Swarm'],
    'thunder-shock': ['electric', 'Spark', 'Lightning Bolt'], discharge: ['electric', 'Static Field', 'Storm Field'], thunderbolt: ['electric', 'Chain Lightning', 'Forked Lightning'], 'thunder-wave': ['electric', 'Stunning Jolt', 'Thunder Prison'], 'electro-ball': ['electric', 'Ball Lightning', 'Rolling Thunder'], electroweb: ['electric', 'Spark Web', 'Live Web'],
    'ice-beam': ['ice', 'Frost Ray', 'Blizzard Ray'], 'powder-snow': ['ice', 'Chill Aura', 'Winter Aura'], hail: ['ice', 'Hailstorm', 'Glacierfall'], 'ice-shard': ['ice', 'Icicle', 'Icicle Volley'], 'freeze-dry': ['ice', 'Flash Freeze', 'Deep Freeze'], avalanche: ['ice', 'Ice Wall', 'Glacier Wall'],
    sludge: ['poison', 'Acid Bolt', 'Acid Bomb'], 'poison-sting': ['poison', 'Venom Needle', 'Venom Volley'], toxic: ['poison', 'Miasma Trail', 'Plague Trail'], 'toxic-spikes': ['poison', 'Blight Sigils', 'Plague Sigils'], 'acid-spray': ['poison', 'Bouncing Bile', 'Bile Barrage'], venoshock: ['poison', 'Detonate Blight', 'Plague Burst'],
    gust: ['flying', 'Wind Ring', 'Hurricane Ring'], 'wing-attack': ['flying', 'Wind Slash', 'Gale Slash'], 'aerial-ace': ['flying', 'Gale Step', 'Storm Step'], whirlwind: ['flying', 'Push of Wind', 'Great Gale'], 'air-slash': ['flying', 'Air Dart', 'Air Dart Volley'], tailwind: ['flying', 'Slipstream', 'Jet Stream'],
    confusion: ['psychic', 'Arcane Missile', 'Arcane Barrage'], psybeam: ['psychic', 'Arcane Ray', 'Prismatic Ray'], psychic: ['psychic', 'Mind Blast', 'Mind Storm'], 'psycho-cut': ['psychic', 'Phantom Blade', 'Phantom Blades'], extrasensory: ['psychic', 'Repulse', 'Grand Repulse'], 'mist-ball': ['psychic', 'Seeker Orb', 'Seeker Orbs'],
    'rock-throw': ['rock', 'Stone Throw', 'Boulder Throw'], 'rock-slide': ['rock', 'Rockfall', 'Mountainfall'], 'rock-tomb': ['rock', 'Entomb', 'Grand Entomb'], 'ancient-power': ['rock', 'Stone Ring', 'Monolith Ring'], 'power-gem': ['rock', 'Bouncing Gem', 'Jewel Storm'], 'mud-shot': ['rock', 'Mud Burst', 'Earthen Burst'], bulldoze: ['rock', 'Tremor', 'Earthshaker'], bonemerang: ['rock', 'Stone Disc', 'Twin Discs'], spikes: ['rock', 'Stone Spikes', 'Fissure Spikes'], 'sand-tomb': ['rock', 'Quicksand', 'Burning Sands'], magnitude: ['rock', 'Fault Line', 'Great Quake'], rollout: ['rock', 'Rolling Boulder', 'Boulder Run'],
    lick: ['ghost', 'Grave Touch', 'Reaper Touch'], 'shadow-ball': ['ghost', 'Shadow Bolt', 'Umbral Bolt'], hex: ['ghost', 'Chain Hex', 'Grand Hex'], 'shadow-sneak': ['ghost', 'Creeping Shade', 'Shade Pack'], 'ominous-wind': ['ghost', 'Soul Vortex', 'Soul Maw'], 'phantom-force': ['ghost', 'Shadow Step', 'Spectral Rift'], 'dark-pulse': ['ghost', 'Dark Burst', 'Eclipse Burst'], 'night-shade': ['ghost', 'Dread Aura', 'Nightmare Aura'], 'night-slash': ['ghost', 'Reaping Scythe', 'Grim Harvest'], 'knock-off': ['ghost', 'Soul Harvest', 'Soul Thief'],
    'fairy-wind': ['fairy', 'Light Burst', 'Dawn Burst'], 'dazzling-gleam': ['fairy', 'Radiant Aura', 'Sanctuary'], 'draining-kiss': ['fairy', 'Mending Mote', 'Mending Swarm'], 'play-rough': ['fairy', 'Radiant Smite', 'Dawn Smite'], 'disarming-voice': ['fairy', 'Blinding Flash', 'Solar Flash'], charm: ['fairy', 'Enthrall', 'Grand Enthrall'], 'flash-cannon': ['fairy', 'Sunbeam', 'Judging Ray'], 'mirror-shot': ['fairy', 'Mirror Ray', 'Hall of Mirrors'], 'metal-burst': ['fairy', 'Mirror Ward', 'Shattering Ward'], 'meteor-mash': ['fairy', 'Falling Stars', 'Starfall']
  };
  /* Trim and rename the engine's raw move list before pools are built. */
  function tune(raw) {
    for (let i = raw.length - 1; i >= 0; i--) {
      const s = SPELLS[raw[i].id];
      if (!s) { raw.splice(i, 1); continue; }
      raw[i].type = s[0]; raw[i].name = s[1];
    }
  }
  /* The same for the second pack; its rows are arrays [id, name, type, kind, cd, dmg, evolved name, ...]. */
  function tune12(rows) {
    for (let i = rows.length - 1; i >= 0; i--) {
      const s = SPELLS[rows[i][0]];
      if (!s) { rows.splice(i, 1); continue; }
      rows[i][1] = s[1]; rows[i][2] = s[0]; rows[i][6] = s[2];
    }
  }
  /* After all packs are registered: names of evolved spells. */
  function finish() {
    for (const [id, s] of Object.entries(SPELLS)) {
      const m = G.Moves.BY_ID[id]; if (!m) throw Error('Unknown engine move ' + id);
      m.name = s[1]; m.type = s[0];
      if (s[2] && G.Moves.EVO[id]) G.Moves.EVO[id] = [s[2], G.Moves.EVO[id][1], ...G.Moves.EVO[id].slice(2)];
    }
  }
  return { SPELLS, tune, tune12, finish };
})();
