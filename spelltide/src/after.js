/* Adjustments that need the engine modules to exist: elements, spells, items, wizard promotion. */
(() => {
  const EL = G.CAST_DATA.ELEMENTS;
  for (const [id, e] of Object.entries(EL)) { G.U.TYPE_COLOR[id] = e.color; G.U.TYPE_NAME[id] = e.name; }
  for (const k of Object.keys(G.U.TYPE_COLOR)) if (!EL[k]) { delete G.U.TYPE_COLOR[k]; delete G.U.TYPE_NAME[k]; }

  // Element chart: 2 strong, .5 weak. The engine softens these to x1.6 and x0.6.
  const CHART = {
    normal: { ghost: .5 }, fire: { ice: 2, grass: 2, poison: 2, water: .5, rock: .5, fire: .5 }, water: { fire: 2, rock: 2, water: .5, grass: .5, ice: .5 },
    grass: { water: 2, rock: 2, fire: .5, poison: .5, grass: .5 }, electric: { water: 2, flying: 2, rock: .5, electric: .5 }, ice: { grass: 2, flying: 2, fire: .5, ice: .5 },
    poison: { grass: 2, fairy: 2, rock: .5, ghost: .5, poison: .5 }, flying: { grass: 2, poison: 2, electric: .5, rock: .5 }, psychic: { poison: 2, ghost: .5, psychic: .5, normal: 2 },
    rock: { fire: 2, electric: 2, flying: 2, grass: .5, water: .5 }, ghost: { psychic: 2, normal: 2, fairy: .5, ghost: .5 }, fairy: { ghost: 2, psychic: 2, fairy: .5, fire: .5 }
  };
  for (const k of Object.keys(G.Types.CHART)) delete G.Types.CHART[k];
  Object.assign(G.Types.CHART, CHART);

  G.SPELLTIDE.finish();

  // Items: drop charms for elements this game does not have.
  for (let i = G.Items.LIST.length - 1; i >= 0; i--) { const it = G.Items.LIST[i]; if (it.booster && !EL[it.type]) { G.Items.LIST.splice(i, 1); delete G.Items.BY[it.id]; delete G.Items.BOOST[it.id]; } }

  // Promotion: second element at level 10 (the engine's branch sheet), archmage at level 20.
  const P = G.Player.prototype;
  P.evolveStarter = function () {
    if (this.visualDisposed || !G.EvoBranch.handles(this)) return;
    if (this.evoBranchDex && this.evolutionStage < 2 && this.level >= G.EVOLUTION.levels[1] && !this.evolving) {
      this.evolutionStage = 2;
      const b = this.evoBranchDex;
      this.evolveTo(((b / 10) | 0) * 100 + b % 10, 2, false);
    }
  };
  G.Regions.ALL.forEach(r => { r.name = G.PLACES[r.id][0]; });
})();
