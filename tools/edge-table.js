// Builds the EDGE table in index.html: node tools/edge-table.js prints `const EDGE = {...}` (slow: 224 calculator runs).
// A real table's result per 100 bets with perfect play, one list per decks + dealer rule ("6s", "6h").
// Index: ((doubleRule * 2 + noHoleCard) * 2 + noDoubleAfterSplit) * 2 + surrender, doubleRule = any two cards, 9-11, 10-11, never.
const { execFileSync } = require('child_process');
const edge = (...a) => JSON.parse(execFileSync('node', [__dirname + '/strategy-ev.js', ...a], { maxBuffer: 1e8 })).edge;
const out = {};
for (let n = 1; n <= 8; n++) for (const h of [0, 1]) {
  const list = out[n + (h ? 'h' : 's')] = [];
  for (const lim of ['any', 9, 10, 12]) for (const nh of [0, 1]) for (const das of [1, 0]) {
    const e = edge(n, h, lim === 12 ? 0 : das, 'ev', lim, nh);
    list.push(...[e[0], nh ? e[0] : e[1]].map(x => +(x * 100).toFixed(2))); // no surrender without a hole card
  }
}
console.log('const EDGE = ' + JSON.stringify(out) + ';');
