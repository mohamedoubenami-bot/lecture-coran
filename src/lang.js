// Textes français : lettres, signes, règles de tajwid, grammaire.
const LETTERS = {
  'ء': ['hamza', 'ʾ', 'fond de la gorge', 'Coup de glotte, comme l’attaque brève de « a » dans « ah ! ».'],
  'ا': ['alif', 'â', 'cavité de la bouche et de la gorge', 'Ne porte pas de son propre : il allonge la fatha qui le précède.'],
  'ٱ': ['hamzat al-waṣl', '(liaison)', 'fond de la gorge, seulement si l’on commence par ce mot', 'Se prononce uniquement en début de lecture. En liaison, on passe directement à la lettre suivante.'],
  'ب': ['bâʾ', 'b', 'les deux lèvres fermées', 'Comme le « b » français.'],
  'ت': ['tâʾ', 't', 'pointe de la langue contre la base des incisives du haut', 'Comme le « t » français, avec un léger souffle.'],
  'ة': ['tâʾ marbûṭa', 't / h', 'comme le tâʾ en liaison, comme le hâʾ à l’arrêt', 'Marque le plus souvent le féminin. Se lit « t » en liaison et « h » si l’on s’arrête.'],
  'ث': ['thâʾ', 'th', 'pointe de la langue entre les dents', 'Comme le « th » anglais de « think ».'],
  'ج': ['jîm', 'j', 'milieu de la langue contre le palais', 'Comme « dj » dans « djebel ».'],
  'ح': ['ḥâʾ', 'ḥ', 'milieu de la gorge', 'Un « h » fort et soufflé, sans vibration, comme pour embuer une vitre.'],
  'خ': ['khâʾ', 'kh', 'haut de la gorge', 'Comme la « jota » espagnole. Lettre emphatique.'],
  'د': ['dâl', 'd', 'pointe de la langue contre la base des incisives du haut', 'Comme le « d » français.'],
  'ذ': ['dhâl', 'dh', 'pointe de la langue entre les dents', 'Comme le « th » anglais de « this ».'],
  'ر': ['râʾ', 'r', 'pointe de la langue, près des gencives', 'Un « r » roulé d’un seul battement.'],
  'ز': ['zây', 'z', 'pointe de la langue près des incisives', 'Comme le « z » français.'],
  'س': ['sîn', 's', 'pointe de la langue près des incisives', 'Comme le « s » de « sel ».'],
  'ش': ['shîn', 'ch', 'milieu de la langue vers le palais', 'Comme « ch » dans « chat ».'],
  'ص': ['ṣâd', 'ṣ', 'pointe de la langue près des incisives, fond de la langue relevé', 'Un « s » emphatique, épais.'],
  'ض': ['ḍâd', 'ḍ', 'bord de la langue contre les molaires du haut', 'Un « d » emphatique produit par le côté de la langue.'],
  'ط': ['ṭâʾ', 'ṭ', 'pointe de la langue contre la base des incisives, fond relevé', 'Un « t » emphatique, sans souffle.'],
  'ظ': ['ẓâʾ', 'ẓ', 'pointe de la langue entre les dents, fond relevé', 'Le « th » de « this », en version emphatique.'],
  'ع': ['ʿayn', 'ʿ', 'milieu de la gorge', 'Son serré et vibrant de la gorge, sans équivalent en français.'],
  'غ': ['ghayn', 'gh', 'haut de la gorge', 'Proche du « r » français grasseyé. Lettre emphatique.'],
  'ف': ['fâʾ', 'f', 'lèvre du bas contre les incisives du haut', 'Comme le « f » français.'],
  'ق': ['qâf', 'q', 'fond de la langue contre la luette', 'Un « k » très en arrière, emphatique.'],
  'ك': ['kâf', 'k', 'fond de la langue, un peu en avant du qâf', 'Comme le « k » français, avec un léger souffle.'],
  'ل': ['lâm', 'l', 'bord avant de la langue contre les gencives', 'Comme le « l » français.'],
  'م': ['mîm', 'm', 'les deux lèvres, avec résonance dans le nez', 'Comme le « m » français.'],
  'ن': ['noûn', 'n', 'pointe de la langue contre les gencives, résonance dans le nez', 'Comme le « n » français.'],
  'ه': ['hâʾ', 'h', 'fond de la gorge', 'Un « h » léger et soufflé, comme dans l’anglais « house ».'],
  'و': ['wâw', 'w', 'les deux lèvres arrondies', 'Comme « ou » dans « oui ».'],
  'ي': ['yâʾ', 'y', 'milieu de la langue vers le palais', 'Comme « y » dans « yaourt ».'],
  'ى': ['yâʾ sans points', 'y / â', 'milieu de la langue, ou cavité de la bouche', 'Dans cette graphie, le yâʾ final s’écrit sans points. Après une kasra il allonge le « i » ; après une fatha c’est un alif maqṣûra, lu « â ».'],
  'ٰ': ['petit alif (alif khanjariyya)', 'â', 'cavité de la bouche et de la gorge', 'Alif écrit en petit : il allonge la fatha exactement comme un alif normal.'],
  'ۥ': ['petit wâw', 'oû', 'les deux lèvres arrondies', 'Allonge le « ou » du pronom -hou en liaison. À l’arrêt, on ne le lit pas.'],
  'ۦ': ['petit yâʾ', 'î', 'milieu de la langue vers le palais', 'Allonge le « i » du pronom -hi en liaison. À l’arrêt, on ne le lit pas.'],
};
LETTERS['أ'] = ['hamza sur alif', ...LETTERS['ء'].slice(1)]; LETTERS['إ'] = ['hamza sous alif', ...LETTERS['ء'].slice(1)];
LETTERS['ؤ'] = ['hamza sur wâw', ...LETTERS['ء'].slice(1)]; LETTERS['ئ'] = ['hamza sur yâʾ', ...LETTERS['ء'].slice(1)]; LETTERS['ٔ'] = ['hamza sans support', ...LETTERS['ء'].slice(1)];

