// Cohérence du cours avec le texte affiché : signes présentés réellement présents, renvois valides, mots cités présents dans leur verset, repères visuels vrais partout.
const fs = require('fs'), vm = require('vm'), R = '/home/user/app/', f = p => fs.readFileSync(R + p, 'utf8'), c = vm.createContext({});
const g = JSON.parse(f('src/cours.gen.json')); vm.runInContext(f('src/lang.js') + f('src/cours.js').replace('%%NB%%', g.NB) + ';this.o={LECONS,SUBTIL,SIGNES,STOPS}', c);
const { LECONS, SUBTIL, SIGNES, STOPS } = c.o, S = JSON.parse(f('build/source.json')).versets, Q = JSON.parse(f('build/quran.json')).s, tout = S.flat().join(' '); let ko = 0; const ok = (t, v) => { if (!v) { ko++; console.log('NON', t); } };
SIGNES.forEach(([s, n, , l]) => { ok('signe absent du texte : ' + n, tout.includes(s === '\u06DF' ? '\u0652' : s)); ok('renvoi ' + n, !l || LECONS[l - 1]); });
for (const s in STOPS) if (s !== 'ۙ') ok('arrêt absent ' + s, tout.includes(s)); ok('ۙ est annoncé absent', !tout.includes('ۙ'));
const src = f('src/cours.js'), nu = w => w.replace(/[ۖ-ۛ۞۩ۭۢ]/g, '').normalize('NFC');
for (const [, n] of src.matchAll(/leçon (\d+)/g)) ok('leçon ' + n, +n <= LECONS.length);
for (const [, s, a, w] of src.matchAll(/\[(\d+):(\d+)\|([^\]]+)\]/g)) ok(`${s}:${a} ${w}`, (' ' + Q[s - 1][4][a - 1][0].split(' ').map(nu).join(' ') + ' ').includes(' ' + w.split(' ').map(nu).join(' ') + ' '));
// Aucun mot vocalisé écrit en dur hors exemples : il serait dans la graphie d'une autre édition
for (const m of src.replace(/'\d+:\d+\|[^']*'|\[\d+:\d+\|[^\]]*\]/g, '').replace(/^\/\/.*$/gm, '').matchAll(/[\u0621-\u065F\u0670-\u06ED]{4,}/g)) ok('mot en dur ' + m[0], !/[\u064B-\u0652\u0670]/.test(m[0]));
// Leçon 9 : ق ط ب ج د sans signe se fondent toujours dans la lettre suivante (shadda, ou ط + ت), hors lettres isolées
S.forEach((x, i) => x.forEach((t, j) => { for (const m of t.replace(/[ۖ-ۛ۩۞]/g, '').matchAll(/[قطبجد](?![\u064B-\u065F\u06E1\u06EA\u0670])\s?([ء-ي])([\u064B-\u065F\u06E1\u0670]*)/g)) ok(`rebond ${i + 1}:${j + 1} ${m[0]}`, /ّ/.test(m[2]) || /^ط[تهس]/.test(m[0])); }));
console.log(ko ? ko + ' écarts' : 'cours cohérent avec le texte affiché'); process.exit(ko ? 1 : 0);
