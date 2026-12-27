// Découpe un mot affiché en lettres et en signes. Aucune règle n'est déduite ici.
const A = {
  FATHA: 'َ', DAMMA: 'ُ', KASRA: 'ِ', SUKUN: 'ْ', SHADDA: 'ّ', FATHATAN: 'ً', DAMMATAN: 'ٌ', KASRATAN: 'ٍ',
  MADDA: 'ٓ', DAGGER: 'ٰ', HAMZA_UP: 'ٔ', TATWEEL: 'ـ', WASLA: 'ٱ', ZERO: '۟', ZERO_RECT: '۠',
  SMALL_WAW: 'ۥ', SMALL_YEH: 'ۦ', MEEM_UP: 'ۢ', MEEM_LOW: 'ۭ',
};
const WAQF = /[ۖ-ۛ۞۩]/;
const isMn = c => /\p{Mn}/u.test(c);
const VOWELS = [A.FATHA, A.DAMMA, A.KASRA, A.FATHATAN, A.DAMMATAN, A.KASRATAN];
const TANWIN = [A.FATHATAN, A.DAMMATAN, A.KASRATAN];
const HAMZA = 'ءأإؤئٔ';

// Une lettre : {b: base, m: signes, i: début, j: fin, w: rang du mot, r: règles}
function lettersOf(word, w = 0) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    const c = word[i], last = out[out.length - 1];
    if (c === ' ' || c === '\u00a0') continue;
    if (WAQF.test(c)) { out.push({ b: c, m: '', i, j: i + 1, w, stop: true, r: [] }); continue; }
    if (c === A.DAGGER && last && last.b === A.TATWEEL && !last.m) { last.b = A.DAGGER; last.j = i + 1; continue; }
    if (c === A.HAMZA_UP && last && last.b === A.TATWEEL && !last.m) { last.b = A.HAMZA_UP; last.j = i + 1; continue; }
    if (c !== A.DAGGER && isMn(c) && last && !last.stop) { last.m += c; last.j = i + 1; continue; }
    out.push({ b: c, m: '', i, j: i + 1, w, r: [] });
  }
  return out;
}
const has = (l, c) => !!l && l.m.includes(c);
const vowel = l => l ? [...l.m].find(c => VOWELS.includes(c)) || '' : '';
const isHamza = l => !!l && (HAMZA.includes(l.b) || has(l, A.HAMZA_UP));
const isTanwin = l => TANWIN.includes(vowel(l));
const bare = l => !!l && !vowel(l) && !has(l, A.SUKUN) && !has(l, A.SHADDA);
const quiet = l => !!l && !vowel(l) && !has(l, A.SHADDA);
