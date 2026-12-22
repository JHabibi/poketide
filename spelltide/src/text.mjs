// Wording: engine strings are rewritten for this game; anything that still names the other franchise fails the build.
import { ITEMS } from './items.mjs';
import { ELEMENTS } from '../art/cast.mjs';

/** Words that must never reach a player of this game. */
export const FRANCHISE = /pok[eé]|\bballs?\b(?! lightning)|meowth|snorlax|\bditto\b|arceus|hypno|gengar|gholdengo|eevee|\bmega\b|\bgacha\b|kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|paldea|\bshin(y|ies)\b|\bgym\b|\bdex\b|telegram|legendary partner|\bcandy\b|\btrainer\b|partner|\bspecies\b|professor/i;

const RULES = [
  [/[Aa] legendary Pok[eé]mon awaits in this arena/g, 'A warden waits in this arena'], [/\blegendary(?= awaits| in its arena)/g, 'warden'], [/Legendary defeats/g, 'Wardens beaten'], [/\blegendaries\b/gi, 'wardens'],
  [/\b(Normal|Fire|Water|Grass|Electric|Ice|Poison|Flying|Psychic|Rock|Ghost|Fairy) move damage/g, (m, t) => ELEMENTS[t.toLowerCase()].name + ' spell damage'],
  [/\bdirect move hits?\b/g, m => m.replace('move', 'spell')], [/\b(first|another|1|Which|which|that|switched-off|Original) move\b/g, '$1 spell'], [/links moves/g, 'links spells'], [/Move Forgetter/g, 'forget a spell'],
  [/\bKnockouts\b/g, 'Defeated'], [/\bknockouts\b/g, 'defeated monsters'], [/mini-bosses and shinies/g, 'mini-bosses and rare monsters'],
  [/Pok[eé] ?[Bb]alls?/g, m => /s$/i.test(m) ? 'chests' : 'chest'], [/Pok[eé]mon(?:'s|’s)/g, 'wizard’s'], [/[Ww]ild Pok[eé]mon/g, 'monsters'], [/Pok[eé]mon/g, 'monsters'], [/Pok[eé]Tide/g, 'Spelltide'],
  [/Alolan Meowth|Meowth/g, 'Magpie'], [/Snorlax/g, 'Snoring Giant'], [/Ditto/g, 'Mimic'], [/Arceus/g, 'The First Mage'], [/Hypno/g, 'Dreaming Seer'], [/Gholdengo/g, 'Golden Magpie'],
  [/\bBalls\b/g, 'Chests'], [/\bballs\b/g, 'chests'], [/\bBall\b/g, 'Chest'], [/\bball\b/g, 'chest'], [/The Lab\b/g, 'The tower'], [/\bLab\b/g, 'Tower'], [/\blegendary partner/gi, 'warden'],
  [/\bPartner(?=['’]s|\b)/g, 'Wizard'], [/\bpartner(?=['’]s|\b)/g, 'wizard'], [/\bMoves\b/g, 'Spells'], [/\bmoves\b(?! (?:on|away|to|with|along|at|in|through|slow|fast|toward))/g, 'spells'], [/\bMove\b(?= |$)(?=.*(level|slot|learn|evol))/g, 'Spell'],
  [/\b(new|this|a|one|each|every|starting|second|the|your) move\b/gi, '$1 spell'], [/\bspecies\b/g, 'kinds of monster'], [/\bSpecies\b/g, 'Monsters'], [/\bLegendary Pok/g, 'Warden Pok']
];
export function rewrite(s) { if (typeof s !== 'string') return s; for (const [a, b] of RULES) s = s.replace(a, b); return s; }

const O = { 'type.normal': 'Basic' };
for (const [id, e] of Object.entries(ELEMENTS)) O['type.' + id] = e.name;
for (const [id, d] of Object.entries(ITEMS)) if (d) O['item.' + id] = d[0];
Object.assign(O, {
  'text.ca387fbbf5': 'THE FIRST MAGE HAS AWOKEN!', 'text.39db50c9e0': 'OF THE FIRST MAGE', 'text.b6e3200ce8': 'THE FIRST MAGE · ', 'text.c08ad16e59': ' is nearby!', 'riftIntro.shiny': 'Rare encounter',
  'end.part.seen': 'New forms', 'end.part.shiny': 'Rare monsters', 'end.part.mega': 'Great bosses', 'end.tk.mega': 'Great bosses', 'life.map.k.mega': 'Great boss', 'life.map.d.mega': 'A stronger boss with a bigger reward.', 'minimap.k.shiny': 'Rare monsters', 'megaMode.hud': '',
  'ui.21a49ae8d6': 'Drag anywhere to move · DASH on the right · You cast on your own', 'html.51aa7a022c': 'Choose a reward', 'html.f2930f564f': 'You can only hold one',
  'stats.move': 'Spell', 'end.ko': 'Defeated by kind', 'text.ceec209ca8': 'EVOLVED SPELL', 'text.9be3043aeb': 'A cyclone of thorns spins widely around you.', 'html.eb3f519c10': 'Drag anywhere to move · tap DASH · tap a spell icon to switch it on or off',
  'evolution.transforming': 'Becoming {0}!', 'evoBranch.title': 'Choose your path', 'evoBranch.sub': '{0} has mastered a second element. Pick one for the rest of this run.', 'evoBranch.empty': 'No path is open right now. Your wizard stays as it is.',
  'evoBranch.pick': 'Pick a path', 'evoBranch.confirm': 'Become {0}', 'evoBranch.prompt': 'New path', 'evoBranch.failed': 'This path could not be loaded. Retry, or choose Later to stay as {0}.',
  'item.eviolite.desc': 'Until your wizard is an archmage: +{0}% armor, +{1}% max HP.',
  'ui.628a676818': '<div hidden>{0}{1}</div>', 'ui.0c2bc6ae49': '<div hidden>{0}<div id="over-caught"></div></div>'
});
export const OVERRIDES = O;
