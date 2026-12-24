// Exact expected-value basic strategy for a finite shoe: node tools/strategy-ev.js <decks> [h17] [das] prints the best play for every hand.
// The charts in index.html were checked against this. Rules: S17 or H17, DAS or not, no resplit, split aces get one card, dealer peeks.
const N = +process.argv[2] || 1, H17 = process.argv[3] === '1', DAS = process.argv[4] !== '0'; // args: decks, dealer hits soft 17 (1/0), double after split (1/0)
const dm = new Map(), hm = new Map(), sm = new Map();
const key = d => d.join(',');
const tot = d => d.reduce((a, b) => a + b, 0);
function dealer(d, hard, ace) { // -> probs [17,18,19,20,21,bust]
  const v = ace && hard + 10 <= 21 ? hard + 10 : hard;
  if (v > 21) return [0,0,0,0,0,1];
  if (v >= 17 && !(H17 && ace && hard === 7)) { const r = [0,0,0,0,0,0]; r[v - 17] = 1; return r; }
  const k = key(d) + '|' + hard + (ace ? 'a' : ''); let r = dm.get(k); if (r) return r;
  r = [0,0,0,0,0,0]; const n = tot(d);
  for (let c = 0; c < 10; c++) if (d[c]) { const p = d[c] / n; d[c]--; const s = dealer(d, hard + c + 1, ace || c === 0); d[c]++; for (let i = 0; i < 6; i++) r[i] += p * s[i]; }
  dm.set(k, r); return r;
}
function dealerStart(d, up) { // up 0=ace..9=ten; hole card can't make blackjack (dealer peeked)
  const k = key(d) + '|' + up; let r = sm.get(k); if (r) return r;
  r = [0,0,0,0,0,0]; const ban = up === 0 ? 9 : up === 9 ? 0 : -1; const n = tot(d) - (ban >= 0 ? d[ban] : 0);
  for (let c = 0; c < 10; c++) if (d[c] && c !== ban) { const p = d[c] / n; d[c]--; const s = dealer(d, up + 1 + c + 1, up === 0 || c === 0); d[c]++; for (let i = 0; i < 6; i++) r[i] += p * s[i]; }
  sm.set(k, r); return r;
}
function stand(d, v, up) { if (v > 21) return -1; const s = dealerStart(d, up); let e = s[5]; for (let i = 0; i < 5; i++) e += 17 + i < v ? s[i] : 17 + i > v ? -s[i] : 0; return e; }
const val = (hard, ace) => ace && hard + 10 <= 21 ? hard + 10 : hard;
function hitEV(d, hard, ace, up) { const n = tot(d); let e = 0; for (let c = 0; c < 10; c++) if (d[c]) { const p = d[c] / n; d[c]--; e += p * play(d, hard + c + 1, ace || c === 0, up); d[c]++; } return e; }
function play(d, hard, ace, up) { // best of hit/stand from here on
  if (hard > 21) return -1;
  const k = key(d) + '|' + hard + (ace ? 'a' : '') + '|' + up; let r = hm.get(k); if (r !== undefined) return r;
  r = Math.max(stand(d, val(hard, ace), up), hard >= 17 && !ace ? -9 : hitEV(d, hard, ace, up));
  hm.set(k, r); return r;
}
function dbl(d, hard, ace, up) { const n = tot(d); let e = 0; for (let c = 0; c < 10; c++) if (d[c]) { const p = d[c] / n; d[c]--; e += p * stand(d, val(hard + c + 1, ace || c === 0), up); d[c]++; } return 2 * e; }
// More house rules: argv 6 = lowest hard total you may double ("9" or "10", up to 11, no soft doubles; default any two cards),
// argv 7 = "1" for no hole card: the dealer's second card comes after you play, and a dealer blackjack takes doubled and split bets too.
const DBL = process.argv[6] || 'any', ENHC = process.argv[7] === '1';
const okD = (hard, ace) => DBL === 'any' || (!(ace && hard + 10 <= 21) && hard <= 11 && hard >= +DBL);
const pbj = (d, up) => ENHC ? (up === 0 ? d[9] : up === 9 ? d[0] : 0) / tot(d) : 0; // no hole card: a dealer blackjack takes every bet on the table
const mix = (d, up, e, stake) => { const q = pbj(d, up); return (1 - q) * e - q * stake; };
function evs(d, hard, ace, up) { return { S: mix(d, up, stand(d, val(hard, ace), up), 1), H: mix(d, up, hitEV(d, hard, ace, up), 1), D: okD(hard, ace) ? mix(d, up, dbl(d, hard, ace, up), 2) : -9 }; }
function evsRaw(d, hard, ace, up) { return { S: stand(d, val(hard, ace), up), H: hitEV(d, hard, ace, up), D: okD(hard, ace) ? dbl(d, hard, ace, up) : -9 }; }
function splitEV(d, v, up) { const n = tot(d); let e = 0; for (let c = 0; c < 10; c++) if (d[c]) { const p = d[c] / n; d[c]--; const hard = v + 1 + c + 1, ace = v === 0 || c === 0;
  e += p * (v === 0 ? mix(d, up, stand(d, val(hard, ace), up), 1) : Math.max(...Object.values(evsRaw(d, hard, ace, up)).slice(0, DAS ? 3 : 2).map((x, i) => mix(d, up, x, i === 2 ? 2 : 1)))); d[c]++; } return 2 * e; }