const MARKS = {
  'َ': ['fatha', 'فَتْحَة', 'Voyelle brève « a ».', 'a'], 'ُ': ['damma', 'ضَمَّة', 'Voyelle brève « ou », lèvres arrondies.', 'ou'], 'ِ': ['kasra', 'كَسْرَة', 'Voyelle brève « i ».', 'i'],
  'ْ': ['soukoun', 'سُكُون', 'Aucune voyelle : la lettre se prononce seule et ferme la syllabe.', ''],
  'ّ': ['shadda', 'شَدَّة', 'La lettre est doublée : une première fois sans voyelle, une seconde fois avec la voyelle qu’elle porte. Appuyez dessus.', ''],
  'ً': ['tanwin fatha', 'تَنْوِين فَتْح', 'Se lit « an » : une fatha suivie d’un noun qui ne s’écrit pas.', 'an'], 'ٌ': ['tanwin damma', 'تَنْوِين ضَمّ', 'Se lit « oun » : une damma suivie d’un noun qui ne s’écrit pas.', 'oun'], 'ٍ': ['tanwin kasra', 'تَنْوِين كَسْر', 'Se lit « in » : une kasra suivie d’un noun qui ne s’écrit pas.', 'in'],
  'ٓ': ['madda', 'مَدَّة', 'Signale que la prolongation dépasse les 2 temps habituels.', ''],
  'ٔ': ['hamza', 'هَمْزَة', 'Coup de glotte placé sur son support.', ''],
  '۟': ['petit cercle', 'صِفْر', 'La lettre qui le porte s’écrit mais ne se prononce jamais.', ''],
  '۠': ['petit cercle allongé', 'صِفْر مُسْتَطِيل', 'L’alif ne se lit pas en liaison ; il se lit « â » si l’on s’arrête sur le mot.', ''],
  'ۢ': ['petit mîm', 'مِيم صَغِيرَة', 'Indique que le son « n » se change en « m » devant un bâʾ.', ''], 'ۭ': ['petit mîm', 'مِيم صَغِيرَة', 'Indique que le son « n » se change en « m » devant un bâʾ.', ''],
  'ۜ': ['petit sîn', 'سِين صَغِيرَة', 'Sur un ṣâd, il se lit « s ». Ailleurs, il indique une très courte pause sans reprendre son souffle.', ''], 'ۣ': ['petit sîn souscrit', 'سِين', 'Le ṣâd se lit de préférence avec son « ṣ ».', ''], 'ۨ': ['petit noun', 'نُون صَغِيرَة', 'Un noun qui se prononce sans être écrit dans la ligne.', ''],
  '۪': ['signe d’imâla', 'إِمَالَة', 'La voyelle est inclinée entre « a » et « i », presque « é ».', ''], '۫': ['signe d’ishmâm', 'إِشْمَام', 'On arrondit les lèvres sans faire entendre de « ou ».', ''], '\u0622': ['hamza et alif', 'مَدّ البَدَل', 'La vague montre ici un alif caché : la hamza est suivie d’un « â ».', ''], '\u06E4': ['trait de prosternation', '', 'Un trait au-dessus du mot qui explique la prosternation. Il ne change pas la lecture.', ''],
  '۬': ['signe de tashîl', 'تَسْهِيل', 'La seconde hamza est adoucie, entre hamza et alif.', ''],
};
const STOPS = {
  'ۖ': ['ṣalâ (صلى)', 'Arrêt permis, mais il vaut mieux continuer.'], 'ۗ': ['qalâ (قلى)', 'Continuer est permis, mais il vaut mieux s’arrêter.'], 'ۘ': ['mîm', 'Arrêt obligatoire : continuer pourrait changer le sens.'], 'ۙ': ['lâ', 'Ne pas s’arrêter ici.'], 'ۚ': ['jîm', 'Arrêt permis : s’arrêter ou continuer, au choix.'], 'ۛ': ['trois points', 'Ils vont par deux : on s’arrête sur l’un des deux endroits, pas sur les deux.'], '۞': ['rubʿ al-ḥizb', 'Repère de division du Coran (quart de ḥizb). Ne se prononce pas.'], '۩': ['sajda', 'Verset de prosternation.'],
};
// clé : [nom, groupe de couleur, explication, durée]
const RULES = {
  ghunnah: ['Ghunna', 'gh', 'Noun ou mîm portant une shadda : faites résonner le son dans le nez.', '2 temps'],
  ikhfa: ['Ikhfâʾ', 'gh', 'Noun sans voyelle ou tanwin devant l’une des 15 lettres d’ikhfâʾ : le « n » est caché, la langue ne touche pas le palais et le nez résonne.', '2 temps'],
  ikhfa_shafawi: ['Ikhfâʾ shafawi', 'gh', 'Mîm sans voyelle devant un bâʾ : lèvres à peine jointes, son dans le nez.', '2 temps'],
  iqlab: ['Iqlâb', 'gh', 'Noun sans voyelle ou tanwin devant un bâʾ : le « n » devient « m », avec résonance dans le nez.', '2 temps'],
  idghaam_ghunnah: ['Idghâm avec ghunna', 'gh', 'Noun sans voyelle ou tanwin devant ي ن م و au mot suivant : le « n » se fond dans cette lettre, avec résonance dans le nez.', '2 temps'],
  idghaam_shafawi: ['Idghâm shafawi', 'gh', 'Mîm sans voyelle devant un autre mîm : les deux se fondent en un seul mîm appuyé, avec résonance dans le nez.', '2 temps'],
  idghaam_no_ghunnah: ['Idghâm sans ghunna', 'mu', 'Noun sans voyelle ou tanwin devant ل ou ر : le « n » disparaît entièrement dans la lettre suivante, sans résonance dans le nez.', ''],
  idghaam_mutamathilayn: ['Idghâm de deux lettres identiques', 'mu', 'La même lettre se suit, la première sans voyelle : on ne lit qu’une seule lettre appuyée.', ''],
  idghaam_mutajanisayn: ['Idghâm de même point de sortie', 'mu', 'Les deux lettres sortent du même endroit : la première se fond dans la seconde.', ''],
  idghaam_mutaqaribayn: ['Idghâm de lettres proches', 'mu', 'Les deux lettres sortent d’endroits voisins : la première se fond dans la seconde.', ''],
  izhar: ['Iẓhâr', '', 'Noun sans voyelle ou tanwin devant une lettre de la gorge (ء ه ع ح غ خ) : le « n » se prononce clairement, sans l’allonger.', ''],
  izhar_mutlaq: ['Iẓhâr absolu', '', 'Le noun et la lettre suivante sont dans le même mot : le « n » reste clair.', ''],
  izhar_shafawi: ['Iẓhâr shafawi', '', 'Mîm sans voyelle devant toute lettre autre que ب et م : le « m » se prononce clairement.', ''],
  tanwin_wasl: ['Noun de liaison', '', 'Le tanwin rencontre une hamzat al-waṣl : en liaison, son « n » prend le plus souvent une kasra (« ni »).', ''],
  qalqalah: ['Qalqala', 'q', 'Une des lettres ق ط ب ج د sans voyelle : la lettre rebondit légèrement, sans ajouter de vraie voyelle.', ''],
  qalqalah_waqf: ['Qalqala à l’arrêt', 'q', 'En fin de verset on s’arrête : la voyelle finale tombe et la lettre (ق ط ب ج د) rebondit nettement.', ''],
  madd_2: ['Madd naturel', 'm1', 'Prolongation de base de la voyelle.', '2 temps'],
  madd_246: ['Madd ʿâriḍ', 'm2', 'En s’arrêtant à la fin du verset, la dernière lettre perd sa voyelle : la prolongation qui précède peut s’étendre.', '2, 4 ou 6 temps'],
  madd_leen: ['Madd lîn', 'm2', 'Wâw ou yâʾ avec soukoun après une fatha, juste avant la dernière lettre : à l’arrêt, on peut prolonger.', '2, 4 ou 6 temps'],
  madd_munfasil: ['Madd munfaṣil', 'm4', 'La lettre de prolongation finit un mot (ou un yâ / hâ d’appel) et une hamza commence le suivant.', '4 ou 5 temps'],
  madd_muttasil: ['Madd muttaṣil', 'm4', 'La lettre de prolongation est suivie d’une hamza dans le même mot : prolongation obligatoire.', '4 ou 5 temps'],
  madd_6: ['Madd lâzim', 'm6', 'La prolongation est suivie d’un soukoun permanent ou d’une shadda : durée maximale obligatoire.', '6 temps'],
  madd_iwad: ['Madd ʿiwaḍ', 'm1', 'En s’arrêtant sur ce mot, le tanwin « an » se remplace par un « â » long.', '2 temps à l’arrêt'],
  madd_coupe: ['Prolongation supprimée', 'mu', 'Une hamzat al-waṣl suit : en liaison, la voyelle longue se raccourcit. Elle redevient longue si l’on s’arrête ici.', ''],
  silah: ['Ṣila', '', 'Le « h » du pronom est entre deux lettres portant une voyelle : sa voyelle s’allonge en liaison.', ''],
  leen: ['Lettre lîn', '', 'Wâw ou yâʾ avec soukoun après une fatha : son doux, « aw » ou « ay ».', ''],
  hamzat_wasl: ['Hamzat al-waṣl', 'mu', 'Ne se prononce pas en liaison. Elle se lit seulement si l’on commence par ce mot.', ''],
  lam_shamsiyyah: ['Lâm solaire', 'mu', 'Le lâm de l’article ne se prononce pas : il se fond dans la lettre suivante, qui prend une shadda.', ''],
  silent: ['Lettre muette', 'mu', 'Cette lettre s’écrit mais ne se prononce pas.', ''],
  alif_tanwin: ['Alif support du tanwin', 'mu', 'Ne se prononce pas en liaison. Si l’on s’arrête, le tanwin « an » devient « â ».', ''],
  alif_waqf: ['Alif d’arrêt', 'mu', 'Ne se lit pas en liaison ; se lit « â » si l’on s’arrête.', ''],
  tafkhim: ['Tafkhîm', '', 'Lettre emphatique (خ ص ض غ ط ق ظ) : elle se prononce toujours épaisse, bouche pleine.', ''],
  ra_heavy: ['Râʾ emphatique', 'tf', 'Avec fatha ou damma, ou sans voyelle après elles, le râʾ est épais.', ''],
  ra_light: ['Râʾ léger', '', 'Avec une kasra, ou sans voyelle après une kasra ou un yâʾ, le râʾ est fin.', ''],
  lam_heavy: ['Lâm d’Allah emphatique', '', 'Après une fatha ou une damma, le lâm du nom d’Allah est épais.', ''],
  lam_light: ['Lâm d’Allah léger', '', 'Après une kasra, le lâm du nom d’Allah reste fin.', ''],
  sakt: ['Sakt', '', 'Très courte pause, sans reprendre son souffle, avant de continuer.', ''],
  sad_sin: ['Ṣâd lu « s »', '', 'Le petit sîn indique que ce ṣâd se lit « s » dans la lecture de Hafs.', ''],
};
// Code couleur des mushafs de tajwid imprimés (Dar al-Maʿrifa)
const GROUPS = { m6: 'Rouge foncé : prolongation obligatoire de 6 temps', m4: 'Rouge vif : prolongation de 4 ou 5 temps', m2: 'Orange : prolongation de 2, 4 ou 6 temps, au choix', m1: 'Jaune doré : prolongation normale de 2 temps', gh: 'Vert : son dans le nez, 2 temps (ghunna, ikhfâʾ, iqlâb, idghâm avec ghunna)', q: 'Bleu clair : rebond (qalqala)', tf: 'Bleu foncé : râʾ épais (tafkhîm)', mu: 'Gris : lettre écrite mais non prononcée' };
// Règles nommées sous les mots, même sans couleur propre
const NAMED = /^(ghunnah|ikhfa|iqlab|idghaam|izhar|qalq|madd_(246|leen|m|6))/;
// Libellés courts de la légende toujours visible
const SHORT = { m6: '6 temps', m4: '4 ou 5 temps', m2: '2, 4 ou 6 temps', m1: '2 temps', gh: 'Son dans le nez', q: 'Rebond', tf: 'Râʾ épais', mu: 'Non prononcé' };

