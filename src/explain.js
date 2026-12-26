// Explique une lettre ou un signe dans son contexte (prononciation et rôle grammatical).
const SKIP = /[ۭۢۖ-ۜ۞۩\s\u00a0]/;
function segOf(word, segs, pos) {
  let n = 0; for (let i = 0; i < pos; i++) if (!SKIP.test(word[i])) n++;
  for (const s of segs) { const len = [...s.ar].filter(c => !SKIP.test(c)).length; if (n < len) return s; n -= len; }
  return segs[segs.length - 1];
}
const LAT = l => l.b === A.WASLA ? '' : isHamza(l) ? 'ʾ' : l.b === 'ة' ? 't' : l.b === 'ى' ? 'y' : (LETTERS[l.b] || ['', ''])[1];
// Son produit par la lettre avec sa voyelle
function soundOf(l, L) {
  if (l.stop || l.mute) return '';
  if (l.inl) return ({ ا: 'alif', ل: 'lâm', م: 'mîm', ص: 'ṣâd', ر: 'râ', ك: 'kâf', ه: 'hâ', ي: 'yâ', ع: 'ʿayn', ط: 'ṭâ', س: 'sîn', ح: 'ḥâ', ق: 'qâf', ن: 'noûn' })[l.b] || '';
  const q = L[l.k + 1];
  if (l.long) { const p = L[l.k - 1]; return l.b === 'و' || l.b === A.SMALL_WAW ? 'oû' : l.b === A.SMALL_YEH || ('يى'.includes(l.b) && vowel(p) === A.KASRA) ? 'î' : 'â'; }
  const v = vowel(l), c = LAT(l), dbl = has(l, A.SHADDA) ? c : '';
  let s = dbl + c + (v ? MARKS[v][3] : '');
  if (q && q.long && !q.dropped && q.w === l.w && v) s = dbl + c + soundOf(q, L);
  return s;
}
const lastSpoken = (l, segL) => !segL.some(x => x.k > l.k && !x.mute && !x.stop);

function whyCase(t, seg, segs, prevSegs) {
  const i = segs.indexOf(seg), before = segs.slice(0, i).reverse().find(s => s.t.part !== 'DET');
  const pl = prevSegs && prevSegs[prevSegs.length - 1];
  if (t.case === 'GEN') {
    if (before && before.t.part === 'P') return `Il est au cas indirect parce que la préposition ${before.ar} le précède.`;
    if (pl && pl.t.part === 'P') return `Il est au cas indirect parce qu’il suit la préposition ${pl.ar}.`;
    if (t.f.has('ADJ')) return 'Il s’accorde avec le nom qu’il qualifie, qui est au cas indirect.';
    if (before && before.t.part === 'CONJ') return 'Il est coordonné à un mot qui est lui-même au cas indirect.';
    return 'Le cas indirect vient d’une préposition placée avant, ou marque le complément du nom (« de… »).';
  }
  if (t.case === 'ACC') {
    if (pl && pl.t.part === 'ACC') return `Il est au cas direct parce qu’il suit ${pl.ar}.`;
    if (t.f.has('ADJ')) return 'Il s’accorde avec le nom qu’il qualifie, ou sert d’attribut.';
    return 'Le cas direct marque le complément du verbe, une circonstance (temps, manière, état), ou le nom qui suit إِنَّ et ses semblables.';
  }
  return 'Le cas sujet marque celui qui fait l’action, ou le thème et l’attribut d’une phrase sans verbe.';
}
const CASE = { NOM: 'sujet (marfûʿ)', ACC: 'direct (manṣûb)', GEN: 'indirect (majrûr)' };

