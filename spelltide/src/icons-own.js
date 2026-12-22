/* Replaces the engine's ball icons with a gem in five colours, one per rarity. */
(() => {
  const rows = ['............', '....kkkk....', '...kwrrrk...', '..kwrrrrsk..', '.kwrrrrrrsk.', '.krrrrrrrsk.', '..krrrrrsk..', '...krrrsk...', '....krsk....', '.....kk.....', '............', '............'];
  const gem = (r, s, w) => ({ pal: { r, s, w }, rows });
  Object.assign(G.Icons.UI, { ball: gem('#9aa8bd', '#66738a', '#ffffff'), ball2: gem('#5fd08a', '#2f8f57', '#e0ffe8'), ball3: gem('#5fb0ff', '#2f6fb8', '#e4f2ff'), ballLux: gem('#c47bff', '#7f3fc0', '#f4e4ff'), ball4: gem('#ffcb3d', '#c08a10', '#fff6d0') });
})();
