// Hamzat al-waṣl : quelle voyelle dire si l'on commence par ce mot. Rien n'est ajouté au texte, tout va dans l'explication.
// mot : texte servant au calcul ; tag : étiquette grammaticale du premier morceau.
function depart(mot, tag) {
  const w = mot.replace(/^۞\s*/, ''); if (!w.includes('ٱ')) return null;
  if (w[0] !== 'ٱ') return { v: '', son: '', cas: 'attache', why: 'Dans ce mot, une petite lettre est collée devant l’alif. On ne peut donc pas commencer par lui : il ne se prononce jamais ici.' };
  if (w.startsWith('ٱلِٱسْم')) return { v: 'a', son: 'a', cas: 'ism', why: 'C’est l’article « al ». Ce mot est un cas à part : on peut commencer par « alismou » ou directement par « lismou ». Le deuxième alif ne se lit jamais.' };
  if (/DET/.test(tag) || /^N.*LEM:(ال|اللّ)/.test(tag)) return { v: 'a', son: 'a', cas: 'al', why: /LEM:الل/.test(tag) ? 'Le nom d’Allah commence toujours par « a ».' : /REL/.test(tag) ? 'Les mots de la famille de « alladhî » commencent toujours par « a », comme avec l’article « al ».' : 'Devant l’article « al », c’est toujours « a ».' };
  if (tag[0] === 'N') return { v: 'i', son: 'i', cas: 'nom', why: /VN/.test(tag) ? 'C’est un nom tiré d’un verbe : il commence par « i ».' : 'C’est l’un des quelques noms à apprendre par cœur (nom, fils, fille, homme, femme, deux) : ils commencent par « i ».' };
  const L = w.match(/[\u0621-\u064a\u0671][\u0654\u0655]?[\u064b-\u065f\u0670\u06d6-\u06ed]*/g), z = L[1].includes('ّ') ? L[1] : L[2]; // une lettre doublée compte pour deux
  const v3 = z.includes('ُ') ? 'ou' : z.includes('ِ') ? 'i' : 'a', prete = v3 === 'ou' && /IMPV\|VF:1\|ROOT:..[يى]/.test(tag), v = v3 === 'ou' && !prete ? 'ou' : 'i', dbl = z === L[1] ? ' (la lettre doublée compte pour deux)' : '';
  const lg = /^[ئؤءأ]ْ/.test(L[1]), son = lg ? (v === 'i' ? 'î' : 'oû') : v;
  return { v, son, cas: prete ? 'prete' : v3, why: (prete ? 'La 3ᵉ lettre de ce verbe porte « ou », mais ce « ou » est passager : à l’origine, c’était un « i ». On commence donc par « i ».' : v3 === 'ou' ? `C’est un verbe, et sa 3ᵉ lettre porte « ou »${dbl} : on commence par « ou ».` : `C’est un verbe, et sa 3ᵉ lettre porte « ${v3} »${dbl} : on commence par « i ».`) + (lg ? ` La hamza qui suit n’a pas de voyelle : elle se transforme et allonge le son, « ${son} ».` : '') };
}
