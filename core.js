// Christmas bingo generator: N unique 5x5 bingo cards (24 words + FREE center),
// fully in the browser: no network call, no account, printable + CSV.
// Cards are drawn with a seeded RNG so results are reproducible and testable.

function csvEscape(v) {
  const s = String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const DEFAULT_WORDS = [
  'Tree', 'Santa', 'Snowman', 'Reindeer', 'Elf', 'Gift', 'Candy cane', 'Stocking',
  'Mistletoe', 'Ornament', 'Wreath', 'Sleigh', 'Bell', 'Candle', 'Fireplace', 'Cocoa',
  'Mittens', 'Scarf', 'Boots', 'Present', 'Ribbon', 'Bow', 'Carol', 'Angel',
  'Star', 'Nativity', 'Cookie', 'Milk', 'Chimney', 'Jingle', 'Frosty', 'Gingerbread',
  'Nutmeg', 'Peppermint', 'Lights', 'Garland', 'Card', 'Letter to Santa', 'Naughty', 'Nice',
  'Sugar plum', 'Jingle bells', 'Candy', 'Pie', 'Turkey', 'Cranberry', 'Sweater', 'Mittens warm',
  'Snowball', 'Icicle', 'Holly', 'Pudding', 'Tinsel', 'Jingle all', 'Deck the halls', 'Joy',
  'Peace', 'Noel', 'Yule log', 'Epiphany', 'Boxing day'
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// One 5x5 card: cells[12] (row 2, col 2) is FREE. 24 unique words from the list.
function makeCard(rng, words) {
  if (!Array.isArray(words) || words.length < 24) throw new Error('Need at least 24 words (default list has ' + DEFAULT_WORDS.length + ').');
  const picked = shuffled(words, rng).slice(0, 24);
  const cells = new Array(25).fill(null);
  cells[12] = 'FREE';
  let k = 0;
  for (let i = 0; i < 25; i++) { if (i !== 12) cells[i] = picked[k++]; }
  return cells;
}

function makeCards(n, seed, words) {
  if (!isFinite(n) || n < 1 || n > 100) throw new Error('Number of cards must be between 1 and 100.');
  if (!isFinite(seed) || seed < 0) throw new Error('Seed must be a positive integer.');
  const list = words || DEFAULT_WORDS;
  const rng = mulberry32(seed);
  const cards = [];
  for (let i = 0; i < n; i++) cards.push(makeCard(rng, list));
  return cards;
}

function parseWords(text) {
  const out = [];
  const seen = new Set();
  text.split(/[\n,;]/).forEach((w) => {
    const t = w.trim();
    if (t && !seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); out.push(t); }
  });
  return out;
}

function cardsToCsv(cards) {
  const lines = [];
  cards.forEach((card, ci) => {
    lines.push(['card_' + (ci + 1), 'c1', 'c2', 'c3', 'c4', 'c5'].map(csvEscape).join(','));
    for (let r = 0; r < 5; r++) {
      lines.push(['row' + (r + 1)].concat(card.slice(r * 5, r * 5 + 5)).map(csvEscape).join(','));
    }
  });
  return lines.join('\n') + '\n';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DEFAULT_WORDS, mulberry32, makeCard, makeCards, parseWords, cardsToCsv, csvEscape };
}
