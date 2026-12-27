// Fiches de grammaire : sujet ou complément sur tout le Coran, erreurs connues du corpus, rôle des voyelles finales particulières.
const fs = require('fs'), vm = require('vm'), R = '/home/user/app/', c = vm.createContext({ console });
vm.runInContext(['core.js', 'lang.js', 'guide.js', 'explain.js', 'aff.js'].map(f => fs.readFileSync(R + 'src/' + f, 'utf8')).join('\n') + ';this.E={describe,markRole,analyse}', c);
const Q = JSON.parse(fs.readFileSync(R + 'build/quran.json')); let ko = 0; const ok = (t, v) => { if (!v) { ko++; if (ko < 40) console.log('NON', t); } };
const fiche = (s, a, k) => c.E.describe(Q.s[s - 1][4][a - 1][4][k], Q.t);
Q.s.forEach((s, i) => s[4].forEach((v, a) => v[0].split(' ').forEach((w, k) => { const D = fiche(i + 1, a + 1, k), V = D.find(x => x.kind === 'verb'), r = `${i + 1}:${a + 1} ${w}`; if (!V) return;
  const suj = D.filter(x => x.name === 'Pronom sujet du verbe'); ok(r + ' deux sujets', suj.length < 2);
  suj.forEach(x => ok(`${r} sujet ${x.d[0]} / verbe ${V.d.join(' ')}`, V.d.some(d => d === x.d[0])));
  if (!D.some(x => x.name === 'Noûn d’insistance') && V.t.person && /P$/.test(V.t.person) && !(V.t.person === '1P' && !V.t.f.has('PERF'))) ok(r + ' pluriel sans sujet', suj.length === 1); })));
const mot = (r, x) => { const [s, a] = r.split(':').map(Number), k = Q.s[s - 1][4][a - 1][0].split(' ').findIndex(w => w.normalize('NFC').includes(x.normalize('NFC'))); return fiche(s, a, k); };
ok('59:9 accompli « ils »', /accompli \(passé\)/.test(mot('59:9', 'تَبَوَّءُو')[0].name) && mot('59:9', 'تَبَوَّءُو')[0].d.join().includes('ils'));
ok('14:37 cas indirect', mot('14:37', 'ذِى').some(x => x.d.join().includes('indirect')));
ok('2:132 noûn d’insistance', mot('2:132', 'تَمُوتُ')[1].name === 'Noûn d’insistance');

// Rôle de la voyelle finale : phrase attendue (ou interdite) pour des mots précis
const role = (r, x, b, m) => { const [s, a] = r.split(':').map(Number), v = Q.s[s - 1][4][a - 1], W = v[0].split(' '), k = W.findIndex(w => w.normalize('NFC').includes(x.normalize('NFC'))), L = c.E.analyse(W), segs = fiche(s, a, k), prevSegs = k ? fiche(s, a, k - 1) : [];
  segs.forEach(x => x.mq = x.ar); prevSegs.forEach(x => x.mq = x.ar); const l = L.filter(l => l.w === k && !l.stop && l.b === b && l.m.includes(m)).pop(); return l ? c.E.markRole(l, m, { L, segs, prevSegs, word: W[k] }) : 'ABSENT'; };
const att = (r, x, b, m, re) => { const t = role(r, x, b, m); ok(`${r} ${x} : ${t}`, re.test(t)); };
att('2:158', 'جُنَاحَ', 'ح', 'َ', /^Fatha finale : marque du cas direct/);
att('3:27', 'ٱلْحَىَّ', 'ى', 'َ', /^Fatha finale : marque du cas direct/);
att('2:14', 'شَيَٰطِينِ', 'ن', 'ِ', /^Kasra finale : marque du cas indirect/);
att('36:31', 'ٱلْقُرُونِ', 'ن', 'ِ', /^Kasra finale : marque du cas indirect/);
att('1:2', 'ٱلْعَٰلَمِينَ', 'ن', 'َ', /noun du pluriel masculin/);
att('17:23', 'وَٰلِدَيْنِ', 'ن', 'ِ', /noun du duel/);
att('114:5', 'ٱلنَّاسِ', 'س', 'ِ', /^Kasra finale/);
att('40:32', 'قَوْمِ', 'م', 'ِ', /« mon »/);
att('69:26', 'حِسَابِيَهْ', 'ب', 'ِ', /« mon »/);
att('55:24', 'ٱلْجَوَارِ', 'ر', 'ِ', /yâʾ final/);
att('12:39', 'صَىٰحِبَىِ', 'ب', 'َ', /duel/);
[['13:3', 'زَوْجَيْنِ', /direct ou indirect/], ['49:9', 'طَآئِفَتَانِ', /cas sujet/], ['9:10', 'مُعْتَدُونَ', /cas sujet/], ['9:71', 'مُؤْمِنَٰتُ', /cas sujet/], ['55:12', 'رَّيْحَانُ', /cas sujet/], ['27:60', 'ذَاتَ', /cas direct/], ['12:43', 'أُخَرَ', /cas indirect/], ['51:7', 'ذَاتِ', /cas indirect/], ['26:19', 'فَعْلَتَ', /cas direct/], ['33:30', 'نِسَآءَ', /cas direct/], ['26:198', 'أَعْجَمِينَ', /direct ou indirect/]].forEach(([r, x, re]) => { const d = mot(r, x).map(y => y.d.join()).join(); ok(`${r} ${x} : ${d}`, re.test(d)); });
[['1:5', 'إِيَّاكَ', '« toi'], ['3:37', 'لَكِ', '« toi'], ['2:22', 'لَكُمُ', '« vous, votre'], ['2:29', 'هُوَ', '« il ']].forEach(([r, x, e]) => { const d = mot(r, x).map(y => y.d.join()).join(); ok(`${r} ${x} : ${d}`, d.includes(e)); });
// Toute lettre solaire doublée par l'article, même après un signe d'arrêt dans le verset
Q.s.forEach((s, i) => s[4].forEach((v, a) => { const W = v[0].split(' '), L = c.E.analyse(W), N = L.filter(x => !x.stop); N.forEach((l, j) => { const p = N[j - 1]; if (!l.m.includes('ّ') || l.from || !p || p.w !== l.w || !p.r.includes('lam_shamsiyyah')) return; const segs = fiche(i + 1, a + 1, l.w); segs.forEach(x => x.mq = x.ar); const t = c.E.markRole(l, 'ّ', { L, segs, prevSegs: [], word: W[l.w] }); ok(`${i + 1}:${a + 1} ${W[l.w]} : ${t}`, /vient de l’article/.test(t)); }); }));
console.log(ko ? ko + ' écarts' : 'grammaire cohérente'); process.exit(ko ? 1 : 0);
