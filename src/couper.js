// Au montage seulement (donnees.js) : endroits où couper le mot affiché, d'après les morceaux du Quranic Arabic Corpus.
// Morceaux de grammaire : on découpe le mot affiché aux mêmes endroits que le mot du moteur
function couper(T, mot, tMot, segs) {
  let n = 0; const cut = segs.map(s => { let p = 0, c = 0; while (p < tMot.length && (WAQF.test(tMot[p]) || /\s/.test(tMot[p]) || c < n)) { if (!WAQF.test(tMot[p]) && !/\s/.test(tMot[p])) c++; p++; } n += [...s.ar].length; // début du morceau dans le mot du moteur
    let z = T.findIndex(l => l.tj > p); if (z < 0) return -1; const l = T[z]; if (l.ti === p && !l.cache) return l.i; const y = l.d.find(y => y.m && y.m === tMot[p]); if (y) return y.i; while (z < T.length && T[z].cache) z++; return T[z] && T[z] !== l ? T[z].i : l.j; });
  const v = T.filter(l => !l.cache), fin = Math.max(...v.map(l => l.j)); cut[0] = v[0].i; for (let k = segs.length - 1; k; k--) if (!segs[k].ar) cut[k] = k + 1 < segs.length ? cut[k + 1] : fin; // pronom sous-entendu : rien n'est écrit
  return [...cut, fin];
}
