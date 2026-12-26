// Exemples présents dans le verset, comptes des règles à jour. Écrit NB et le pourcentage dans src/cours.gen.json.
const fs = require('fs'), vm = require('vm'), R = '/home/user/app/', f = p => fs.readFileSync(R + p, 'utf8');
const c = vm.createContext({ console }); vm.runInContext(f('src/core.js') + f('src/lang.js') + ';this.go=analyse;this.A=A', c);
const Q = JSON.parse(f('build/quran.json')).s, N = {}, al = [];
Q.forEach((s, i) => s[4].forEach((v, j) => { const w = v[0].split(' '); c.go(w).forEach(l => l.r.forEach(r => { N[r] = (N[r] || 0) + 1; if (/^lam_(heavy|light)/.test(r)) al.push(r + ' ' + w[l.w]); })); }));
const t = f('src/cours.js').replace('%%NB%%', JSON.stringify(N).slice(1, -1)); vm.runInContext(t + ';this.L=LECONS;this.U=SUBTIL', c);
const skip = /^(silah|leen|madd_iwad)$/, all = Object.entries(N).filter(([r]) => !skip.test(r)).reduce((n, x) => n + x[1], 0), es = c.L.filter(l => l.p === 0).flatMap(l => l.r).reduce((n, r) => n + N[r], 0);
console.log('total', all, 'essentiel', es, (100 * es / all).toFixed(1) + ' %'); fs.writeFileSync(R + 'src/cours.gen.json', JSON.stringify({ NB: JSON.stringify(N).slice(1, -1), PC: String(Math.floor(100 * es / all)) }));
const st = w => w.replace(/[ۖ-ۛ۞۩ۭۢ]/g, '').normalize('NFC'), ex = [...c.L.flatMap(l => l.e), ...c.U.flatMap(x => x[1].flatMap(y => y[2]))]; let ko = 0;
for (const e of ex) { const [r, w, l] = e.split('|'), [s, a] = r.split(':'), W = Q[s - 1][4][a - 1][0].split(' ').map(st), q = w.split(' ').map(st); if (!l || !W.some((_, i) => q.every((x, j) => W[i + j] === x))) { ko++; console.log('FAUX', e, '::', Q[s - 1][4][a - 1][0].slice(0, 260)); } }
console.log(ex.length, 'exemples,', ko, 'faux ;', c.L.length, 'leçons ;', c.U.reduce((n, x) => n + x[1].length, 0), 'subtilités'); const o = {}; al.forEach(x => o[x] = (o[x] || 0) + 1); console.log(o);
