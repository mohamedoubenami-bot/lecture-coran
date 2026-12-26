// Passe chaque lettre et chaque signe du Coran dans les explications.
const fs = require('fs'), vm = require('vm'), D = JSON.parse(fs.readFileSync(__dirname + '/../build/quran.json'));
const ctx = { D, console, module: undefined }; vm.createContext(ctx);
vm.runInContext(['core', 'lang', 'explain'].map(f => fs.readFileSync(__dirname + '/' + f + '.js', 'utf8')).join('\n') + `
let n = 0, bad = {}, roles = {}; const add = (k, w) => { (bad[k] ||= []).push(w); };
D.s.forEach((s, si) => s[4].forEach((d, ai) => { const W = d[0].split(' '), inl = new Set(d[4].flatMap((m, k) => m.some((x, i) => i % 2 && /\\|INL/.test(D.t[x])) ? [k] : [])), all = analyse(W, inl), L = all.filter(l => !l.stop); let prev = null;
  const seg = d[4].map(m => describe(m, D.t));
  for (const l of all) { const w = (si + 1) + ':' + (ai + 1) + ' ' + W[l.w]; if (l.stop) { if (!STOPS[l.b]) add('stop ' + l.b, w); continue; } n++;
    if (!LETTERS[l.b]) add('lettre U+' + l.b.codePointAt().toString(16), w);
    const c = { L, segs: seg[l.w], prevSegs: seg[l.w - 1], word: W[l.w] };
    for (const r of l.r) if (!RULES[r]) add('règle ' + r, w);
    for (const t of [letterRole(l, c), soundOf(l, L), ...[...l.m].map(m => { if (!MARKS[m]) add('signe U+' + m.codePointAt().toString(16), w); return markRole(l, m, c); })]) if (/undefined|null|NaN/.test(t)) add('texte ' + t.slice(0, 80), w);
    for (const m of l.m) { const t = markRole(l, m, c).split(/[.:]/)[0]; (roles[t] ||= new Map()).set(W[l.w] + '·' + l.b + m, w); } } }));
console.log(n, 'lettres'); for (const k in bad) console.log(k, bad[k].length, bad[k].slice(0, 5));
for (const k in roles) if (/diptote|féminins pluriels|alif maqṣûra|lettre faible|Terminaison fixe|sans que|liaison|elle|apocopé/i.test(k) || roles[k].size < 60) console.log('-', k, roles[k].size, [...roles[k].values()].filter((_, i) => i % Math.ceil(roles[k].size / 6) === 0).join(' | '));
`, ctx);
