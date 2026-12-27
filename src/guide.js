// Explications détaillées des signes. b : en bref ; s : [titre, texte].
// [2:7|mot] : exemple tel qu'il figure dans le verset (vérifié par src/guide_test.js).
const HIST = 'Les premiers manuscrits du Coran n’avaient pas de voyelles : les lecteurs les connaissaient par cœur. On les a ajoutées ensuite pour éviter les erreurs. Leur forme actuelle est attribuée à al-Khalîl ibn Aḥmad (8ᵉ siècle).';
const STOPHIST = 'Les signes d’arrêt ne font pas partie du texte lui-même. Des savants les ont ajoutés pour indiquer où reprendre son souffle sans abîmer le sens.';
const TAN3 = 'Regardez comment les deux traits sont placés. L’un au-dessus de l’autre : le « n » se prononce clairement. Décalés : il se cache ou se fond dans la lettre suivante. Accompagnés d’un petit mîm : il devient « m ».';
const TWHY = 'Le « n » s’entend mais n’est pas une lettre du mot. On double donc la voyelle au lieu d’écrire un noun.';
const GUIDE = {
  'ٰ': { b: 'Un vrai alif, écrit en tout petit au-dessus de la ligne. Il se lit « â », un « a » long de 2 temps.', s: [
    ['Son nom', '« Khanjar » veut dire « poignard » en arabe, à cause de sa forme. Le trait « ـ » qu’on voit parfois dessous n’est pas une lettre, il sert de support.'],
    ['Pourquoi il existe', 'Dans les premiers manuscrits du Coran, beaucoup de « â » se prononçaient sans être écrits. On a ajouté plus tard ce petit alif pour guider le lecteur, sans toucher à l’écriture d’origine.'],
    ['Exemple', '[2:7|غِشَٰوَةٌۭ] En arabe courant, ce mot s’écrit avec un alif normal : غِشَاوَة. La prononciation est la même.'],
    ['À ne pas confondre', 'La fatha est un trait penché, qui se lit « a » court. Le petit alif est un trait vertical, qui se lit « â » long. Les deux vont souvent ensemble.'],
    ['Cas particuliers', 'Au-dessus d’un wâw ou d’un yâʾ sans voyelle, on lit « â » et on ne prononce pas cette lettre : [2:3|ٱلصَّلَوٰةَ]. S’il porte une madda, on l’allonge davantage : [2:5|أُو۟لَٰٓئِكَ].'],
    ['Où vous l’avez déjà vu', '[1:1|ٱلرَّحْمَٰنِ] [1:2|ٱلْعَٰلَمِينَ] [2:2|ذَٰلِكَ]']] },
  'ۥ': { b: 'Un petit wâw à prononcer : le plus souvent, il se lit « oû » long, 2 temps, comme dans « hoû » (lui).', s: [
    ['Pourquoi il existe', 'Quand le pronom -hou est entre deux lettres qui ont une voyelle, on allonge son « ou ». Ce wâw n’est pas dans l’écriture d’origine, on l’a donc noté en petit. Cette règle s’appelle la ṣila (« liaison »).'],
    ['Exemple', '[112:4|لَّهُۥ] se lit « lahoû » : « à Lui ».'],
    ['À l’arrêt', 'Si vous vous arrêtez sur le mot, le petit wâw ne se lit pas : « lah ».'],
    ['Cas particuliers', 'S’il porte une madda, le mot suivant commence par une hamza : on allonge alors 4 ou 5 temps, comme dans [104:3|مَالَهُۥٓ]. Plus rarement, il remplace un wâw à l’intérieur d’un mot : [2:251|دَاوُۥدُ].'],
    ['À ne pas confondre', 'Le wâw normal est posé sur la ligne et peut se lire « w ». Le petit wâw ne fait qu’allonger.']] },
  'ۦ': { b: 'Un petit yâʾ à prononcer : le plus souvent, il se lit « î » long, 2 temps, comme dans « hî » (lui).', s: [
    ['Pourquoi il existe', 'Quand le pronom -hi est entre deux lettres qui ont une voyelle, on allonge son « i ». Ce yâʾ n’est pas dans l’écriture d’origine, on l’a donc noté en petit. Cette règle s’appelle la ṣila (« liaison »).'],
    ['Exemple', '[2:26|بِهِۦ] se lit « bihî » : « par lui ».'],
    ['À l’arrêt', 'Si vous vous arrêtez sur le mot, le petit yâʾ du pronom ne se lit pas : « bih ».'],
    ['Cas particuliers', 'S’il porte une madda, le mot suivant commence par une hamza : on allonge alors 4 ou 5 temps. Dans quelques mots, il remplace un vrai yâʾ : [2:26|يَسْتَحْىِۦٓ].']] },
  'ٱ': { b: 'Un alif de liaison. Il se prononce seulement si vous commencez votre lecture par ce mot.', s: [
    ['Son nom', '« Waṣl » veut dire « liaison ». Le petit signe au-dessus de l’alif est une tête de ṣâd, la première lettre de « ṣila », qui vient de la même racine.'],
    ['Pourquoi il existe', 'En arabe, un mot ne peut pas commencer par une lettre sans voyelle. Cet alif donne une voyelle de départ. Si un mot le précède, elle devient inutile et disparaît.'],
    ['Exemple', '[1:2|ٱلْحَمْدُ] Au début, on lit « al-ḥamdou ». Après un autre mot, on passe directement au lâm.'],
    ['Quelle voyelle au départ', 'S’il est suivi d’un lâm, commencez par « a » : [1:2|ٱلْحَمْدُ]. Sinon, regardez la 3ᵉ lettre du mot (l’alif compte pour la 1ʳᵉ). Elle porte une damma : commencez par « ou », [29:45|ٱتْلُ]. Elle porte une fatha ou une kasra : commencez par « i », [1:6|ٱهْدِنَا]. Quelques mots font exception, comme [61:6|ٱسْمُهُۥٓ], qui commence par « i » : voyez la leçon 11 du cours.'],
    ['À ne pas confondre', 'L’alif avec une hamza (أ ou إ) se prononce toujours, même en liaison : [1:7|أَنْعَمْتَ].']] },
  'ة': { b: 'Un « t » de fin de mot, le plus souvent la marque du féminin. Il se lit « t » en liaison et « h » à l’arrêt.', s: [
    ['Son nom', '« Marbûṭa » veut dire « attachée » : c’est un tâʾ refermé sur lui-même. Le tâʾ ordinaire (ت) est dit « ouvert ».'],
    ['Pourquoi cette forme', 'Elle réunit les deux prononciations : le dessin du hâʾ (ه) et les deux points du tâʾ (ت).'],
    ['Exemple', '[2:7|غِشَٰوَةٌۭ] En liaison, on entend un « t » : « ghi-châ-wat… ». À l’arrêt, un « h » : « ghi-châ-wah ».'],
    ['Cas particuliers', 'Dans certains passages, le même mot est écrit avec un tâʾ ouvert : [2:218|رَحْمَتَ]. On lit alors « t » même à l’arrêt.']] },
  'ى': { b: 'La forme d’un yâʾ, mais sans points. Après une fatha il se lit « â » ; après une kasra il se lit « î ».', s: [
    ['Deux lettres pour un dessin', 'Dans cette graphie du Coran, le yâʾ de fin de mot s’écrit sans points. Il faut donc regarder la voyelle qui précède pour savoir comment le lire.'],
    ['Après une fatha', 'C’est un alif maqṣûra, lu « â ». Un petit alif est souvent posé dessus pour le signaler : [2:5|عَلَىٰ].'],
    ['Après une kasra', 'C’est un yâʾ qui allonge le « i » : [2:10|فِى] se lit « fî ».'],
    ['À l’arrêt et en liaison', 'Si le mot suivant commence par un alif de liaison, la longue disparaît en liaison. Elle revient si vous vous arrêtez.']] },
  'ء': { b: 'Une vraie consonne : un petit coup sec au fond de la gorge.', s: [
    ['À quoi elle ressemble', 'Au blocage que l’on entend entre les deux « o » de « coopérer », quand on les sépare bien.'],
    ['Pourquoi tant de formes', 'La hamza s’écrit seule (ء) ou sur un support : alif (أ, إ), wâw (ؤ) ou yâʾ (ئ). Le support dépend surtout des voyelles voisines. La prononciation ne change jamais.'],
    ['Exemple', '[2:6|سَوَآءٌ]'],
    ['À ne pas confondre', 'La hamza ressemble à la tête d’un ʿayn (ع), qui a servi de modèle pour la dessiner. Le ʿayn est serré et continu, la hamza est un coup bref.']] },
  'َ': { b: 'Un petit trait penché au-dessus de la lettre. Il se lit « a » court, 1 temps.', s: [
    ['Son nom', '« Fatha » veut dire « ouverture » : on ouvre la bouche.'], ['Pourquoi il existe', HIST + ' La fatha vient d’un petit alif couché.'],
    ['Exemple', '[112:3|يَلِدْ] commence par « ya ».'], ['À ne pas confondre', 'Le petit alif est vertical et se lit « â » long. La kasra a le même dessin, mais sous la lettre.'],
    ['Cas particuliers', 'Suivie d’un alif, d’un petit alif ou d’un alif maqṣûra, elle s’allonge en « â », 2 temps. À l’arrêt, une fatha en fin de mot ne se lit pas.']] },
  'ُ': { b: 'Une petite boucle au-dessus de la lettre. Elle se lit « ou » court, 1 temps.', s: [
    ['Son nom', '« Damma » veut dire « resserrement » : on arrondit et on avance les lèvres.'], ['Pourquoi elle existe', HIST + ' La damma vient d’un petit wâw.'],
    ['Exemple', '[112:1|قُلْ] se lit « qoul ».'], ['À ne pas confondre', 'Le petit wâw (ۥ) est placé après la lettre et allonge le son. La damma est au-dessus et reste courte.'],
    ['Cas particuliers', 'Suivie d’un wâw sans voyelle, elle s’allonge en « oû », 2 temps. À l’arrêt, une damma en fin de mot ne se lit pas.']] },
  'ِ': { b: 'Un petit trait penché sous la lettre. Il se lit « i » court, 1 temps.', s: [
    ['Son nom', '« Kasra » veut dire « brisure » : on abaisse la mâchoire.'], ['Pourquoi elle existe', HIST],
    ['Exemple', '[1:1|بِسْمِ] se lit « bismi ».'], ['À ne pas confondre', 'La fatha a le même dessin, mais elle est au-dessus de la lettre.'],
    ['Cas particuliers', 'Suivie d’un yâʾ sans voyelle, elle s’allonge en « î », 2 temps. À l’arrêt, une kasra en fin de mot ne se lit pas.']] },
  'ْ': { b: 'La lettre n’a pas de voyelle. On la prononce seule, et elle ferme la syllabe.', s: [
    ['Son nom', '« Soukoun » veut dire « repos » ou « silence ».'],
    ['Exemple', '[1:2|ٱلْحَمْدُ] Le lâm et le mîm portent un soukoun : « al-ḥam-dou ».'],
    ['Ce qu’il indique en tajwid', 'Dans le Coran, il est posé quand la lettre se prononce clairement. Un noun ou un mîm sans aucun signe veut dire qu’une règle s’applique : le son se cache ou se fond dans la suite.'],
    ['À ne pas confondre', 'Le petit cercle (۟) a une forme proche, mais il veut dire l’inverse : la lettre ne se prononce pas du tout.'],
    ['Cas particuliers', 'Avec ق ط ب ج د, la lettre rebondit légèrement : c’est la qalqala, comme dans [112:3|يَلِدْ].']] },
  'ّ': { b: 'La lettre est doublée : on appuie dessus au lieu de la dire une seule fois.', s: [
    ['Son nom', 'Il vient de « shadîd », « fort ». Le signe est la tête d’un shîn (ش), la première lettre de ce mot.'],
    ['Comment la lire', 'La lettre compte pour deux : une première fois sans voyelle, une seconde fois avec sa voyelle.'],
    ['Exemple', '[1:2|رَبِّ] se lit « rab-bi », et pas « rabi ».'],
    ['Pourquoi c’est important', 'Oublier une shadda enlève une lettre au mot et peut en changer le sens.'],
    ['Cas particuliers', 'Sur un noun ou un mîm, on fait résonner le son dans le nez 2 temps : [114:1|ٱلنَّاسِ]. En début de mot, elle vient souvent de la liaison avec le mot précédent.']] },
  'ً': { b: 'Une double fatha. Elle se lit « an ».', s: [
    ['Son nom', '« Tanwin » veut dire « ajouter un noun » : on entend un « n » qui n’est pas écrit.'], ['Pourquoi il existe', TWHY],
    ['Exemple', '[4:11|عَلِيمًا] se lit « ʿalîman » en liaison.'], ['Lire sa forme', TAN3],
    ['À l’arrêt', 'Il devient « â », 2 temps : « ʿalîmâ ». C’est à cela que sert l’alif écrit après lui. Sur un tâʾ marbûṭa, on lit « h » à la place.'],
    ['Rôle grammatical', 'Il est souvent la marque d’un nom indéfini au cas direct (complément du verbe, par exemple).']] },
  'ٌ': { b: 'Une double damma. Elle se lit « oun ».', s: [
    ['Son nom', '« Tanwin » veut dire « ajouter un noun » : on entend un « n » qui n’est pas écrit.'], ['Pourquoi il existe', TWHY],
    ['Exemple', '[2:7|عَذَابٌ] se lit « ʿadhâboun » en liaison.'], ['Lire sa forme', TAN3],
    ['À l’arrêt', 'Il disparaît entièrement : « ʿadhâb ».'],
    ['Rôle grammatical', 'Il est souvent la marque d’un nom indéfini au cas sujet.']] },
  'ٍ': { b: 'Une double kasra. Elle se lit « in ».', s: [
    ['Son nom', '« Tanwin » veut dire « ajouter un noun » : on entend un « n » qui n’est pas écrit.'], ['Pourquoi il existe', TWHY],
    ['Exemple', '[2:29|شَىْءٍ] se lit « chay-in » en liaison, avec une hamza avant le « i ».'], ['Lire sa forme', TAN3],
    ['À l’arrêt', 'Il disparaît entièrement : « chayʾ ».'],
    ['Rôle grammatical', 'Il est souvent la marque d’un nom indéfini au cas indirect, par exemple après une préposition.']] },
  'ٓ': { b: 'Une vague au-dessus de la lettre : on prolonge le son plus longtemps que les 2 temps habituels.', s: [
    ['Son nom', '« Madda » veut dire « étirement ».'],
    ['Pourquoi elle existe', 'Une voyelle longue s’étire quand elle est suivie d’une hamza ou d’une lettre sans voyelle. Le signe prévient le lecteur à l’avance.'],
    ['Combien de temps', 'Devant une hamza, 4 ou 5 temps : [110:1|جَآءَ]. Devant une lettre doublée ou sans voyelle, 6 temps : [1:7|ٱلضَّآلِّينَ].'],
    ['Au début des sourates', 'Sur les lettres isolées, elle demande 6 temps : [2:1|الٓمٓ] se lit « alif lââm mîîm ».'],
    ['À ne pas confondre', 'En arabe courant, آ est une hamza suivie d’un « â ». Dans ce mushaf, une vague posée sur un alif qui porte une hamza (أٓ) a ce même sens : on lit « ʾâ », 2 temps. C’est le cas de [2:4|وَبِٱلْءَاخِرَةِ].']] },
  '\u0622': { b: 'Une hamza suivie d’un « â » : on lit « ʾâ », 2 temps.', s: [
    ['Ce que la vague veut dire ici', 'Après la hamza, il y a un deuxième alif qui n’est pas écrit. La vague le remplace.'],
    ['À ne pas confondre', 'Sur les autres lettres, la vague (madda) demande une prolongation plus longue, de 4 à 6 temps. Ici, ce sont seulement 2 temps.'],
    ['Exemple', '[2:4|وَبِٱلْءَاخِرَةِ] [2:34|لِءَادَمَ]']] },
  '\u06E4': { b: 'Un trait au-dessus du mot : il montre pourquoi on se prosterne dans ce verset. Il ne change pas la lecture.', s: [
    ['Où on le trouve', 'Seulement dans les versets de prosternation, sur le mot ou les mots qui en parlent.'],
    ['Avec quel autre signe', 'Le signe ۩, plus loin, indique l’endroit où l’on se prosterne.'],
    ['Exemple', '[96:19|وَٱسْجُدْ] [13:15|يَسْجُدُ]']] },
  'ٔ': { b: 'Une hamza : un petit coup sec au fond de la gorge.', s: [
    ['Pourquoi elle est en petit', 'Dans l’écriture d’origine, cette hamza n’avait pas de lettre à elle. On l’a donc ajoutée au-dessus d’une lettre ou de la ligne, sans modifier le mot.'],
    ['Comment la lire', 'Exactement comme ء, avec la voyelle qu’elle porte.'], ['Exemple', '[2:48|شَيْـًۭٔا]']] },
  '۟': { b: 'Un petit cercle : la lettre qui le porte s’écrit, mais ne se prononce pas.', s: [
    ['Pourquoi il existe', 'L’écriture d’origine contient des lettres muettes. On les a gardées telles quelles, et ce cercle évite de les lire par erreur.'],
    ['Exemple', '[2:11|قَالُوٓا۟] L’alif écrit après le wâw final ne se lit pas.'],
    ['Autre cas fréquent', '[2:5|أُو۟لَٰٓئِكَ] Le wâw ne se lit pas : « oulâʾika », avec un « ou » court.'],
    ['À ne pas confondre', 'Avec le soukoun, la lettre se prononce, mais sans voyelle. Avec le petit cercle, elle ne se prononce pas.'],
    ['La seule exception', 'Dans [76:4|سَلَٰسِلَا۟], on peut lire l’alif si l’on s’arrête sur le mot : « salâsilâ ». « Salâsil » est admis aussi.']] },
  '۠': { b: 'L’alif qui le porte ne se lit pas en liaison, mais il se lit « â » si vous vous arrêtez sur le mot.', s: [
    ['Exemple', '[2:258|أَنَا۠] (« moi ») se lit « ana » en liaison et « anâ » à l’arrêt.'],
    ['Pourquoi il existe', 'La lettre est écrite pour la prononciation à l’arrêt. Le signe prévient qu’il ne faut pas l’allonger quand on continue.'],
    ['À ne pas confondre', 'Le petit cercle rond (۟) veut dire que la lettre ne se lit pas, même à l’arrêt.'],
    ['Autres mots', '[18:38|لَّٰكِنَّا۠] [33:10|ٱلظُّنُونَا۠]']] },
  'ۢ': { b: 'Un petit mîm : le son « n » se change en « m », parce que la lettre suivante est un bâʾ.', s: [
    ['Pourquoi il existe', '« n » se dit avec la langue et « b » avec les lèvres. Passer de l’un à l’autre est difficile, alors le « n » devient « m », qui se dit aussi avec les lèvres. Cette règle s’appelle l’iqlâb (« transformation »).'],
    ['Comment le lire', 'Dites un « m » léger, lèvres à peine jointes, et faites résonner le son dans le nez 2 temps.'],
    ['Exemple', '[104:4|لَيُنۢبَذَنَّ] se lit « layoumbadhanna ».'],
    ['À ne pas confondre', 'Le mîm d’arrêt (ۘ) est placé après le mot, au-dessus de la ligne, et demande de s’arrêter. Celui-ci est collé à un noun ou à un tanwin.'],
    ['En fin de verset', 'Il s’applique seulement si vous enchaînez avec la suite.']] },
  'ۜ': { b: 'Un petit sîn. Sur un ṣâd, il fait lire « s ». Ailleurs, il demande une très courte pause sans reprendre son souffle.', s: [
    ['Sur un ṣâd', 'Le mot est écrit avec un ṣâd, mais dans cette lecture on prononce un sîn : [2:245|وَيَبْصُۜطُ] [7:69|بَصْۜطَةًۭ].'],
    ['La pause (sakt)', 'On coupe le son un instant, sans respirer, puis on continue. Cela sépare deux mots qui ne doivent pas être compris ensemble : [18:1|عِوَجَاۜ] [36:52|مَّرْقَدِنَاۜ] [75:27|مَنْۜ] [83:14|بَلْۜ].'],
    ['Cas particulier', 'Dans [69:28|مَالِيَهْۜ], la pause est l’une des deux façons admises de lier les deux versets.']] },
  'ۣ': { b: 'Un petit sîn sous un ṣâd : les deux prononciations sont admises, mais le « ṣ » est préféré.', s: [['Exemple', '[52:37|ٱلْمُصَۣيْطِرُونَ] C’est le seul endroit du Coran avec ce signe.'], ['À ne pas confondre', 'Au-dessus du ṣâd, le petit sîn veut dire l’inverse : on lit « s ».']] },
  'ۨ': { b: 'Un petit noun : il se prononce, même s’il n’est pas écrit sur la ligne.', s: [['Exemple', '[21:88|نُۨجِى] se lit « nounjî » (« Nous sauvons »). C’est le seul endroit du Coran avec ce signe.'], ['Pourquoi il existe', 'L’écriture d’origine ne montre qu’un seul noun alors qu’on en lit deux. Le second a été ajouté en petit.'], ['Comment le lire', 'Il est suivi d’un jîm, donc le « n » est caché et résonne dans le nez 2 temps (ikhfâʾ).']] },
  '۪': { b: 'Signe d’imâla : la voyelle est inclinée entre « â » et « î », presque comme « é ».', s: [['Son nom', '« Imâla » veut dire « inclinaison » : le « a » penche vers le « i ».'], ['Exemple', '[11:41|مَجْر۪ىٰهَا] se lit « majréhâ ». C’est le seul mot du Coran lu ainsi dans la lecture de Hafs.'], ['Comment l’apprendre', 'Écoutez ce mot par un récitateur, l’écrit ne suffit pas à rendre ce son.']] },
  '۫': { b: 'Signe d’ishmâm : on arrondit les lèvres comme pour dire « ou », sans faire entendre de son.', s: [['Exemple', '[12:11|تَأْمَ۫نَّا] C’est le seul mot lu ainsi. Le même point existe en 41:44, sur un alif, avec un autre sens.'], ['Pourquoi il existe', 'Le verbe a deux noun à l’origine, et le premier portait une damma. Le geste des lèvres rappelle cette voyelle disparue.'], ['Comment faire', 'Arrondissez les lèvres pendant que le « n » résonne. Ce geste se voit, il ne s’entend pas.']] },
  '۬': { b: 'Signe de tashîl : la seconde hamza est adoucie, entre une hamza et un « â ».', s: [['Son nom', '« Tashîl » veut dire « facilitation » : deux hamzas de suite sont difficiles à dire.'], ['Exemple', '[41:44|ءَا۬عْجَمِىٌّۭ] C’est le seul mot marqué ainsi. Le même point existe en 12:11, avec un autre sens.'], ['Comment faire', 'Dites la première hamza nettement, puis glissez sur la seconde sans coup de gorge. Écoutez-la par un récitateur pour bien la saisir.']] },
  // Signes d'arrêt
  'ۖ': { b: 'Vous pouvez vous arrêter ici, mais il vaut mieux continuer.', s: [['Son nom', 'C’est l’abréviation d’une expression arabe qui veut dire « continuer est préférable ».'], ['Pourquoi', 'La suite est encore liée à ce qui précède. S’arrêter ne fausse pas le sens, mais enchaîner le rend plus clair.'], ['Exemple', '[2:7|سَمْعِهِمْۖ]'], ['En pratique', 'Si vous manquez de souffle, c’est un bon endroit pour respirer.'], ['D’où il vient', STOPHIST]] },
  'ۗ': { b: 'Il vaut mieux s’arrêter ici, mais vous pouvez continuer.', s: [['Son nom', 'C’est l’abréviation d’une expression arabe qui veut dire « l’arrêt est préférable ».'], ['Pourquoi', 'Une idée se termine. La pause aide à le faire sentir.'], ['Exemple', '[2:13|ٱلسُّفَهَآءُۗ]'], ['À ne pas confondre', 'Avec ۖ (ṣalâ), c’est l’inverse : il vaut mieux continuer. Regardez la première lettre : ق pour s’arrêter, ص pour continuer.'], ['D’où il vient', STOPHIST]] },
  'ۘ': { b: 'Arrêtez-vous ici : continuer pourrait changer le sens.', s: [['Son nom', 'Ce mîm est l’abréviation de « lâzim », « nécessaire ».'], ['Pourquoi', 'Sans pause, l’auditeur pourrait rattacher la suite à ce qui précède et comprendre autre chose.'], ['Exemple', '[2:26|مَثَلًۭاۘ] Ici se termine la question des incroyants. La suite est la réponse d’Allah, pas leur parole.'], ['À ne pas confondre', 'Le petit mîm collé à un noun ou à un tanwin (ۢ) change le « n » en « m ». Il n’a rien à voir avec l’arrêt.'], ['D’où il vient', STOPHIST]] },
  'ۙ': { b: 'Ne vous arrêtez pas ici : la phrase n’est pas finie.', s: [['Son nom', '« Lâ » veut dire « non ».'], ['Pourquoi', 'S’arrêter couperait deux parties qui ont besoin l’une de l’autre.'], ['Exemple', '[2:120|ٱلْعِلْمِۙ]'], ['Si vous manquez de souffle', 'Arrêtez-vous, puis reprenez quelques mots avant pour relire la phrase entière.'], ['D’où il vient', STOPHIST]] },
  'ۚ': { b: 'Vous pouvez vous arrêter ou continuer, les deux se valent.', s: [['Son nom', 'Ce jîm est l’abréviation de « jâʾiz », « permis ».'], ['Exemple', '[2:19|ٱلْمَوْتِۚ]'], ['En pratique', 'C’est un bon endroit pour respirer dans un long verset.'], ['D’où il vient', STOPHIST]] },
  'ۛ': { b: 'Ces trois points vont par deux : arrêtez-vous à l’un des deux endroits, mais pas aux deux.', s: [['Son nom', 'On appelle cela l’arrêt « d’étreinte » (muʿânaqa) : les deux endroits se tiennent.'], ['Pourquoi', 'Les mots placés entre les deux signes peuvent se rattacher à ce qui précède ou à ce qui suit. S’arrêter aux deux endroits les laisserait seuls.'], ['Exemple', '[2:2|رَيْبَۛ] [2:2|فِيهِۛ] On lit soit « pas de doute • en lui est une guidée », soit « pas de doute en lui • c’est une guidée ».'], ['D’où il vient', STOPHIST]] },
  '۞': { b: 'Un repère de division du Coran. Il ne se prononce pas et ne demande pas d’arrêt.', s: [['À quoi il sert', 'Le Coran est divisé en 30 parties (juzʾ), chacune en 2 ḥizb, et chaque ḥizb en 4 quarts. Ce signe marque le début d’un quart.'], ['En pratique', 'Il aide à répartir sa lecture ou sa mémorisation, par exemple un quart par jour.'], ['Exemple', '[2:26|۞إِنَّ]']] },
  '۩': { b: 'Il signale un verset de prosternation. Il ne se prononce pas.', s: [['Que faire', 'Après avoir lu ou écouté ce verset, il est recommandé de faire une prosternation. Certains savants la considèrent comme obligatoire.'], ['Exemple', '[7:206|يَسْجُدُونَ۩]'], ['Combien il y en a', 'Ce texte en signale 15.']] },
};
GUIDE['ۭ'] = GUIDE['ۢ'];
for (const c of 'أإؤئٔ') if (!GUIDE[c]) GUIDE[c] = { b: `Une hamza posée ${{ 'أ': 'sur un alif', 'إ': 'sous un alif', 'ؤ': 'sur un wâw', 'ئ': 'sur un yâʾ sans points' }[c]} : un petit coup sec au fond de la gorge.`, s: [['Le support ne se lit pas', { 'أ': 'L’alif porte seulement la hamza.', 'إ': 'L’alif porte seulement la hamza. Placée dessous, elle se lit avec un « i ».', 'ؤ': 'Le wâw sert de support : on ne lit ni « w » ni « ou » à cause de lui.', 'ئ': 'Le yâʾ sert de support : on ne lit ni « y » ni « i » à cause de lui.' }[c]], ...GUIDE['ء'].s.slice(0, 2), ['Exemple', { 'أ': '[1:7|أَنْعَمْتَ]', 'إ': '[1:5|إِيَّاكَ]', 'ؤ': '[2:3|يُؤْمِنُونَ]', 'ئ': '[2:5|أُو۟لَٰٓئِكَ]' }[c]]] };
// Explications de la commission du mushaf de Médine, traduites de l'arabe. Elles sont citées par Musâʿid al-Tayyâr, « al-Muharrar », p. 292-303 (shamela.ws/book/13896).
// [texte, adresse de la page, pages, versets concernés si l'explication ne vaut que pour eux]
const PETITES = 'Les petites lettres montrent des lettres qui n’étaient pas écrites dans les mushafs de ʿUthmân, mais qu’il faut prononcer.', TAN = 'Les deux traits l’un sur l’autre : le tanwin se prononce clairement. Les deux traits décalés, avec une shadda sur la lettre suivante : il se fond entièrement dans cette lettre (idghâm complet). Décalés, sans shadda sur la lettre suivante : il s’y fond en partie (idghâm incomplet) ou il se cache (ikhfâʾ).', MIM = 'Un petit mîm, à la place du second trait du tanwin ou au-dessus d’un noun sans voyelle, quand le bâʾ qui suit n’a pas de shadda : le tanwin ou le noun se change en mîm.';
const OFFICIEL = {
  '\u06DF': ['Un cercle vide, placé au-dessus d’un alif, d’un wâw ou d’un yâʾ écrit en plus, indique que cette lettre est en plus. On ne la prononce ni en liaison, ni à l’arrêt.', 277, '292-293'],
  '\u06E0': ['Un cercle allongé et droit, au-dessus d’un alif suivi d’une lettre qui porte une voyelle, indique que cet alif est en plus en liaison, mais pas à l’arrêt.', 278, '293'],
  '\u0652': ['Une petite tête de khâʾ sans point, au-dessus d’une lettre, indique que cette lettre n’a pas de voyelle et qu’elle se prononce clairement.', 279, '294'],
  '\u0651': ['Quand une lettre n’a pas de signe de soukoun et que la lettre suivante porte une shadda, la première se fond entièrement dans la seconde (idghâm complet).', 280, '295'],
  '\u064B': [TAN, 283, '298'], '\u064C': [TAN, 283, '298'], '\u064D': [TAN, 283, '298'],
  '\u06E2': [MIM, 285, '300'],
  '\u0670': [PETITES + ' Si une autre lettre est écrite à la place, comme le wâw du mot « ṣalâh », on lit la petite lettre, pas l’autre.', 286, '301'],
  '\u06E8': [PETITES, 286, '301'],
  // À partir d'ici, 5e valeur = feuillet des pages de fin du mushaf ; texte arabe dans le livre de Shaʿbân Ismâʿîl
  '\u06E5': [PETITES + ' Après le « hou » qui veut dire « lui », le petit wâw indique qu’on allonge en « hoû » quand on enchaîne. On compte 2 temps, ou 4 à 5 temps si une hamza suit.', 90, '97-99', , 'ف'],
  '\u06E6': [PETITES + ' Après le « hi » qui veut dire « lui », le petit yâʾ indique qu’on allonge en « hî » quand on enchaîne. On compte 2 temps, ou 4 à 5 temps si une hamza suit.', 90, '97-99', , 'ف'],
  '\u0653': ['Ce signe au-dessus d’une lettre indique qu’il faut la prolonger plus que la prolongation naturelle. La durée exacte s’apprend avec le tajwid.', 89, '98', , 'ك-ل'],
  '\u0671': ['Une petite tête de ṣâd au-dessus d’un alif indique une hamza de liaison : elle tombe quand on enchaîne depuis le mot précédent.', 0, '', , 'ن'],
  '\u06E3': ['Le petit sîn est placé sous le ṣâd : cela indique que la prononciation avec le ṣâd est la plus connue.', 89, '98', , 'ك'],
  '\u06EA': ['Ce point sous le râʾ indique l’imâla : on incline la fatha vers la kasra, et l’alif vers le yâʾ.', 89, '98', , 'ل'],
  '\u06EB': ['Ce point au-dessus de la fin du mîm indique l’ishmâm : on avance les lèvres comme pour dire « ou », pour rappeler la damma supprimée, sans que cela s’entende.', 89, '98', , 'ل-م'],
  '\u06EC': ['Ce point au-dessus de la seconde hamza indique qu’on l’adoucit : on la prononce entre la hamza et l’alif.', 90, '99', , 'ن'],
  '\u06DE': ['Ce signe indique le début d’un juzʾ, d’un ḥizb, d’un demi-ḥizb ou d’un quart de ḥizb.', 89, '98', , 'س'],
  '\u06E4': ['Un trait horizontal au-dessus d’un mot indique ce qui est la cause de la prosternation.', 89, '98', , 'س'],
  '\u06E9': ['Ce signe, placé après un mot, indique l’endroit où l’on se prosterne.', 89, '98', , 'س'],
  '\u06D8': ['Arrêt obligatoire.', 92, '101', , 'ث'],
  '\u06DA': ['Arrêt permis : s’arrêter ou continuer, les deux se valent.', 92, '101', , 'ث'],
  '\u06D6': ['Arrêt permis, mais continuer est préférable.', 92, '101', , 'ث'],
  '\u06D7': ['Arrêt permis, et s’arrêter est préférable.', 92, '101', , 'ث'],
  '\u06DB': ['Deux arrêts liés : si vous vous arrêtez à l’un des deux endroits, vous ne pouvez pas vous arrêter à l’autre.', 92, '101', , 'ث'],
  '\u06DC': [ // selon le verset
    ['Le petit sîn au-dessus du ṣâd, dans ce mot, indique qu’on lit un sîn et non un ṣâd, dans la lecture de Ḥafṣ par la voie de la Shâṭibiyya.', 286, '301', ['2:245', '7:69']],
    ['Le petit sîn au-dessus de la dernière lettre indique une petite pause sur cette lettre, sans reprendre son souffle, quand on enchaîne avec la suite.', 90, '99', ['18:1', '36:52', '75:27', '83:14'], 'س-ع'],
    ['Deux lectures sont permises ici : prononcer ce hâʾ avec une petite pause, sans reprendre son souffle, ou le fondre dans le hâʾ du mot suivant. Le mushaf note la première, qui est préférée.', 90, '99', ['69:28'], 'ع']],
};
if (typeof module !== 'undefined') module.exports = { GUIDE, OFFICIEL };
