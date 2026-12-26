// Compare le moteur avec les annotations publiées par quran-tajweed (nombre de règles par verset).
const { analyse } = require('./core.js'), fs = require('fs');
const D = JSON.parse(fs.readFileSync(__dirname + '/../build/quran.json')), ref = JSON.parse(fs.readFileSync('/home/user/cpfair/quran-tajweed/output/tajweed.hafs.uthmani-pause-sajdah.json'));
const map = { idghaam_mutamathilayn: 0, qalqalah_waqf: 'qalqalah', madd_leen: 'madd_246', alif_tanwin: 0, madd_iwad: 0, izhar: 0, izhar_mutlaq: 0, izhar_shafawi: 0, silah: 0, leen: 0, tafkhim: 0, ra_heavy: 0, ra_light: 0, lam_heavy: 0, lam_light: 0, tanwin_wasl: 0, alif_waqf: 0, madd_coupe: 0 };
const S = {}, tot = {}, ex = {}; let r = 0;
const T = Date.now();
D.s.forEach((s, si) => s[4].forEach((a, ai) => {
  const words = a[0].split(' '), inl = new Set(a[4].flatMap((m, k) => /INL/.test(D.t[m[1]]) ? [k] : []));
  const c = {}, d = {};
  for (const l of analyse(words, inl)) for (const x of l.r) { const m = S[x] ||= new Map(); const k = words[l.w] + (/idgh|coupe|wasl$/.test(x) ? ' ' + (words[l.w + 1] || '') : '') + '·' + l.b; m.set(k, (m.get(k) || 0) + 1); }
  for (const l of analyse(words, inl)) for (let x of l.r) { x = x in map ? map[x] : x; if (x) c[x] = (c[x] || 0) + 1; }
  for (const x of ref[r++].annotations) d[x.rule] = (d[x.rule] || 0) + 1;
  for (const x of new Set([...Object.keys(c), ...Object.keys(d)])) {
    const t = tot[x] ||= [0, 0, 0]; t[0] += c[x] || 0; t[1] += d[x] || 0;
    if ((c[x] || 0) !== (d[x] || 0)) { t[2]++; (ex[x] ||= []).push([si + 1, ai + 1, c[x] || 0, d[x] || 0]); }
  }
}));
console.log('ms', Date.now() - T);
for (const x in tot) console.log(x.padEnd(24), 'moteur', tot[x][0], 'réf', tot[x][1], 'versets différents', tot[x][2], (ex[x] || []).filter((_, i) => i % Math.ceil(ex[x].length / 6) === 0).map(e => `${e[0]}:${e[1]} ${e[2]}/${e[3]}`).join('  '));

for (const x in S) if (process.argv.includes(x)) console.log('\n' + x, S[x].size, [...S[x]].filter((_, i) => i % Math.ceil(S[x].size / 45) === 0).map(e => e.join('×')).join(' | '));