const PERSON = { '1S': ['1re pers. du singulier', 'je', 'moi, mon'], '1P': ['1re pers. du pluriel', 'nous', 'nous, notre'], '2MS': ['2e pers. masc. du singulier', 'tu', 'toi, ton'], '2FS': ['2e pers. fém. du singulier', 'tu', 'toi, ton'], '2D': ['2e pers. du duel', 'vous deux', 'vous deux, votre'], '2MD': ['2e pers. du duel', 'vous deux', 'vous deux, votre'], '2FD': ['2e pers. du duel', 'vous deux', 'vous deux, votre'], '2MP': ['2e pers. masc. du pluriel', 'vous', 'vous, votre'], '2FP': ['2e pers. fém. du pluriel', 'vous', 'vous, votre'], '3MS': ['3e pers. masc. du singulier', 'il', 'lui, le, son'], '3FS': ['3e pers. fém. du singulier', 'elle', 'elle, la, son'], '3D': ['3e pers. du duel', 'eux deux', 'eux deux, leur'], '3MD': ['3e pers. masc. du duel', 'eux deux', 'eux deux, leur'], '3FD': ['3e pers. fém. du duel', 'elles deux', 'elles deux, leur'], '3MP': ['3e pers. masc. du pluriel', 'ils', 'eux, les, leur'], '3FP': ['3e pers. fém. du pluriel', 'elles', 'elles, les, leur'] };
const GENDER = { M: 'masculin', F: 'féminin', MS: 'masculin singulier', FS: 'féminin singulier', MD: 'masculin duel', FD: 'féminin duel', MP: 'masculin pluriel', FP: 'féminin pluriel' };
const FORMS = { 1: ['I', 'فَعَلَ'], 2: ['II', 'فَعَّلَ'], 3: ['III', 'فَاعَلَ'], 4: ['IV', 'أَفْعَلَ'], 5: ['V', 'تَفَعَّلَ'], 6: ['VI', 'تَفَاعَلَ'], 7: ['VII', 'ٱنْفَعَلَ'], 8: ['VIII', 'ٱفْتَعَلَ'], 9: ['IX', 'ٱفْعَلَّ'], 10: ['X', 'ٱسْتَفْعَلَ'], 11: ['XI', 'ٱفْعَالَّ'], 12: ['XII', 'ٱفْعَوْعَلَ'] };
const PART = { P: ['Préposition', 'ḥarf jarr : met le nom qui suit au cas indirect'], DET: ['Article défini', '« le, la, les »'], CONJ: ['Conjonction de coordination', '« et, puis, ou »'], REM: ['Particule de reprise', 'ouvre une nouvelle phrase'], NEG: ['Négation', '« ne… pas »'], EMPH: ['Lâm d’insistance', '« certes »'], COND: ['Particule de condition', '« si, quand »'], SUB: ['Particule de subordination', '« que »'], ACC: ['Particule du groupe de إِنَّ', 'met le nom qui suit à l’accusatif'], RES: ['Particule de restriction', '« seulement, si ce n’est »'], EXP: ['Particule d’exception', '« sauf »'], CERT: ['Particule de certitude', '« certes, déjà » (قَدْ)'], VOC: ['Particule d’appel', '« ô »'], RSLT: ['Fâʾ de réponse', 'introduit la conséquence, « alors »'], PRO: ['Particule de défense', '« ne… pas ! »'], PRP: ['Lâm de but', '« afin que »'], CIRC: ['Particule de circonstance', '« alors que »'], SUP: ['Particule explétive', 'renforce le sens'], PREV: ['Particule مَا neutralisante', 'annule l’effet de إِنَّ'], FUT: ['Particule du futur', 'futur du verbe'], INTG: ['Particule d’interrogation', '« est-ce que ? »'], RET: ['Particule de rectification', '« bien plutôt »'], CAUS: ['Particule de cause', '« de sorte que »'], EXL: ['Particule de détail', '« quant à »'], AMD: ['Particule de correction', '« mais »'], ANS: ['Particule de réponse', '« oui, alors »'], INC: ['Particule d’ouverture', '« certes ! »'], INT: ['Particule d’explication', '« c’est-à-dire »'], EXH: ['Particule d’incitation', '« que ne… ! »'], SUR: ['Particule de surprise', '« et voici que »'], AVR: ['Particule de réprobation', '« non ! »'], INL: ['Lettres isolées', 'chaque lettre se lit par son nom'], EQ: ['Hamza d’égalité', '« que… ou que »'], COM: ['Wâw d’accompagnement', '« avec »'], ATT: ['Particule d’attention', '« voici »'], DIST: ['Lâm d’éloignement', 'rend le démonstratif lointain'], ADDR: ['Kâf d’adresse', 's’adresse à l’interlocuteur'], IMPV: ['Lâm de commandement', '« que… ! »'] };

