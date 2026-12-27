// Exemples présents dans le verset.
const fs = require('fs'), vm = require('vm'), R = '/home/user/app/', f = p => fs.readFileSync(R + p, 'utf8');
const c = vm.createContext({ console }); vm.runInContext(f('src/core.js') + f('src/lang.js') + ';this.go=analyse;this.A=A', c);
const Q = JSON.parse(f('build/quran.json')).s;
const t = f('src/cours.js'); vm.runInContext(t + ';this.L=LECONS;this.U=SUBTIL', c);
const st = w => w.replace(/[ۖ-ۛ۞۩ۭۢ]/g, '').normalize('NFC'), ex = [...c.L.flatMap(l => l.e), ...c.U.flatMap(x => x[1].flatMap(y => y[2]))]; let ko = 0;
for (const e of ex) { const [r, w, l] = e.split('|'), [s, a] = r.split(':'), W = Q[s - 1][4][a - 1][0].split(' ').map(st), q = w.split(' ').map(st); if (!l || !W.some((_, i) => q.every((x, j) => W[i + j] === x))) { ko++; console.log('FAUX', e, '::', Q[s - 1][4][a - 1][0].slice(0, 260)); } }
console.log(ex.length, 'exemples,', ko, 'faux ;', c.L.length, 'leçons ;', c.U.reduce((n, x) => n + x[1].length, 0), 'subtilités'); if (ko) process.exit(1);
