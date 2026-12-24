// Builds the EV table in index.html: node tools/ev-table.js prints `const EV = {...}` (paste it over the old one).
// One entry per decks + dealer rule ("6s", "6h"). Each value is two base-36 digits: round((ev + 2) * 300).
// Layout: hard 4..20 then soft 12..20, each x dealer 2..A x Stand/Hit/Double; then Split for pairs 2..A x dealer 2..A,
// first with double after split, then without;
// then the pairs' own Stand/Hit/Double (in few decks a pair differs from other hands of its total). `edge` = a real table's result per 100 bets with perfect play: [DAS, no DAS, DAS + surrender, no DAS + surrender].
const { execFileSync } = require('child_process');
const run = (n, h, das) => JSON.parse(execFileSync('node', [__dirname + '/strategy-ev.js', n, h, das, 'ev'], { maxBuffer: 1e8 }));
const enc = x => Math.round((x + 2) * 300).toString(36).padStart(2, '0');
const out = {};
for (let n = 1; n <= 8; n++) for (const h of [0, 1]) {
  const a = run(n, h, 1), b = run(n, h, 0);
  let s = '';
  const rows = [...Array.from({ length: 17 }, (_, i) => i === 0 ? 'P2' : i === 16 ? 'P10' : 'H' + (i + 4)), ...Array.from({ length: 9 }, (_, i) => i ? 'S' + (i + 12) : 'P11')];
  for (const row of rows) for (let up = 2; up <= 11; up++) for (const x of 'SHD') s += enc(a[`${row} ${up}`].ev[x]);
  for (const t of [a, b]) for (let v = 2; v <= 11; v++) for (let up = 2; up <= 11; up++) s += enc(t[`P${v} ${up}`].ev.P);
  for (let v = 2; v <= 11; v++) for (let up = 2; up <= 11; up++) for (const x of 'SHD') s += enc(a[`P${v} ${up}`].ev[x]);
  out[n + (h ? 'h' : 's')] = { t: s, edge: [a.edge[0], b.edge[0], a.edge[1], b.edge[1]].map(x => +(x * 100).toFixed(2)) };
}
console.log('const EV = ' + JSON.stringify(out) + ';');
