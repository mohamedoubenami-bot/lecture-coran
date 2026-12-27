// Données de la page, SANS le texte du Coran (il est reçu de Quran.com à l'ouverture de chaque sourate).
// Verset : [nombre de mots, traduction, phonétique, sens des mots, grammaire, null (texte à recevoir), coupes ou 0, empreinte].
// Grammaire d'un mot : [début du morceau, étiquette, …, fin]. L'empreinte dit seulement si couleurs et découpe, préparées pour ce texte, peuvent s'y poser.
const fs = require('fs'), vm = require('vm'), zlib = require('zlib'), R = '/home/user/app/', f = p => fs.readFileSync(R + p, 'utf8'), c = vm.createContext({ console });
vm.runInContext(['core.js', 'lang.js', 'aff.js', 'couper.js'].map(x => f('src/' + x)).join('\n') + ';this.E={analyse,aligner,affiche,couper,empreinte}', c);
const E = c.E, Q = JSON.parse(f('build/quran.json')), sj = [];
const inl = a => { const o = new Set(); a[4].forEach((m, k) => { for (let i = 1; i < m.length; i += 2) if (/\|INL/.test(Q.t[m[i]])) o.add(k); }); return o; };
const s = Q.s.map((x, i) => [...x.slice(0, 4), x[4].map((d, a) => {
  const w = d[0].split(' '), aff = E.affiche(d), L = E.analyse(w, inl(d)).filter(l => !l.stop); if (d[5].includes('۩')) sj.push(`${i + 1}:${a + 1}`);
  const g = d[4].map((m, k) => { const T = L.filter(l => l.w === k), S = []; for (let z = 0; z < m.length; z += 2) S.push({ ar: m[z] }); E.aligner(T, aff.t[k]); const cut = E.couper(T, aff.t[k], w[k], S), o = []; S.forEach((_, z) => o.push(cut[z], m[2 * z + 1])); o.push(cut.at(-1)); if (o.some(v => !Number.isInteger(v) || v < 0)) throw Error(`coupe ${i + 1}:${a + 1}`); return o; });
  return [w.length, d[1], d[2], d[3], g, null, d[6] || 0, E.empreinte(d[5])];
}), ...x.slice(5)]);
fs.writeFileSync(R + 'build/donnees.b64', zlib.gzipSync(JSON.stringify({ s, t: Q.t, sj }), { level: 9 }).toString('base64'));
// Cours et fiches : chaque mot cité devient une position (sourate:verset|premier mot-dernier mot), le mot lui-même sera pris dans le texte reçu
const nu = w => w.replace(/[ۖ-ۛ۞۩ۭۢ]/g, '').normalize('NFC');
const ou = (r, t) => { const [s, a] = r.split(':'), W = Q.s[s - 1][4][a - 1][0].split(' ').map(nu), q = t.split(' ').map(nu), k = W.findIndex((_, i) => q.every((x, j) => W[i + j] === x)); if (k < 0) throw Error(`mot introuvable ${r} ${t}`); return `${k}-${k + q.length - 1}`; };
for (const x of ['cours', 'guide']) fs.writeFileSync(R + `build/${x}.js`, f(`src/${x}.js`).replace(/\[(\d+:\d+)\|([\u0621-\u06ED][^\]]*)\]/g, (_, r, t) => `[${r}|${ou(r, t)}]`).replace(/'(\d+:\d+)\|([\u0621-\u06ED][^|']*)\|/g, (_, r, t) => `'${r}|${ou(r, t)}|`));
console.log('données sans texte', sj.length, 'prosternations');
