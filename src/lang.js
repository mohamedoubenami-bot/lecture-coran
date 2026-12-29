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
  'خ': ['khâʾ', 'kh', 'haut de la gorge', 'Comme la « jota » espagnole. Lettre épaisse.'],
  'د': ['dâl', 'd', 'pointe de la langue contre la base des incisives du haut', 'Comme le « d » français.'],
  'ذ': ['dhâl', 'dh', 'pointe de la langue entre les dents', 'Comme le « th » anglais de « this ».'],
  'ر': ['râʾ', 'r', 'pointe de la langue, près des gencives', 'Un « r » roulé d’un seul battement.'],
  'ز': ['zây', 'z', 'pointe de la langue près des incisives', 'Comme le « z » français.'],
  'س': ['sîn', 's', 'pointe de la langue près des incisives', 'Comme le « s » de « sel ».'],
  'ش': ['shîn', 'ch', 'milieu de la langue vers le palais', 'Comme « ch » dans « chat ».'],
  'ص': ['ṣâd', 'ṣ', 'pointe de la langue près des incisives, fond de la langue relevé', 'Un « s » épais.'],
  'ض': ['ḍâd', 'ḍ', 'bord de la langue contre les molaires du haut', 'Un « d » épais produit par le côté de la langue.'],
  'ط': ['ṭâʾ', 'ṭ', 'pointe de la langue contre la base des incisives, fond relevé', 'Un « t » épais, sans souffle.'],
  'ظ': ['ẓâʾ', 'ẓ', 'pointe de la langue entre les dents, fond relevé', 'Le « th » de « this », en version épaisse.'],
  'ع': ['ʿayn', 'ʿ', 'milieu de la gorge', 'Son serré et vibrant de la gorge, sans équivalent en français.'],
  'غ': ['ghayn', 'gh', 'haut de la gorge', 'Proche du « r » français grasseyé. Lettre épaisse.'],
  'ف': ['fâʾ', 'f', 'lèvre du bas contre les incisives du haut', 'Comme le « f » français.'],
  'ق': ['qâf', 'q', 'fond de la langue contre la luette', 'Un « k » très en arrière, épais.'],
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
  'ٓ': ['madda', 'مَدَّة', 'Signale que la prolongation dépasse les 2 temps habituels, sauf sur un alif avec hamza.', ''],
  'ٔ': ['hamza', 'هَمْزَة', 'Coup de glotte placé sur son support.', ''],
  '۟': ['petit cercle', 'صِفْر', 'La lettre qui le porte s’écrit mais ne se prononce pas.', ''],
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
// Correspondance entre les 18 règles marquées par Quran.com et leur nom ici
const REGLE = { ham_wasl: 'hamzat_wasl', laam_shamsiyah: 'lam_shamsiyyah', slnt: 'silent', madda_normal: 'madd_2', madda_permissible: 'madd_246', madda_necessary: 'madd_6', madda_obligatory_mottasel: 'madd_muttasil', madda_obligatory_monfasel: 'madd_munfasil', ghunnah: 'ghunnah', ikhafa: 'ikhfa', idgham_ghunnah: 'idghaam_ghunnah', idgham_shafawi: 'idghaam_shafawi', ikhafa_shafawi: 'ikhfa_shafawi', iqlab: 'iqlab', idgham_wo_ghunnah: 'idghaam_no_ghunnah', idgham_mutajanisayn: 'idghaam_mutajanisayn', idgham_mutaqaribayn: 'idghaam_mutaqaribayn', qalaqah: 'qalqalah' };
const RULES = {
  ghunnah: ['Ghunna', 'gh', 'Noun ou mîm portant une shadda : faites résonner le son dans le nez.', '2 temps'],
  ikhfa: ['Ikhfâʾ', 'gh', 'Noun sans voyelle ou tanwin devant l’une des 15 lettres d’ikhfâʾ : le « n » est caché, la langue ne touche pas le palais et le nez résonne.', '2 temps'],
  ikhfa_shafawi: ['Ikhfâʾ shafawi', 'gh', 'Mîm sans voyelle devant un bâʾ : lèvres à peine jointes, son dans le nez.', '2 temps'],
  iqlab: ['Iqlâb', 'gh', 'Noun sans voyelle ou tanwin devant un bâʾ : le « n » devient « m », avec résonance dans le nez.', '2 temps'],
  idghaam_ghunnah: ['Idghâm avec ghunna', 'gh', 'Noun sans voyelle ou tanwin devant ي ن م و au mot suivant : le « n » se fond dans cette lettre, avec résonance dans le nez.', '2 temps'],
  idghaam_shafawi: ['Idghâm shafawi', 'gh', 'Mîm sans voyelle devant un autre mîm : les deux se fondent en un seul mîm appuyé, avec résonance dans le nez.', '2 temps'],
  idghaam_no_ghunnah: ['Idghâm sans ghunna', '', 'Noun sans voyelle ou tanwin devant ل ou ر : le « n » disparaît entièrement dans la lettre suivante, sans résonance dans le nez.', ''],
  idghaam_mutajanisayn: ['Idghâm de même point de sortie', 'mu', 'Les deux lettres sortent du même endroit : la première se fond dans la seconde.', ''],
  idghaam_mutaqaribayn: ['Idghâm de lettres proches', 'mu', 'Les deux lettres sortent d’endroits voisins : la première se fond dans la seconde.', ''],
  qalqalah: ['Qalqala', 'q', 'Une des lettres ق ط ب ج د sans voyelle, ou sur laquelle on s’arrête : la lettre rebondit légèrement, sans ajouter de vraie voyelle.', ''],
  madd_2: ['Madd naturel', 'm1', 'Prolongation de base de la voyelle.', '2 temps'],
  madd_246: ['Madd ʿâriḍ', 'm2', 'En s’arrêtant à la fin du verset, la dernière lettre perd sa voyelle : la prolongation qui précède peut s’étendre.', '2, 4 ou 6 temps'],
  madd_munfasil: ['Madd munfaṣil', 'm4', 'La lettre de prolongation finit un mot (ou « yâ », « hâ » au début du mot) et une hamza commence le suivant.', '4 ou 5 temps'],
  madd_muttasil: ['Madd muttaṣil', 'm4', 'La lettre de prolongation est suivie d’une hamza dans le même mot : prolongation obligatoire.', '4 ou 5 temps'],
  madd_6: ['Madd lâzim', 'm6', 'La prolongation est suivie d’un soukoun permanent ou d’une shadda : durée maximale obligatoire.', '6 temps'],
  hamzat_wasl: ['Hamzat al-waṣl', 'mu', 'Ne se prononce pas en liaison. Elle se lit seulement si l’on commence par ce mot.', ''],
  lam_shamsiyyah: ['Lâm solaire', 'mu', 'Le lâm de l’article ne se prononce pas : il se fond dans la lettre suivante, qui prend une shadda.', ''],
  silent: ['Lettre muette', 'mu', 'Cette lettre s’écrit mais ne se prononce pas.', ''],
};
// Légende de Quran.com pour ses mots coloriés
const GROUPS = { m6: 'Prolongation obligatoire de 6 temps', m4: 'Prolongation de 4 ou 5 temps', m2: 'Prolongation de 2, 4 ou 6 temps, au choix', m1: 'Prolongation normale de 2 temps', gh: 'Son dans le nez, 2 temps (ghunna, ikhfâʾ, iqlâb, idghâm avec ghunna)', q: 'Rebond (qalqala)', tf: 'Lettre épaisse (tafkhîm)', mu: 'Lettre écrite mais non prononcée' };
// Fiche du mot : pour chaque règle marquée par la source, quoi faire (d), comment la reconnaître (p), sens de chaque couleur (c), numéro de la leçon (n)
const LIRE = {
  ghunnah: { d: 'Restez sur le « n » ou le « m » 2 temps, en faisant résonner le son dans le nez.', p: 'Le noun ou le mîm porte une shadda : نّ ou مّ.', c: [['gh', 'la lettre à faire résonner dans le nez']], n: 4 },
  ikhfa: { d: 'Ne dites pas un « n » net. La langue ne touche pas le palais : le son passe par le nez pendant 2 temps, puis dites la lettre suivante.', p: 'Un « n » sans voyelle, ou un tanwin, vient devant l’une de ces 15 lettres : ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك.', c: [['gh', 'le « n » caché, dit dans le nez']], n: 5 },
  ikhfa_shafawi: { d: 'Ne serrez pas les lèvres : elles se touchent à peine, le « m » passe par le nez pendant 2 temps, puis dites le « b ».', p: 'Un « m » sans voyelle vient devant un ب.', c: [['gh', 'le « m » dit dans le nez']], n: 10 },
  iqlab: { d: 'Dites « m » à la place du « n », dans le nez, pendant 2 temps, puis dites le « b ».', p: 'Un « n » sans voyelle, ou un tanwin, vient devant un ب. Un petit mîm ۢ est écrit pour le rappeler.', c: [['gh', 'le « m » à dire dans le nez'], ['mu', 'ce qui est écrit mais ne se dit pas']], n: 5 },
  idghaam_ghunnah: { d: 'Ne dites pas le « n ». Passez directement à la première lettre du mot suivant et dites-la dans le nez pendant 2 temps.', p: 'Un « n » sans voyelle, ou un tanwin, vient devant un mot qui commence par يـ ن م ou و.', c: [['mu', 'le « n » écrit, qu’on ne dit pas'], ['gh', 'la lettre à dire dans le nez']], n: 5 },
  idghaam_shafawi: { d: 'Les deux « m » n’en font qu’un : dites un seul « m » appuyé, dans le nez, pendant 2 temps.', p: 'Un « m » sans voyelle finit un mot, et le mot suivant commence par un « m ».', c: [['gh', 'le « m » à dire dans le nez']], n: 10 },
  idghaam_no_ghunnah: { d: 'Ne dites pas le « n ». Passez directement au « l » ou au « r » du mot suivant, doublé, sans passer par le nez.', p: 'Un « n » sans voyelle, ou un tanwin, vient devant un mot qui commence par ل ou ر.', c: [['mu', 'le « n » écrit, qu’on ne dit pas']], n: 5 },
  idghaam_mutajanisayn: { d: 'Ne dites pas la première lettre. Passez directement à la seconde, doublée.', p: 'Les deux lettres se disent au même endroit de la bouche. La première n’a aucun signe, la seconde porte une shadda.', c: [['mu', 'la première lettre, qu’on ne dit pas']], n: 14 },
  idghaam_mutaqaribayn: { d: 'Ne dites pas la première lettre. Passez directement à la seconde, doublée.', p: 'Les deux lettres se disent à des endroits voisins de la bouche. La première n’a aucun signe, la seconde porte une shadda.', c: [['mu', 'la première lettre, qu’on ne dit pas']], n: 14 },
  qalqalah: { d: 'Faites rebondir la lettre légèrement, sans ajouter de voyelle. À l’arrêt, le rebond est plus net.', p: 'Une de ces 5 lettres n’a pas de voyelle, ou l’on s’arrête dessus : ق ط ب ج د.', c: [['q', 'la lettre qui rebondit']], n: 9 },
  madd_2: { d: 'Tenez la voyelle 2 temps, ni plus ni moins.', p: 'Une voyelle est suivie de sa lettre longue : alif, wâw, yâʾ, ou leur petite forme.', c: [['m1', 'la voyelle à tenir 2 temps']], n: 1 },
  madd_246: { d: 'À l’arrêt sur ce mot, tenez la voyelle 2, 4 ou 6 temps. Choisissez une durée et gardez-la. Si vous continuez, tenez-la 2 temps.', p: 'La voyelle longue est juste avant la dernière lettre du mot où l’on s’arrête.', c: [['m2', 'la voyelle à tenir 2, 4 ou 6 temps']], n: 8 },
  madd_munfasil: { d: 'Tenez la voyelle 4 ou 5 temps. Choisissez une durée et gardez-la pendant toute la lecture.', p: 'La voyelle longue finit un mot, et une hamza commence le suivant. La vague ـٓ est écrite dessus.', c: [['m4', 'la voyelle à tenir 4 ou 5 temps']], n: 6 },
  madd_muttasil: { d: 'Tenez la voyelle 4 ou 5 temps. Cette prolongation est obligatoire.', p: 'La voyelle longue et la hamza (ء أ إ ؤ ئ) sont dans le même mot. La vague ـٓ est écrite dessus.', c: [['m4', 'la voyelle à tenir 4 ou 5 temps']], n: 6 },
  madd_6: { d: 'Tenez la voyelle 6 temps : c’est la durée la plus longue, et elle est obligatoire.', p: 'Une lettre avec une shadda ou sans voyelle vient juste après. La vague ـٓ est écrite dessus.', c: [['m6', 'la voyelle à tenir 6 temps']], n: 6 },
  hamzat_wasl: { d: 'Si vous venez du mot d’avant, ou si une petite lettre est collée devant, sautez l’alif ٱ. Il se dit seulement si vous commencez par lui.', p: 'L’alif porte un petit signe en forme de ص : ٱ.', c: [['mu', 'l’alif à sauter']], n: 2 },
  lam_shamsiyyah: { d: 'Ne dites pas le « l ». Passez directement à la lettre suivante, doublée.', p: 'Le lâm après ٱ n’a aucun signe, et la lettre suivante porte une shadda.', c: [['mu', 'le « l » à sauter']], n: 2 },
  silent: { d: 'Ne dites pas cette lettre en continuant votre lecture. Avec le petit cercle allongé ـ۠, elle se dit seulement à l’arrêt sur le mot.', p: 'La lettre est en gris dans le mot.', c: [['mu', 'la lettre écrite, mais non dite']], n: 2 }
};
// Couleurs que la source dessine sans nommer de règle : [nom, durée, fiche]
const COULEUR = {
  mu: ['Lettre non prononcée', '', { d: 'Ne dites pas cette lettre.', p: 'Elle est en gris dans le mot.', c: [['mu', 'la lettre écrite, mais non dite']], n: 2 }], m1: ['Madd naturel', '2 temps', LIRE.madd_2], m2: ['Madd ʿâriḍ', '2, 4 ou 6 temps', LIRE.madd_246], m6: ['Madd lâzim', '6 temps', LIRE.madd_6], q: ['Qalqala', '', LIRE.qalqalah],
  m4: ['Prolongation', '4 ou 5 temps', { d: 'Tenez la voyelle 4 ou 5 temps. Gardez la même durée pendant toute la lecture.', p: 'La vague ـٓ est écrite dessus.', c: [['m4', 'la voyelle à tenir 4 ou 5 temps']], n: 6 }],
  gh: ['Son dans le nez', '2 temps', { d: 'Faites résonner la lettre dans le nez pendant 2 temps.', p: 'La lettre est en vert dans le mot.', c: [['gh', 'la lettre à dire dans le nez']], n: 4 }],
  tf: ['Tafkhîm (lettre épaisse)', '', { d: 'Dites cette lettre la bouche pleine : l’arrière de la langue monte et le son devient grave.', p: 'Sept lettres sont toujours épaisses : خ ص ض غ ط ق ظ. Le râʾ et le « l » du nom d’Allah le sont selon la voyelle.', c: [['tf', 'la lettre épaisse']], n: 3 }]
};
// Règles nommées sous les mots, même sans couleur propre
const NAMED = /^(ghunnah|ikhfa|iqlab|idghaam|izhar|qalq|madd_(246|leen|m|6))/;
// Libellés courts de la légende toujours visible
const SHORT = { m6: '6 temps', m4: '4 ou 5 temps', m2: '2, 4 ou 6 temps', m1: '2 temps', gh: 'Son dans le nez', q: 'Rebond', tf: 'Lettre épaisse', mu: 'Non prononcé' };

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
// Segments d'un mot décrits en français
function describe(mo, tags) {
  const out = []; 
  for (let i = 0; i + 1 < mo.length; i += 2) { // [début du morceau, étiquette, …, fin]
    const ar = mo[i], t = parseTag(tags[mo[i + 1]]), d = []; let name, kind = 'part';
    if (t.cat === 'V') {
      kind = 'verb';
      name = t.f.has('PERF') ? 'Verbe à l’accompli (passé)' : t.f.has('IMPF') ? 'Verbe à l’inaccompli (présent, futur)' : 'Verbe à l’impératif';
      if (t.f.has('PASS')) d.push('voix passive');
      if (t.VF) d.push(`forme ${FORMS[t.VF][0]}`);
      if (t.person) d.push(`${PERSON[t.person][0]} (« ${PERSON[t.person][1]} »)`);
      if (t.f.has('IMPF')) d.push({ IND: 'mode indicatif (marfûʿ)', SUBJ: 'mode subjonctif (manṣûb)', JUS: 'mode apocopé (majzûm)' }[t.MOOD] || '');
    } else if (t.pron) {
      kind = 'pron';
      name = t.suf ? 'Pronom rattaché' : 'Pronom personnel'; if (PERSON[t.person]) d.push(PERSON[t.person][0]);
    } else if (t.cat === 'N') {
      kind = 'noun';
      name = t.f.has('PN') ? 'Nom propre' : t.f.has('DEM') ? 'Démonstratif' : t.f.has('REL') ? 'Pronom relatif' : t.f.has('ACT_PCPL') ? 'Participe actif' : t.f.has('PASS_PCPL') ? 'Participe passif' : t.f.has('VN') ? 'Nom d’action (maṣdar)' : t.f.has('NV') ? 'Nom verbal' : t.f.has('COND') ? 'Nom de condition' : t.f.has('INTG') ? 'Nom interrogatif' : t.f.has('T') ? 'Adverbe de temps' : t.f.has('LOC') ? 'Adverbe de lieu' : t.f.has('ADJ') ? 'Adjectif' : 'Nom';
      if (t.f.has('ADJ') && name !== 'Adjectif') d.push('employé comme adjectif');
      if (t.gender) d.push(GENDER[t.gender]);
      if (t.f.has('INDEF')) d.push('indéfini');
      if (t.case) d.push({ NOM: 'cas sujet (marfûʿ)', ACC: 'cas direct (manṣûb)', GEN: 'cas indirect (majrûr)' }[t.case]);
    } else {
      const k = [...t.f].find(x => PART[x]) || ''; const p = PART[k] || ['Particule', ''];
      name = p[0]; t.part = k;
    }
    out.push({ ar, t, name, kind, d: d.filter(Boolean) });
  }
  return out;
}
