const fs = require('fs'), vm = require('vm'), D = __dirname + '/', c = vm.createContext({ console });
vm.runInContext(['core.js', 'lang.js', 'guide.js', 'explain.js', 'fin.js'].map(f => fs.readFileSync(D + f, 'utf8')).join('\n') + ';globalThis.E = { analyse, ending };', c);
const { s: S, t: T } = JSON.parse(fs.readFileSync(D + '../build/quran.json')), ko = [], by = {}; let n = 0;
S.forEach((x, s) => x[4].forEach((d, a) => { const words = d[0].split(' '), inl = new Set(); d[4].forEach((m, k) => { for (let i = 1; i < m.length; i += 2) if (/\|INL/.test(T[m[i]])) inl.add(k); }); const all = c.E.analyse(words, inl), L = all.filter(l => !l.stop);
  words.forEach((w, k) => { const f = c.E.ending(all, L, k, words); if (!f) return; n++; const id = `${s + 1}:${a + 1} ${w}`; if (/undefined|null|NaN/.test(JSON.stringify([f.written, f.stop, f.why, f.go || '', f.gwhy, f.join])) || !f.stop || !f.written) ko.push(id + ' ' + f.written + '/' + f.stop);
    if (/(ou|[^aâ]i|a|oun|in|an)$/.test(f.stop) && !/[âîû]$/.test(f.stop) && f.stop !== f.written && f.e.b !== 'ن') ko.push('voyelle brève ' + id + ' ' + f.stop);
    for (const t of [f.why.replace(/« .*? »/g, '_'), 'L ' + f.gwhy.replace(/dans le \S+( \S+)? du|avant le .*? \(|parce que le .*? vient/, '_')]) (by[t] ||= []).push(`${id} ${f.written} | ${f.go} | ${f.stop}`); }); }));
console.log(n, 'mots, problèmes', ko.length, ko.slice(0, 25)); for (const t in by) { const v = by[t]; console.log('-', t.slice(0, 90), v.length); for (const i of [.13, .52, .87]) console.log('    ', v[Math.floor(i * v.length)]); }
const [w104] = [S[103][4][0][0].split(' ')], al = c.E.analyse(w104), r = c.E.ending(al, al.filter(l => !l.stop), 2, w104); console.log(r.join, r.written, '|', r.go, r.gwhy, '|', r.stop, r.why);
