// Moteur : découpe les mots en lettres et signes, trouve les règles de tajwid (Hafs 'an 'Asim).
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

const IKHFA = 'تثجدذزسشصضطظفقك', IDG_GH = 'يمون', IDG = 'لر', THROAT = 'ءهعحغخأإؤئٔ', QALQ = 'قطبجد', HEAVY = 'خصضغطقظ';
const MUTJ = ['دت', 'تد', 'تط', 'طت', 'ثذ', 'ذظ', 'بم'], MUTQ = ['لر', 'قك'];

// words : mots d'un verset ; inl : rangs des mots faits de lettres isolées (الم …)
function analyse(words, inl = new Set()) {
  const all = words.flatMap((w, k) => lettersOf(w, k));
  const L = all.filter(l => !l.stop), n = L.length;
  L.forEach((l, k) => { l.k = k; l.inl = inl.has(l.w); });
  const add = (l, r) => { if (l && !l.r.includes(r)) l.r.push(r); };
  const same = (a, b) => a && b && a.w === b.w;
  const lastOf = k => k === n - 1 || L[k + 1].w !== L[k].w;

  // 1. Lettres qui ne se prononcent pas
  for (let k = 0; k < n; k++) {
    const l = L[k], p = L[k - 1], q = L[k + 1];
    if (l.inl) continue;
    if (l.b === A.WASLA) { add(l, 'hamzat_wasl'); if (k) l.mute = true; continue; }
    if (has(l, A.ZERO)) { add(l, 'silent'); l.mute = true; continue; }
    if (has(l, A.ZERO_RECT)) { add(l, 'alif_waqf'); l.mute = true; continue; }
    if (l.b === 'ل' && bare(l) && q && same(l, q) && has(q, A.SHADDA)) { add(l, 'lam_shamsiyyah'); l.mute = true; continue; }
    if ('ويى'.includes(l.b) && bare(l) && !has(l, A.MADDA) && q && q.b === A.DAGGER && same(l, q)) { add(l, 'silent'); l.mute = true; l.seat = true; continue; }
    if ('اى'.includes(l.b) && bare(l) && !has(l, A.MADDA) && same(p, l) && isTanwin(p)) { add(l, k === n - 1 ? 'madd_iwad' : 'alif_tanwin'); l.mute = true; continue; }
  }
  const next = k => { let j = k + 1; while (j < n && L[j].mute) j++; return L[j]; };
  const prev = k => { let j = k - 1; while (j >= 0 && L[j].mute) j--; return L[j]; };

  for (let k = 0; k < n; k++) {
    const l = L[k];
    if (l.inl) { // lettres isolées : chacune se lit par son nom
      if (has(l, A.MADDA)) add(l, 'madd_6'); else if ('حيطهر'.includes(l.b)) add(l, 'madd_2');
      continue;
    }
    if (l.mute) continue;
    const q = next(k), p = prev(k), v = vowel(l), end = !q;

    // 2. Noun sans voyelle et tanwin
    const tan = isTanwin(l), noon = l.b === 'ن' && quiet(l);
    if ((tan || noon) && q) {
      const crossWord = q.w !== l.w, b = q.b;
      l.tan = tan;
      if (L[k + 1] && tan && L.slice(k + 1, q.k).some(x => x.b === A.WASLA)) add(l, 'tanwin_wasl');
      else if (THROAT.includes(b) || has(q, A.HAMZA_UP)) add(l, 'izhar');
      else if (b === 'ب') add(l, 'iqlab');
      else if (noon && has(l, A.SUKUN) && (IDG_GH + IDG).includes(b)) add(l, 'izhar_mutlaq');
      else if (IDG_GH.includes(b) && crossWord) { add(l, 'idghaam_ghunnah'); q.from = 'idghaam_ghunnah'; }
      else if (IDG.includes(b) && crossWord) { add(l, 'idghaam_no_ghunnah'); q.from = 'idghaam_no_ghunnah'; }
      else if (IKHFA.includes(b)) add(l, 'ikhfa');
    }
    if (has(l, 'ۜ')) add(l, l.b === 'ص' ? 'sad_sin' : 'sakt');
    if (has(l, '\u06E8')) add(l, 'ikhfa'); // نُۨجِى (21:88)
    // 3. Mim sans voyelle
    if (l.b === 'م' && quiet(l) && q) {
      if (q.b === 'ب') add(l, 'ikhfa_shafawi');
      else if (q.b === 'م') { add(l, 'idghaam_shafawi'); q.from = 'idghaam_shafawi'; }
      else add(l, 'izhar_shafawi');
    }
    // 4. Ghunna du noun et du mim redoublés
    if ('نم'.includes(l.b) && has(l, A.SHADDA)) add(l, 'ghunnah');
    // 5. Assimilation d'une autre consonne dans la suivante
    if (bare(l) && q && has(q, A.SHADDA) && !'نماٱوىيٰۥۦ'.includes(l.b) && !isHamza(l)) {
      const pair = l.b + q.b;
      if (l.b === q.b) add(l, 'idghaam_mutamathilayn');
      else if (MUTQ.includes(pair)) add(l, 'idghaam_mutaqaribayn');
      else if (MUTJ.includes(pair)) add(l, 'idghaam_mutajanisayn');
      q.from = l.r[l.r.length - 1];
    }
    // 6. Qalqala
    if (QALQ.includes(l.b)) {
      if (has(l, A.SUKUN)) add(l, 'qalqalah');
      else if (end && v !== A.FATHATAN) add(l, 'qalqalah_waqf');
    }
    // 7. Prolongations
    const pv = vowel(p), long =
      l.b === A.DAGGER || l.b === A.SMALL_WAW || l.b === A.SMALL_YEH ? l.b :
      quiet(l) && !has(l, A.SUKUN) && (
        ('اى'.includes(l.b) && pv === A.FATHA) || (l.b === 'و' && pv === A.DAMMA) || ('يى'.includes(l.b) && pv === A.KASRA)) ? l.b : '';
    if (long && !(L[k + 1] && L[k + 1].b === A.WASLA && L[k + 1].w !== l.w && !has(l, A.MADDA))) {
      l.long = true;
      if (has(l, A.MADDA)) {
        const vocative = l.b === A.DAGGER && p && 'يه'.includes(p.b) && isHamza(q) && /^[وفأ]?َ?[يه]َـ?ٰٓ/.test(words[l.w]);
        if (!q) add(l, 'madd_2');
        else if (isHamza(q) || has(q, A.HAMZA_UP)) add(l, q.w !== l.w || vocative ? 'madd_munfasil' : 'madd_muttasil');
        else add(l, 'madd_6');
      } else {
        const afterEnd = q && !next(q.k) && vowel(q) !== A.FATHATAN;
        add(l, afterEnd && !'ۥۦ'.includes(l.b) ? 'madd_246' : 'madd_2');
        if ('ۥۦ'.includes(l.b)) add(l, 'silah');
      }
    } else if (long) { add(l, 'madd_coupe'); l.dropped = true; }
    // Lîn : wâw ou yâ' avec soukoun après une fatha
    if ('وي'.includes(l.b) && has(l, A.SUKUN) && pv === A.FATHA) { l.leen = true; add(l, q && !next(q.k) && vowel(q) !== A.FATHATAN ? 'madd_leen' : 'leen'); }
    // 8. Lettres emphatiques
    if (HEAVY.includes(l.b)) add(l, 'tafkhim');
    if (l.b === 'ر') add(l, raHeavy(L, k) ? 'ra_heavy' : 'ra_light');
    if (l.b === 'ل' && has(l, A.SHADDA) && isAllah(words[l.w])) {
      let j = k - 1; while (j >= 0 && (L[j].mute || (L[j].b === 'ل' && !vowel(L[j])) || L[j].dropped)) j--;
      const w = j < 0 ? A.FATHA : (vowel(L[j]) || (L[j].long ? ('يىۦ'.includes(L[j].b) && vowel(L[j - 1]) !== A.FATHA ? A.KASRA : A.FATHA) : A.FATHA));
      add(l, w === A.KASRA || TANWIN.includes(w) ? 'lam_light' : 'lam_heavy');
    }
  }
  return all;
}
const isAllah = w => /(ٱلله|ءالله|^[وف]?لله)م?$/.test(w.replace(/[^\u0621-\u064A\u0671]/g, '')); // comparé sans les signes, dont l'ordre varie

function raHeavy(L, k) {
  const l = L[k], v = vowel(l);
  if (v === A.KASRA || v === A.KASRATAN) return false;
  if (v) return true;
  // sans voyelle : on regarde la voyelle qui précède
  const p = L[k - 1]; if (!p) return true;
  if (p.b === A.WASLA) return true;
  if (vowel(p) === A.KASRA && p.w === l.w) {
    const q = L[k + 1];
    if (L[k - 2] && p.mute) return true;
    return !!(q && q.w === l.w && HEAVY.includes(q.b) && vowel(q) !== A.KASRA);
  }
  if ('يى'.includes(p.b) && !vowel(p)) return false;
  return true;
}
if (typeof module !== 'undefined') module.exports = { analyse, lettersOf, A, vowel, has, isTanwin, isHamza };