// Rôle grammatical d'une voyelle ou d'un soukoun
function markRole(l, mark, ctx) {
  const { L, segs, prevSegs, word } = ctx, seg = segOf(word, segs, l.i), t = seg.t;
  const segL = L.filter(x => x.w === l.w && !x.stop && segOf(word, segs, x.i) === seg), final = lastSpoken(l, segL);
  const next = L.find(x => x.k > l.k && x.w !== l.w);
  const liaison = next && next.b === A.WASLA && !L.some(x => x.w === l.w && x.k > l.k && !x.mute && !x.stop);
  const tan = TANWIN.includes(mark), v = mark;
  if (mark === A.SHADDA) {
    if (l.from) return 'Cette shadda vient de la liaison : la lettre précédente s’est fondue dans celle-ci. Elle n’appartient pas au sens du mot.';
    const p = L[l.k - 1];
    if (p && p.w === l.w && p.r.includes('lam_shamsiyyah')) return 'Cette shadda vient de l’article : le lâm de « al- » s’est fondu dans cette lettre solaire.';
    if (['2', '5'].includes(t.VF)) return `Le doublement fait partie de la forme ${FORMS[t.VF][0]} (${FORMS[t.VF][1]}), qui exprime souvent l’intensité ou le fait de faire faire.`;
    return 'Le doublement fait partie de la structure du mot : deux lettres identiques sont réunies.';
  }
  if (mark === A.MADDA || mark === A.HAMZA_UP) return 'Ce signe guide la prononciation. Il ne change pas la fonction du mot.';
  if (mark === '۟' || mark === '۠') return plain(seg.ar).endsWith('وا') || l.b === 'ا' && L[l.k - 1] && L[l.k - 1].b === 'و' ? 'Cet alif s’écrit après le wâw du pluriel des verbes (« ils, vous »). Il aide à le reconnaître à l’écrit.' : 'Particularité d’écriture du Coran, sans rôle grammatical.';
  if (!VOWELS.includes(mark) && mark !== A.SUKUN) return 'Signe de lecture, sans rôle grammatical.';
  if (l.inl) return '';
  if (seg.kind === 'pron') {
    if (liaison && l.b === 'م') return 'Le mîm de ce pronom porte d’habitude un soukoun. Il prend une voyelle ici pour faire la liaison avec le mot suivant.';
    if (l.b === 'ه' && v === A.KASRA) return 'Le « h » du pronom prend une kasra au lieu d’une damma parce qu’il suit un « i » ou un yâʾ.';
    return `Voyelle propre au pronom : ${seg.d[0] || seg.name}. Elle aide à distinguer les personnes (-ta « tu », -tou « je », -ti « tu » féminin).`;
  }
  if (seg.kind === 'part') return `Voyelle fixe : ce mot est une particule (${seg.name.toLowerCase()}), sa terminaison ne change jamais.` + (liaison && (v === A.KASRA || v === A.FATHA) && t.stem ? ' En liaison avec une hamzat al-waṣl, un soukoun final peut devenir une voyelle.' : '');
  if (seg.kind === 'verb') {
    if (!final) return `Voyelle intérieure : elle fait partie du schème du verbe${t.VF ? ` (forme ${(FORMS[t.VF] || [t.VF])[0]})` : ''}${t.f.has('PASS') ? '. Au passif, la première voyelle est une damma' : ''}. Elle ne change pas avec la fonction dans la phrase.`;
    if (t.f.has('IMPF')) {
      const hasSubj = segs.some(s => s.kind === 'pron' && s.name === 'Pronom sujet du verbe');
      if (hasSubj) return 'Cette voyelle prépare la terminaison du verbe (pronom sujet). Le mode se lit alors sur la présence ou l’absence du noun final.';
      if (v === A.DAMMA) return 'Damma finale : marque du mode indicatif (marfûʿ). Le verbe énonce un fait, aucune particule ne le modifie.';
      if (v === A.FATHA && t.MOOD === 'SUBJ') return 'Fatha finale : marque du subjonctif (manṣûb), demandé par une particule comme أَنْ, لَنْ, لِ ou حَتَّىٰ.';
      if (v === A.SUKUN && t.MOOD === 'JUS') return 'Soukoun final : marque de l’apocopé (majzûm), après لَمْ, une défense (لَا) ou une condition (إِنْ).';
      if (t.MOOD === 'JUS') return liaison ? 'Le verbe est à l’apocopé : son soukoun final est devenu une voyelle pour faire la liaison avec le mot suivant.' : 'Le verbe est à l’apocopé (majzûm) : la lettre faible finale est tombée, ou deux lettres identiques se sont réunies, et cette voyelle reste.';
      return 'Cette terminaison dépend du mode du verbe : ' + ({ IND: 'indicatif', SUBJ: 'subjonctif', JUS: 'apocopé' }[t.MOOD] || '') + '.';
    }
    if (t.f.has('IMPV')) return liaison && v !== A.SUKUN ? 'L’impératif finit normalement par un soukoun. Cette voyelle sert à la liaison avec le mot suivant.' : v === A.SUKUN ? 'Soukoun final : terminaison normale de l’impératif.' : 'À l’impératif, la lettre faible finale est tombée, ou un pronom suit : cette voyelle reste.';
    if (v === A.FATHA) return 'Fatha finale : terminaison fixe de l’accompli à la 3e personne (« il a… »).';
    if (v === A.SUKUN) return t.person === '3FS' ? 'Soukoun du tâʾ : marque de l’accompli pour « elle ».' : 'Soukoun placé devant le pronom sujet : règle de l’accompli aux 1re et 2e personnes.';
    if (v === A.DAMMA) return 'Damma placée devant le wâw du pluriel (« ils ont… »).';
    return 'Voyelle de liaison : le tâʾ de « elle » porte normalement un soukoun.';
  }
  // Noms
  if (!final) return (t.ROOT ? 'Voyelle intérieure : elle fait partie du schème qui, appliqué à la racine, donne le sens du mot.' : 'Voyelle intérieure, propre au mot.') + (t.case ? ' La fonction dans la phrase se lit sur la fin du mot.' : '');
  if (t.case && !['MP', 'MD', 'FD'].includes(t.gender)) {
    const why = whyCase(t, seg, segs, prevSegs), nun = tan ? ' Le tanwin montre en plus que le nom est indéfini (« un, une »), ou que c’est un nom propre variable.' : '';
    const ok = { NOM: [A.DAMMA, A.DAMMATAN], ACC: [A.FATHA, A.FATHATAN], GEN: [A.KASRA, A.KASRATAN] }[t.case];
    const nm = MARKS[mark][0][0].toUpperCase() + MARKS[mark][0].slice(1);
    if (ok.includes(v)) return `${nm} finale : marque du cas ${CASE[t.case]}. ${why}${nun}`;
    const nextSeg = segs[segs.indexOf(seg) + 1];
    if (nextSeg && nextSeg.kind === 'pron' && plain(nextSeg.ar).match(/^[يى]$/)) return 'Le pronom « mon » (yâʾ) impose une kasra avant lui : le cas ne s’entend plus.';
    if (t.case === 'GEN' && v === A.FATHA) return `Fatha finale, alors que le nom est au cas indirect : ce nom est diptote (il n’accepte ni kasra ni tanwin). ${why}`;
    if (t.case === 'ACC' && (v === A.KASRA || v === A.KASRATAN)) return `Kasra finale, alors que le nom est au cas direct : c’est la règle des féminins pluriels en -ât. ${why}${nun}`;
    if (v === A.FATHATAN) return `Ce tanwin est sur la lettre qui précède un alif maqṣûra : la terminaison reste la même aux trois cas. Ici, le nom est au cas ${CASE[t.case]}.`;
    if (v === A.KASRATAN) return `La racine finit par une lettre faible qui est tombée ; ce tanwin la remplace. Ici, le nom est au cas ${CASE[t.case]}.`;
    return `Terminaison fixe : le mot est ici en position de cas ${CASE[t.case]}, sans que cela s’entende.`;
  }
  if (['MP', 'MD', 'FD'].includes(t.gender) && t.case) return v === A.FATHA && l.b === 'ن' ? 'Le noun du pluriel masculin porte toujours une fatha. Le cas se lit sur la lettre longue qui le précède (wâw pour le cas sujet, yâʾ pour les autres).' : v === A.KASRA && l.b === 'ن' ? 'Le noun du duel porte toujours une kasra. Le cas se lit sur la lettre qui le précède.' : `Nom au cas ${CASE[t.case]}. ${whyCase(t, seg, segs, prevSegs)}`;
  return 'Terminaison fixe : ce mot est invariable, sa fin ne change pas avec sa fonction.';
}