function parseTag(s) {
  const [cat, ...f] = s.split('|'), o = { cat, f: new Set(f) };
  for (const x of f) { const i = x.indexOf(':'); if (i > 0) o[x.slice(0, i)] = x.slice(i + 1); }
  o.person = f.find(x => PERSON[x]); o.gender = f.find(x => GENDER[x]);
  o.case = f.find(x => ['NOM', 'ACC', 'GEN'].includes(x)); if (cat === 'P') o.case = undefined;
  o.pre = o.f.has('PREF'); o.suf = o.f.has('SUFF'); o.pron = o.f.has('PRON');
  o.stem = !o.pre && !o.suf;
  return o;
}
const plain = s => s.replace(/[^\u0621-\u064A\u0671]/g, '').replace('ٱ', 'ا');
// Pronom suffixe d'un verbe : sujet ou complément ?
function isSubject(verb, form, already) {
  if (already) return false;
  const p = plain(form);
  if (/^ت/.test(p) || ['وا', 'و', 'ون', 'ا', 'ان', 'ين', 'ن'].includes(p)) return true;
  if (p === 'نا') return verb.f.has('PERF') && verb.person === '1P';
  return (p === 'ي' || p === 'ى') && verb.person === '2FS';
}
// Segments d'un mot décrits en français
function describe(mo, tags) {
  const out = []; let verb = null, subj = false;
  for (let i = 0; i < mo.length; i += 2) {
    const ar = mo[i], t = parseTag(tags[mo[i + 1]]), d = []; let name, kind = 'part';
    if (t.cat === 'V') {
      verb = t; subj = false; kind = 'verb';
      name = t.f.has('PERF') ? 'Verbe à l’accompli (passé)' : t.f.has('IMPF') ? 'Verbe à l’inaccompli (présent, futur)' : 'Verbe à l’impératif';
      if (t.f.has('PASS')) d.push('voix passive');
      if (t.person) d.push(`${PERSON[t.person][0]} (« ${PERSON[t.person][1]} »)`);
      if (t.f.has('IMPF')) d.push({ IND: 'mode indicatif (marfûʿ)', SUBJ: 'mode subjonctif (manṣûb)', JUS: 'mode apocopé (majzûm)' }[t.MOOD] || '');
    } else if (t.pron) {
      kind = 'pron';
      if (t.suf) {
        const s = verb && isSubject(verb, ar, subj);
        name = s ? 'Pronom sujet du verbe' : verb ? 'Pronom complément du verbe' : 'Pronom rattaché';
        if (s) subj = true;
        const p = PERSON[t.person]; if (p) d.push(`${p[0]} (« ${s ? p[1] : p[2]} »)`);
      } else { name = 'Pronom personnel'; if (PERSON[t.person]) d.push(`${PERSON[t.person][0]} (« ${PERSON[t.person][1]} »)`); }
    } else if (t.cat === 'N') {
      kind = 'noun';
      name = t.f.has('PN') ? 'Nom propre' : t.f.has('DEM') ? 'Démonstratif' : t.f.has('REL') ? 'Pronom relatif' : t.f.has('ACT_PCPL') ? 'Participe actif' : t.f.has('PASS_PCPL') ? 'Participe passif' : t.f.has('VN') ? 'Nom d’action (maṣdar)' : t.f.has('NV') ? 'Nom verbal' : t.f.has('COND') ? 'Nom de condition' : t.f.has('INTG') ? 'Nom interrogatif' : t.f.has('T') ? 'Adverbe de temps' : t.f.has('LOC') ? 'Adverbe de lieu' : t.f.has('ADJ') ? 'Adjectif' : 'Nom';
      if (t.f.has('ADJ') && name !== 'Adjectif') d.push('employé comme adjectif');
      if (t.gender) d.push(GENDER[t.gender]);
      if (t.f.has('INDEF')) d.push('indéfini');
      if (t.case) d.push({ NOM: 'cas sujet (marfûʿ)', ACC: 'cas direct (manṣûb)', GEN: 'cas indirect (majrûr)' }[t.case]);
    } else {
      const k = [...t.f].find(x => PART[x]) || ''; const p = PART[k] || ['Particule', ''];
      name = p[0]; if (p[1]) d.push(p[1]); t.part = k;
    }
    out.push({ ar, t, name, kind, d: d.filter(Boolean) });
  }
  return out;
}
