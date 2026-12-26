// Fin d'un mot : ce qui est écrit, ce qu'on entend si l'on continue, ce qu'on entend si l'on s'arrête.
const LONGV = l => l.b === 'و' || l.b === A.SMALL_WAW ? 'oû' : l.b === A.SMALL_YEH || l.b === 'ي' ? 'î' : '';
// Syllabes d'un mot. at : lettre finale, how : comment la dire (n : ce que devient le « n » final)
function syllables(ls, L, at, how) {
  const o = [], put = c => o.length ? o[o.length - 1] += c : o.push(c);
  for (const l of ls) {
    if (l.stop || l.mute || l.long || l.dropped || l.b === A.WASLA) continue;
    const c = LAT(l), fin = l === at ? how : null, dbl = has(l, A.SHADDA) && o.length;
    if (fin === 'h') { put('h'); break; }
    if (fin === 'glide') { o[o.length - 1] = o[o.length - 1].replace(/ou$/, 'oû').replace(/i$/, 'î'); break; }
    if (dbl) put(c);
    if (fin === 'drop') { put(c); break; }
    let v = vowel(l), j = l.k + 1; while (L[j] && L[j].w === l.w && L[j].mute && L[j].seat) j++;
    const q = L[j], lg = q && q.w === l.w && (q.long || (q.dropped && fin === 'long'));
    if (fin && fin.n !== undefined) { if (v) o.push(c + MARKS[v][3].replace(/n$/, '') + fin.n); else put(fin.n); break; }
    if (!v) { put(c); continue; }
    if (fin === 'â') { o.push(c + 'â'); break; }
    o.push(c + (lg ? LONGV(q) || (v === A.KASRA ? 'î' : v === A.DAMMA ? 'oû' : 'â') : MARKS[v][3]));
    if (fin === 'long') break;
  }
  if (!o.length) return '';
  o[0] = o[0].replace(/^ʾ(?=.)/, '');
  return (ls.some(l => l.b === A.WASLA && l === ls.find(x => !x.stop)) ? '…' : '') + o.join('-');
}
function ending(all, L, w, words) {
  const ls = all.filter(l => l.w === w), live = ls.filter(l => !l.stop); if (!live.length || live[0].inl) return null;
  const said = live.filter(l => !l.mute); let e = said[said.length - 1]; if (!e) return null;
  const written = syllables(ls, L), last = w === words.length - 1, zero = live.find(l => has(l, A.ZERO_RECT) && l === live[live.length - 1]);
  let stop, why;
  const drop = said.find(l => l.dropped && l === e), tail = said[said.length - 2];
  if (drop) { e = tail; stop = syllables(ls, L, e, 'long'); why = 'La voyelle longue, coupée en liaison, revient entière : 2 temps.'; }
  else if (e.long) {
    if ('ۥۦ'.includes(e.b) && tail && tail.b === 'ه') { e = tail; stop = syllables(ls, L, e, 'drop'); why = 'La petite lettre qui allonge le pronom ne se lit pas, et la voyelle du « h » tombe.'; }
    else { stop = written; why = 'Rien ne change : le mot finit par une voyelle longue, on la garde.' + (/madd_munfasil/.test(e.r) ? ' Sa durée revient à 2 temps, puisque la hamza du mot suivant n’est plus là.' : ''); }
  } else {
    const v = vowel(e), p = L[e.k - 1], pv = p && p.w === e.w ? vowel(p) : '';
    if (zero) { stop = syllables(ls, L, e, 'â'); why = 'L’alif final, muet en liaison, se lit « â » à l’arrêt.'; }
    else if (e.b === 'ة') { stop = syllables(ls, L, e, 'h'); why = `Le tâʾ marbûṭa (ة) se lit « h » à l’arrêt, jamais « t »${TANWIN.includes(v) ? ', et son tanwin tombe avec lui' : ', et sa voyelle tombe avec lui'}.`; }
    else if (v === A.FATHATAN) { stop = syllables(ls, L, e, 'â'); why = 'Le tanwin « an » se transforme en « â » long, 2 temps. Le « n » ne s’entend plus.'; }
    else if (!v) { stop = written; why = has(e, A.SUKUN) || !v ? 'Rien ne change : la dernière lettre n’a pas de voyelle.' : ''; }
    else if ((e.b === 'و' && pv === A.DAMMA || 'يى'.includes(e.b) && pv === A.KASRA) && !has(e, A.SHADDA)) { stop = syllables(ls, L, e, 'glide'); why = 'La voyelle finale tombe. La lettre qui reste allonge alors la voyelle d’avant, 2 temps.'; }
    else {
      stop = syllables(ls, L, e, 'drop'); why = TANWIN.includes(v) ? `Le tanwin « ${MARKS[v][3]} » tombe entièrement : ni voyelle, ni « n ».` : `La voyelle finale « ${MARKS[v][3]} » tombe.`;
      if (has(e, A.SHADDA)) why += ' On appuie sur la dernière lettre, qui est doublée.';
      else if (tail && (tail.long || tail.leen)) why += isHamza(e) ? '' : ' La voyelle longue juste avant peut alors durer 2, 4 ou 6 temps.';
    }
    if (QALQ.includes(e.b) && v !== A.FATHATAN) why += ' Cette lettre rebondit légèrement (qalqala).';
  }
  // Liaison avec le mot suivant
  let go = null, gwhy = ''; const nx = last ? null : words[w + 1].replace(/[ۖ-ۛ۞۩]/g, ''), r = e.r, q = L.slice(e.k + 1).find(l => l.w > w && !l.mute);
  if (!last) {
    const nm = q && LETTERS[q.b] ? LETTERS[q.b][0] : 'lettre', how = n => syllables(ls, L, e, { n });
    if (drop) { go = written; gwhy = 'Le mot suivant commence par un alif de liaison : la voyelle longue se raccourcit.'; }
    else if (r.includes('idghaam_no_ghunnah')) { go = how(LAT(q)); gwhy = `Le « n » se transforme en « ${LAT(q)} », à cause du ${nm} qui suit. Cette règle s’appelle l’idghâm sans ghunna.`; }
    else if (r.includes('idghaam_ghunnah')) { go = how(LAT(q)); gwhy = LAT(q) === 'n' ? 'Les deux « n » se disent en un seul, appuyé et dans le nez. Cette règle s’appelle l’idghâm avec ghunna.' : `Le « n » se transforme en « ${LAT(q)} », dit dans le nez, à cause du ${nm} qui suit. Cette règle s’appelle l’idghâm avec ghunna.`; }
    else if (r.includes('iqlab')) { go = how('m'); gwhy = 'Le « n » se transforme en « m », dit dans le nez, à cause du bâʾ qui suit. Cette règle s’appelle l’iqlâb.'; }
    else if (r.includes('tanwin_wasl')) { go = how('') + '-ni'; gwhy = 'Le mot suivant commence par un alif de liaison. Le « n » du tanwin prend alors une voyelle, le plus souvent « i », pour relier les deux mots.'; }
    else if (r.includes('ikhfa')) { go = written; gwhy = `Le « n » est caché : la langue ne touche pas le palais et le son passe par le nez, avant le ${nm} (ikhfâʾ).`; }
    else if (r.includes('izhar')) { go = written; gwhy = `Le « n » s’entend clairement, parce que le ${nm} vient de la gorge (iẓhâr).`; }
    else { go = written; gwhy = 'On le lit comme il est écrit.'; }
  }
  // Quand le « n » change, on montre aussi le début du mot suivant : « houmazatil-lou… »
  let join = '';
  if (go && go !== written) {
    const s = syllables(all.filter(l => l.w === w + 1), L), a = s.replace('…', '').split('-')[0], more = s.includes('-') ? '…' : '';
    if (a && !s.startsWith('…')) { join = go.replace(/-/g, '') + '-' + a + more; if (/idghaam/.test(r)) gwhy = `« ${written.split('-').pop()} » + « ${a} » se disent « ${go.split('-').pop()}-${a} ». ` + gwhy; }
  }
  return { e, written, stop, why, go, gwhy, nx, last, join };
}
