// Voyelle de départ de chaque ٱ du Coran, comparée à la translittération mot à mot (source différente).
const fs = require('fs'), vm = require('vm'), D = __dirname + '/', c = vm.createContext({}); vm.runInContext(fs.readFileSync(D + 'wasl.js', 'utf8') + ';this.f=depart', c);
const { s: S, t: T } = JSON.parse(fs.readFileSync(D + '../build/quran.json')), n = {}, ec = {}, ex = {}; let cmp = 0;
S.forEach((x, s) => x[4].forEach((d, a) => d[0].split(' ').forEach((w, k) => { const r = c.f(w, T[d[4][k][1]]); if (!r) return; n[r.cas] = (n[r.cas] || 0) + 1; (ex[r.cas + r.son] ||= new Set()).add(w);
  const p = d[2][k][0]; if (!r.v || !'aiu'.includes(p)) return; cmp++; if (p !== { ou: 'u' }[r.v] && p !== r.v) (ec[`${w} ${r.v}≠${p}`] ||= []).push(`${s + 1}:${a + 1}`); })));
console.log(n, cmp, 'comparés'); console.log(ec); for (const k in ex) console.log(k, ex[k].size, [...ex[k]].slice(0, 90).join(' '));