const full = () => [4,4,4,4,4,4,4,4,4,16].map(x => x * N);
const out = {};
let edge = 0, edgeSur = 0; // the whole game's average result per bet at a real table (blackjack pays 3:2), without and with surrender
for (let up = 0; up < 10; up++) for (let a = 0; a < 10; a++) for (let b = a; b < 10; b++) {
  const d = full(); if (d[a] < 1) continue; d[a]--; if (d[b] < 1) continue; const w0 = (d[a] + 1) * d[b] * (a === b ? .5 : 1); d[b]--; d[up]--;
  const T = 52 * N, f = full(), fu = full(); fu[up]--;
  const pr = f[up] / T * (a === b ? fu[a] * (fu[a] - 1) : 2 * fu[a] * fu[b]) / ((T - 1) * (T - 2)); // chance of this deal
  const bj0 = (up === 0 ? d[9] : up === 9 ? d[0] : 0) / tot(d), bj = ENHC ? 0 : bj0; // chance the dealer has blackjack
  if (a === 0 && b === 9) { edge += pr * (1 - bj0) * 1.5; edgeSur += pr * (1 - bj0) * 1.5; continue; } // blackjack
  const hard = a + b + 2, ace = a === 0, e = evs(d, hard, ace, up);
  const name = a === b ? 'P' + (a === 0 ? 11 : a + 1) : ace ? 'S' + (hard + 10) : 'H' + hard;
  if (a === b) e.P = splitEV(d, a, up); // already counts the bets a dealer blackjack takes
  { const m = Math.max(...Object.values(e)); edge += pr * (-bj + (1 - bj) * m); edgeSur += pr * (-bj + (1 - bj) * Math.max(m, -.5)); }
  const o = out[name + ' ' + (up === 0 ? 11 : up + 1)] ||= { S: 0, H: 0, D: 0, P: 0, w: 0, comps: [] };
  o.w += w0;
  for (const x in e) o[x] += w0 * e[x];
  const bestc = Object.keys(e).sort((x, y) => e[y] - e[x])[0];
  o.comps.push(`${a + 1},${b + 1}:${bestc}`);
}
const res = {};
for (const k in out) { const o = out[k]; const acts = k[0] === 'P' ? ['S','H','D','P'] : ['S','H','D'];
  const s = [...acts].sort((x, y) => o[y] - o[x]); const noD = ['S','H'].sort((x, y) => o[y] - o[x])[0];
  res[k] = { ev: Object.fromEntries(acts.map(x => [x, +(o[x] / o.w).toFixed(4)])), best: s[0], noD, sur: -.5 * o.w > o[s[0]], surMargin: +(-.5 * o.w - o[s[0]]).toFixed(4), // sur: late surrender (lose half) beats every other play
    margin: +((o[s[0]] - o[s[1]]) / 1).toFixed(4), comps: o.comps.join(' ') }; }
if (process.argv[5] === 'ev') res.edge = [edge, edgeSur]; // only for tools/ev-table.js
console.log(JSON.stringify(res));
