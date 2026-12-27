// Texte affiché : celui du Complexe Roi Fahd (d[5]), reçu de Quran.com à l'ouverture, toujours recopié par tranches, jamais réécrit.
// aligner() relie chaque lettre à sa place dans le mot affiché : l.i, l.j (position), l.d = signes [{ i, n, m }] où m est la clé d'explication.
const FIN = /[ \u00a0][٠-٩]+$/;
// { t : mots affichés, s : ce qui suit chaque mot (espace, ou rien quand la source les écrit en un seul mot), f : numéro du verset }
function affiche(d) {
  if (d.aff) return d.aff; if (d.brut) return { t: [d[5]], s: [''], f: '' }; // texte reçu différent de celui prévu : montré tel quel, sans découpe
  const f = d[5].match(FIN)?.[0] || '', x = d[5].slice(0, d[5].length - f.length); let t, s;
  if (d[6]) { t = d[6].map(([i, j]) => x.slice(i, j)); s = d[6].map(([, j], k) => k + 1 < d[6].length ? x.slice(j, d[6][k + 1][0]) : ''); }
  else { t = x.split(' '); s = t.map((_, k) => k + 1 < t.length ? ' ' : ''); }
  Object.defineProperty(d, 'aff', { value: { t, s, f } }); return d.aff;
}
// Clé d'explication d'un signe de cette édition (autres codes que le moteur, même sens)
const CLE = { '\u06E1': '\u0652', '\u0652': '\u06DF', '\u0657': '\u064B', '\u065E': '\u064C', '\u0656': '\u064D', '\u0655': '\u0654', '\u06E7': '\u06E6' };
const DEC = { '\u064B': '\u0657', '\u064C': '\u065E', '\u064D': '\u0656' }, DE_CLE = { '\u0652': '\u06E1', '\u06DF': '\u0652', '\u06EB': '\u06EC' }; // et l'inverse, pour montrer un signe seul
const TV = { '\u064E': '\u064B', '\u064F': '\u064C', '\u0650': '\u064D' };
const memo = new Map();
function lireAff(w) {
  if (memo.has(w)) return memo.get(w); const L = lettersOf([...w].map(c => CLE[c] || c).join(''));
  if (memo.size > 3000) memo.clear(); memo.set(w, L); return L;
}
const eg = (a, b) => a === b ? 0 : 'يىئ'.includes(a) && 'يىئ'.includes(b) || HAMZA.includes(a) && HAMZA.includes(b) ? .3 : 'اأإ\u0670ٱ'.includes(a) && 'اأإ\u0670ٱ'.includes(b) ? .6 : 1.6;
function aligner(T, mot) { // T : lettres du moteur pour ce mot, sans les signes d'arrêt
  const all = lireAff(mot), Qs = all.filter(l => !l.stop), n = T.length, m = Qs.length, C = [], out = [];
  for (let i = 0; i <= n; i++) { C.push([]); for (let j = 0; j <= m; j++) C[i][j] = !i ? j : !j ? i : Math.min(C[i - 1][j - 1] + eg(T[i - 1].b, Qs[j - 1].b), C[i - 1][j] + 1, C[i][j - 1] + 1); }
  let i = n, j = m; const P = Array(n).fill(null), seuls = [];
  while (i || j) { if (i && j && C[i][j] === C[i - 1][j - 1] + eg(T[i - 1].b, Qs[j - 1].b)) P[--i] = Qs[--j]; else if (i && C[i][j] === C[i - 1][j] + 1) i--; else seuls.push(Qs[--j]); }
  // Appuis et lettres de l'édition affichée sans équivalent dans le moteur : on les garde avec la lettre voisine
  const D = new Map(); seuls.forEach(q => { const z = Qs.indexOf(q), av = P.lastIndexOf(Qs[z - 1]), ap = P.indexOf(Qs[z + 1]); if (av < 0 || (q.b === A.TATWEEL && !q.m && Qs[z + 1]?.b === A.SMALL_YEH)) D.set(ap, [q.i, 0]); else D.set(av, [-1, q.j]); });
  T.forEach((l, k) => { const q = P[k]; l.cache = !q; l.d = []; l.ti = l.i; l.tj = l.j; if (!q) { l.i = l.j = 0; return; } l.i = q.i; l.j = q.j; const e = D.get(k); if (e) e[0] < 0 ? l.j = e[1] : l.i = e[0]; });
  T.forEach((l, k) => { const q = P[k]; if (!q) return; const tan = [...l.m].find(c => TANWIN.includes(c));
    for (let x = l.i; x < l.j; x++) { const c = mot[x], e = CLE[c] || c; if (!isMn(c)) continue; if (e === q.b) { l.d.push({ i: x, n: 1, m: '' }); continue; }
      if ((T.nu ? TV[c] : tan && TV[c] === tan) && /[ۭۢ]/.test(mot[x + 1] || '')) { l.d.push({ i: x, n: 2, m: TV[c], iq: true }); x++; continue; }
      const nx = T[k + 1]; if (e === A.MADDA && isHamza(l) && nx && nx.cache && nx.b === 'ا') { nx.i = q.i; nx.j = q.j; nx.dans = l; l.d.push({ i: x, n: 1, m: '\u0622' }); continue; }
      if (T.nu && e === A.MADDA && isHamza(l)) { l.d.push({ i: x, n: 1, m: '\u0622' }); continue; }
      l.d.push({ i: x, n: 1, m: e, dec: c === DEC[e] }); }
    for (const [t, a] of [['\u06EB', '\u06EC'], ['\u06E3', '\u06DC']]) if (l.m.includes(t)) for (const y of l.d) if (y.m === a) y.m = t; // même signe, codé autrement
    l.c = [...mot].slice(l.i, l.j).filter((_, x) => !l.d.some(y => y.m && l.i + x >= y.i && l.i + x < y.i + y.n)).join(''); if (isMn(l.c[0])) l.c = 'ـ' + l.c; });
  return { stops: all.filter(l => l.stop), seuls, P };
}
// Lettres et signes d'un mot, lus directement dans le texte affiché
function lettresDe(mot, w) {
  const T = lireAff(mot).filter(l => !l.stop && l.b !== A.TATWEEL).map(l => ({ ...l, w, r: [] })); T.nu = true;
  const { stops } = aligner(T, mot); return { T, stops };
}
// Empreinte d'un texte (FNV-1a)
function empreinte(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; }