// Rôle grammatical d'une lettre
function letterRole(l, ctx) {
  const { L, segs, word } = ctx, seg = segOf(word, segs, l.i), t = seg.t, d = seg.d.length ? ` (${seg.d.join(', ')})` : '';
  if (l.inl) return 'Lettre isolée au début de la sourate : elle se lit par son nom.';
  if (seg.kind === 'part') return `Appartient à ${seg.ar} : ${seg.name.toLowerCase()}${d}.`;
  if (seg.kind === 'pron') return `Appartient au pronom ${seg.ar} : ${seg.name.toLowerCase()}${d}.`;
  const segL = L.filter(x => x.w === l.w && !x.stop && segOf(word, segs, x.i) === seg);
  if (seg.kind === 'verb') {
    if (t.f.has('IMPF') && segL[0] === l && 'أينت'.includes(l.b)) return `Préfixe de l’inaccompli : il indique la personne (${(PERSON[t.person] || [''])[0]}).`;
    if (l.b === 'ت' && t.f.has('PERF') && t.person === '3FS' && segL[segL.length - 1] === l) return 'Tâʾ du féminin : il indique que le sujet est « elle ».';
  }
  if (seg.kind === 'noun') {
    if (l.b === 'ة') return 'Tâʾ marbûṭa : marque du féminin (ou d’un nom d’unité, d’un nom abstrait).';
    if (t.gender === 'MP' && 'ويى'.includes(l.b) && l.long && !segL.some(x => x.k > l.k && x.b !== 'ن' && !x.mute)) return `Marque du pluriel masculin et du cas : ${l.b === 'و' ? 'wâw pour le cas sujet' : 'yâʾ pour le cas direct ou indirect'}.`;
    if (/D$/.test(t.gender || '') && segL.indexOf(l) >= segL.length - 2 && 'اٰيى'.includes(l.b)) return 'Marque du duel (« deux ») et du cas : alif pour le cas sujet, yâʾ pour les autres.';
    if ((t.f.has('ACT_PCPL') || t.f.has('PASS_PCPL')) && segL[0] === l && l.b === 'م' && !(t.ROOT || '').startsWith('م')) return `Mîm de formation : il sert à construire le ${seg.name.toLowerCase()}.`;
  }
  if (t.ROOT) {
    const norm = c => HAMZA.includes(c) ? 'ء' : c === 'ى' ? 'ي' : c, r = [...t.ROOT].map(norm), b = norm(l.b);
    if (r.includes(b)) return `Fait partie de la racine ${[...t.ROOT].join(' ')}, qui porte l’idée de base du mot.`;
    return `Lettre ajoutée à la racine ${[...t.ROOT].join(' ')} pour former ce mot${'اويٰى'.includes(l.b) ? ', ou lettre faible de la racine qui a changé de forme' : ''}.`;
  }
  return `Fait partie du mot : ${seg.name.toLowerCase()}${d}.`;
}
