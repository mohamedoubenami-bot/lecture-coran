// --- Tahajjud : programme de la nuit et lecture plein écran, sans gestes inutiles pendant la prière ---
// Profils : chaque personne a son propre suivi, rangé à part. Le premier garde l'emplacement d'origine (« nuit »), donc le suivi d'avant les profils.
const profils = store.get('profils', null) || { actif: '', liste: [{ id: '', nom: 'Moi' }] }; if (!profils.liste.some(x => x.id === profils.actif)) profils.actif = profils.liste[0].id;
const cleP = id => 'nuit' + (id && '.' + id), profil = () => profils.liste.find(x => x.id === profils.actif);
const neufN = () => ({ mode: 'defile', wpm: 50, fat: false, sansF: 0, barre: true, fd: 50, fg: 72, th: 'nuit', ct: '#1a1a1a', cf: '#e8f0e4', auto: true, tr: true, tj: true, inv: false, v: 0, ici: 7, tours: 0, np: 4, qu: 'h', qn: 1, rep: 's', sw: true, leg: false, quoi: 0, qd: 36, ent: null, libre: {}, libre2: {}, fins: [[87, 1, 19, 2], [109, 1, 6, 2], [112, 1, 4, 1]], fait: 0, quand: 0, pos: 0, prog: [] }), nuit = Object.assign(neufN(), store.get(cleP(profils.actif), {}));
// Un passage : [sourate, du verset, au verset, sorte, suite]. Sorte : 0 = lecture suivie du Coran, 1 = witr, 2 = shafʿ, 3 = choisi à la main. Suite : autres sourates du même passage.
const DEB = { p: [%%PAGES%%], r: [%%QUARTS%%] }, FIN = 6236; // numéros de verset depuis le début du Coran (0 = 1:1)
const nSave = () => store.set(cleP(profils.actif), N.sauve ? { ...nuit, ...N.sauve } : nuit), nv = s => S[s - 1][4].length, mots = (s, a, b) => { let n = 0; for (let i = a; i <= b; i++) n += S[s - 1][4][i - 1][0]; return n; };
const MODES = { page: ['Page du mushaf', '15 lignes, coupées comme dans le mushaf de Médine. Vous tournez la page.'], defile: ['Défilement', 'Grand texte qui avance seul à votre vitesse, ou que vous faites glisser.'], grand: ['Un verset à la fois', 'Texte très grand, lisible de loin. Un toucher par verset.'] };
const THEMES = { blanc: ['Clair', '#111111', '#ffffff'], mushaf: ['Mushaf', '#1b130a', '#fbf4e0'], nuit: ['Sombre', '#e6eeec', '#071519'], doux: ['Sombre doux', '#a3b1b0', '#071519'], noir: ['Noir', '#ffffff', '#000000'], perso: ['Mes couleurs', '', ''] };
const clair = h => { const n = parseInt(h.slice(1), 16); return .3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255) > 128; };
function theme() { const p = nuit.th === 'perso', c = p ? clair(nuit.cf) : /mushaf|blanc/.test(nuit.th); X.className = 'th-' + nuit.th + (c ? ' cl' : '') + (nuit.tr ? ' tr' : '') + (nuit.auto ? '' : ' man') + (N.fini && N.ecran === 'defile' ? ' fp' : ''); for (const [v, x] of [['--t', nuit.ct], ['--f', nuit.cf]]) p ? X.style.setProperty(v, x) : X.style.removeProperty(v); }
const numero = f => `<span class="fv">${f}</span>`; // numéro du verset tel qu'il est écrit dans la source (la police dessine le rond)
const segs = p => [[p[0], p[1], p[2]], ...(p[4] || [])], motsP = p => segs(p).reduce((n, x) => n + mots(...x), 0);
const dureeX = p => (motsP(p) + (nuit.fat ? 29 : 0)) / nuit.wpm, duree = p => dureeX(p) < .75 ? '&lt; 1' : Math.round(dureeX(p));
const nomS = s => esc(S[s - 1][1]), plage1 = ([, a, b]) => a === b ? `verset ${a}` : `versets ${a} à ${b}`;
const nomP = p => p[4] ? `${nomS(p[0])} à ${nomS(p[4].at(-1)[0])}` : nomS(p[0]), plage = p => p[4] ? `de ${p[0]}:${p[1]} à ${p[4].at(-1)[0]}:${p[4].at(-1)[2]}` : plage1(p);
const sorte = p => p[3] === 1 || p[3] === 2 ? p[3] : 0, rang = k => nuit.prog.slice(0, k + 1).filter(p => sorte(p) === sorte(nuit.prog[k])).length;
const nomK = k => { if (N.sauve) return 'Lecture'; const g = sorte(nuit.prog[k]), i = rang(k); return g === 1 ? 'Witr' : g === 2 ? `Shafʿ, rakʿa ${i}` : `Prière ${Math.ceil(i / 2)}, rakʿa ${2 - i % 2}`; };
const nomC = k => { const g = sorte(nuit.prog[k]), i = rang(k); return g === 1 ? 'Witr<small>1 rakʿa</small>' : g === 2 ? `Shafʿ<small>rakʿa ${i}</small>` : `Prière ${Math.ceil(i / 2)}<small>rakʿa ${2 - i % 2}</small>`; };
const sajda = p => { for (const [s, a, b] of segs(p)) for (let i = a; i <= b; i++) if (Q.sj.includes(s + ':' + i)) return p[4] ? `à ${s}:${i}` : `au verset ${i}`; return ''; };
let edite = -1, PV = null;
// Tout le Coran en une seule suite de versets : base de chaque sourate, mots cumulés
function suivi() { if (PV) return PV; const base = [0], w = [0]; S.forEach(s => { base.push(base.at(-1) + s[4].length); s[4].forEach(v => w.push(w.at(-1) + v[0])); }); return PV = { base, w }; }
const gi = (s, a) => suivi().base[s - 1] + a - 1, vers = i => { const { base } = suivi(); let s = 1; while (base[s] <= i) s++; return [s, i - base[s - 1] + 1]; };
const rangDe = (B, i) => { let lo = 0, hi = B.length; while (lo < hi) { const m = (lo + hi) >> 1; B[m] <= i ? lo = m + 1 : hi = m; } return lo; }; // 1 = première page, premier quart…
const UNITES = { v: ['versets', 1, 2000, 100], p: ['pages', 1, 200, 10], r: ['quarts de ḥizb', 1, 80, 2], h: ['ḥizb', 4, 20, 1], j: ['juzʾ', 8, 10, 1] };
function finPortion(i, parts) { // premier verset après la lecture de la nuit
  const [, pas0] = UNITES[nuit.qu], B = DEB[nuit.qu === 'p' ? 'p' : 'r']; let e = nuit.qu === 'v' ? i + nuit.qn : B[rangDe(B, i) - 1 + pas0 * nuit.qn] ?? FIN;
  e = Math.min(FIN, Math.max(e, i + parts)); if (FIN - e < Math.max(parts, (e - i) * .34)) e = FIN; return e;
}
function decoupe(i, e, n) { // n parts proches en nombre de mots, sans couper un verset ; de préférence à la fin d'une sourate ou d'un quart
  const { base, w } = suivi(), out = []; n = Math.min(n, e - i); const part = (w[e] - w[i]) / n; let d = i;
  for (let k = 1; k < n; k++) { const but = w[i] + part * k; let best = d + 1, bs = 1e9; for (let c = d + 1; c <= e - (n - k); c++) { const x = Math.abs(w[c] - but) / part - (base.includes(c) ? .22 : DEB.r.includes(c) ? .12 : 0); if (x < bs) { bs = x; best = c; } if (w[c] > but + part) break; } out.push([d, best]); d = best; }
  out.push([d, e]); return out;
}
const passage = (i, e) => { const o = []; while (i < e) { const [s, a] = vers(i), b = Math.min(nv(s), a + e - i - 1); o.push([s, a, b]); i += b - a + 1; } return [...o[0], 0, ...(o.length > 1 ? [o.slice(1)] : [])]; };
// Sourate choisie : entière dans chaque rakʿa si on le demande, ou si elle est trop courte pour être partagée
const entiere = n => nv(nuit.quoi) < n || (nuit.ent ?? nv(nuit.quoi) < 3 * n), dirige = () => 2 * nuit.np - (nuit.leg ? 2 : 0);
function neuve() { // programme de la prochaine nuit, à partir de l'endroit où l'on s'est arrêté
  const n = 2 * nuit.np, fixe = Array.from({ length: n }, (_, k) => nuit.libre[k] || (nuit.leg && k < 2 ? [[113, 1, 5], [114, 1, 6]][k] : null)), parts = fixe.filter(x => !x).length;
  if (nuit.ici < 7 || nuit.ici >= FIN) nuit.ici = 7; // Al-Fatiha est déjà récitée dans chaque rakʿa
  if (nuit.quoi) { // une sourate choisie : sorte 3, donc la lecture suivie n'avance pas
    const s = nuit.quoi, i = gi(s, 1), D = parts && !entiere(parts) ? decoupe(i, i + nv(s), parts).map(x => passage(...x)) : [];
    nuit.prog = fixe.map(x => [...(x || D.shift() || [s, 1, nv(s)]).slice(0, 3), 3]).concat(nuit.sw ? nuit.fins.map(x => [...x]) : []); nuit.fait = nuit.pos = 0; edite = -1; return nSave();
  }
  const P = parts ? decoupe(nuit.ici, finPortion(nuit.ici, parts), parts).map(x => passage(...x)) : [];
  nuit.prog = fixe.map(x => x ? [...x.slice(0, 3), 3] : P.shift() || [112, 1, 4, 3]).concat(nuit.sw ? nuit.fins.map(x => [...x]) : []); nuit.fait = nuit.pos = 0; edite = -1; nSave();
}
function nuits() { let i = nuit.ici, n = 0; const parts = nuit.prog.filter(p => !p[3]).length; if (!parts) return 0; while (i < FIN && n < 7000) { i = finPortion(i, parts); n++; } return n; }
const ouEn = i => { const [s, a] = vers(i), r = rangDe(DEB.r, i); return `page ${rangDe(DEB.p, i)}, juzʾ ${Math.ceil(r / 8)}, ḥizb ${Math.ceil(r / 4)}`; };
const optS = v => S.map((s, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>${i + 1}. ${esc(s[1])}</option>`).join('');
const optV = (o, v) => o.map(([x, t]) => `<option value="${x}"${String(x) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
const SUNNA = [
  ['Deux par deux, puis un witr d’une rakʿa', 'La prière de nuit se fait par deux rakʿât. Quand on craint l’arrivée de l’aube, on termine par une seule rakʿa.', 'Al-Bukhârî 990', 'https://sunnah.com/bukhari:990'],
  ['Onze rakʿât', 'ʿÂʾisha rapporte que le Prophète ﷺ priait onze rakʿât la nuit. C’est le total de 4 prières de 2, du shafʿ et du witr.', 'Al-Bukhârî 994', 'https://sunnah.com/bukhari:994'],
  ['Commencer par deux rakʿât légères', 'Celui qui se lève la nuit commence par deux rakʿât courtes. Le hadith ne fixe pas de sourate.', 'Muslim 768', 'https://sunnah.com/muslim:768'],
  ['Au réveil, avant de prier', 'Le Prophète ﷺ récitait les dix derniers versets d’Âl ʿImrân, puis faisait ses ablutions et priait.', 'Al-Bukhârî 183', 'https://sunnah.com/bukhari:183'],
  ['Shafʿ et witr', 'Dans le witr, il récitait Al-Aʿlâ, Al-Kâfirûn et Al-Ikhlâṣ. Elles sont placées ici dans cet ordre : deux pour le shafʿ, une pour le witr.', 'An-Nasâʾî 1730', 'https://sunnah.com/nasai:1730'],
  ['Réciter posément', 'Il glorifiait Allah aux versets de glorification, demandait aux versets de demande et cherchait refuge aux versets de refuge.', 'Muslim 772', 'https://sunnah.com/muslim:772'],
  ['Pas tout le Coran en moins de trois jours', 'Celui qui le récite en moins de trois jours ne le comprend pas.', 'Abû Dâwûd 1394', 'https://sunnah.com/abudawud:1394']];
// Réglages : la même fenêtre depuis tous les onglets
function peindreRegl() {
  const th = vue === 'nuit' ? nuit.th : pref.th || document.documentElement.dataset.c, act = document.activeElement?.id;
  $('reglc').innerHTML = `<h2>Couleurs</h2><p class="src np0">Les mêmes dans toute l’appli.</p><div class="nt5" role="group" aria-label="Couleurs">${Object.entries(THEMES).map(([k, [t, c, f]]) => `<button data-n="th" data-i="${k}" aria-pressed="${th === k}"><i lang="ar" style="color:${c || nuit.ct};background:${f || nuit.cf}">ٱللَّهُ</i>${t}</button>`).join('')}</div>
${th === 'perso' ? `<div class="nf"><label>Couleur du texte<input id="nr-ct" type="color" value="${nuit.ct}"></label><label>Couleur du fond<input id="nr-cf" type="color" value="${nuit.cf}"></label></div>` : ''}
<h2>Lecture plein écran</h2><div class="nm" role="group" aria-label="Affichage">${Object.entries(MODES).map(([m, [t, d]]) => `<button data-n="mode" data-i="${m}" aria-pressed="${nuit.mode === m}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
${nuit.mode === 'defile' ? `<h3 class="sst">Qui fait avancer le texte ?</h3><div class="ns" role="group" aria-label="Qui fait avancer le texte">${[[1, 'Il avance tout seul'], [0, 'Moi, avec le doigt']].map(([v, t]) => `<button data-n="auto" data-i="${v}" aria-pressed="${+nuit.auto === v}">${t}</button>`).join('')}</div>` : ''}
<h3 class="sst">Autres réglages</h3><div class="nf"><label>Votre vitesse de lecture<select id="nr-wpm">${optV([30, 35, 40, 45, 50, 55, 60, 70, 80, 90, 100, 120].map(x => [x, x + ' mots par minute']), nuit.wpm)}</select></label><label>Al-Fatiha<select id="nr-fat">${optV([[0, 'non affichée'], [1, 'affichée avant chaque passage']], +nuit.fat)}</select></label><label>Barre « combien il reste »<select id="nr-barre">${optV([[1, 'affichée'], [0, 'masquée']], +nuit.barre)}</select></label><label>Couleurs de tajwid<select id="nr-tj">${optV([[1, 'affichées'], [0, 'masquées']], +nuit.tj)}</select></label><label>Traduction sous les mots<select id="nr-tr">${optV([[1, 'affichée'], [0, 'masquée']], +nuit.tr)}</select></label><label>Télécommande : flèche qui avance<select id="nr-inv">${optV([[0, 'droite'], [1, 'gauche']], +nuit.inv)}</select></label></div>
<p class="src">Une télécommande ou une pédale Bluetooth qui tourne les pages fonctionne comme un clavier : elle avance ou recule, et met en pause le défilement. ${navigator.wakeLock ? 'L’écran reste allumé pendant la lecture.' : 'Ce navigateur ne sait pas garder l’écran allumé : réglez la mise en veille de l’appareil sur « jamais » avant de commencer.'}</p>`;
  if (act && $(act)) $(act).focus();
}
function ecran(th) { // couleurs des pages ; la lecture plein écran a les siennes, choisies en même temps
  const r = document.documentElement, p = th === 'perso', m = (v, n) => `color-mix(in srgb,${nuit.ct} ${n}%,${nuit.cf})`; r.dataset.c = p ? clair(nuit.cf) ? 'blanc' : 'nuit' : th;
  for (const [v, x] of [['--ink', nuit.ct], ['--bg', nuit.cf], ['--soft', m(0, 9)], ['--line', m(0, 24)], ['--mut', m(0, 72)]]) p ? r.style.setProperty(v, x) : r.style.removeProperty(v);
}
function choisir(th) { pref.th = nuit.th = th; save(); nSave(); ecran(th); teinte(); }
$('b-reg').onclick = () => { peindreRegl(); $('regl').showModal(); $('regl').scrollTop = 0; };
let saisie = ''; // zone ouverte sous les profils : '' rien, '+' ajout, 'nom' modification, 'sup' confirmation de suppression
function changeProfil(id) { // les couleurs sont celles de toute l'appli : elles ne changent pas avec la personne
  const { th, ct, cf } = nuit; for (const k in nuit) delete nuit[k]; profils.actif = id; Object.assign(nuit, neufN(), store.get(cleP(id), {}), { th, ct, cf }); store.set('profils', profils); edite = -1; saisie = '';
}
function zoneProfils() {
  const nom = esc(profil().nom), champ = (v, t) => `<form class="pz" id="pf-f"><label>Prénom<input id="pf-n" maxlength="24" autocomplete="off" value="${v}"></label><button class="btn">${t}</button><button type="button" class="btn s" data-n="pf" data-i="">Annuler</button>${saisie === 'nom' && profils.liste.length > 1 ? '<button type="button" class="btn s" data-n="pf" data-i="sup">Supprimer ce profil</button>' : ''}</form>`;
  return `<section class="pf" aria-label="Profils"><h2>Qui lit ?</h2><div class="pfl">${profils.liste.map(x => { const on = x.id === profils.actif, [s, a] = vers(on ? nuit.ici : store.get(cleP(x.id), {}).ici ?? neufN().ici); return `<button data-n="qui" data-i="${esc(x.id)}" aria-pressed="${on}"><b>${esc(x.nom)}</b><small>${nomS(s)}, verset ${a}</small></button>`; }).join('')}<button class="plus" data-n="pf" data-i="+">+ Ajouter une personne</button></div>${saisie === '+' ? champ('', 'Ajouter') : saisie === 'nom' ? champ(nom, 'Enregistrer') : saisie === 'sup' ? `<div class="pz" role="alert"><p>Supprimer le profil « ${nom} » et son suivi ? On ne pourra pas le récupérer.</p><button class="btn" data-n="pf-sup">Supprimer</button><button class="btn s" data-n="pf" data-i="">Garder</button></div>` : `<button class="lk" data-n="pf" data-i="nom">Modifier le profil « ${nom} »</button>`}</section>`;
}
function envoiProfil(e) {
  if (e.target.id !== 'pf-f') return; e.preventDefault(); const nom = $('pf-n').value.trim().slice(0, 24); if (!nom) return $('pf-n').focus();
  if (saisie === 'nom') { profil().nom = nom; store.set('profils', profils); saisie = ''; } else { nSave(); const id = Date.now().toString(36); profils.liste.push({ id, nom }); changeProfil(id); }
  refaire(); document.querySelector('[data-n=qui][aria-pressed=true]').focus();
}
function pageNuit() {
  if (!nuit.sansF) { nuit.sansF = 1; nuit.fat = false; nSave(); } // seul le passage choisi s'affiche ; Al-Fatiha seulement si on la demande
  if (nuit.v !== 2) { const f = (nuit.prog || []).filter(p => p[3] === 1 || p[3] === 2); if (f.length === 3) nuit.fins = f.map((p, i) => [p[0], p[1], p[2], [2, 2, 1][i]]); nuit.v = 2; neuve(); }
  if (!nuit.prog.length || nuit.fait >= nuit.prog.length || nuit.fait && Date.now() - nuit.quand > 8 * 36e5) neuve();
  const P = nuit.prog, tot = Math.max(1, Math.round(P.reduce((n, p) => n + dureeX(p), 0))), act = document.activeElement?.id, [cs, ca] = vers(nuit.ici), U = UNITES[nuit.qu], nn = nuits(), fdate = new Date(Date.now() + (nn - 1) * 864e5).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const K = P.filter(p => !p[3]), der = K.length ? segs(K.at(-1)).at(-1) : null, REP = { s: 'sourate et verset', p: 'page', j: 'juzʾ', h: 'ḥizb', r: 'quart de ḥizb' }, r = rangDe(DEB.r, nuit.ici), val = { p: rangDe(DEB.p, nuit.ici), j: Math.ceil(r / 8), h: Math.ceil(r / 4), r }[nuit.rep], mx = { p: 604, j: 30, h: 60, r: 240 }[nuit.rep];
  $('page').innerHTML = `<h1>Tahajjud</h1><p class="intro">Chaque nuit, l’appli reprend le Coran là où vous vous êtes arrêté, jusqu’à la fin.</p>${zoneProfils()}<section class="quoi" aria-label="Que lire"><h2>Que lire cette nuit ?</h2><div class="ns" role="group" aria-label="Que lire">${[['c', 'La suite du Coran'], ['s', 'Une sourate au choix']].map(([v, t]) => `<button data-n="quoi" data-i="${v}" aria-pressed="${(v === 's') === !!nuit.quoi}">${t}</button>`).join('')}</div>${nuit.quoi ? `<div class="nf"><label>Sourate<select id="nc-s">${optS(nuit.quoi).replace(/^<option.*?<\/option>/, '')}</select></label>${dirige() && nv(nuit.quoi) >= dirige() ? `<label>Dans la prière<select id="nc-e">${optV([[0, `répartie sur les ${dirige()} rakʿât`], [1, 'entière dans chaque rakʿa']], +entiere(dirige()))}</select></label>` : ''}</div><p class="src np0">Votre lecture suivie du Coran n’avance pas pendant ce temps. Pour mettre une autre sourate dans une seule rakʿa, touchez sa ligne ci-dessous.</p>` : ''}</section><button class="btn s" id="nreg" onclick="document.getElementById('b-reg').click()">Réglages : ${MODES[nuit.mode][0].toLowerCase()}, couleurs, vitesse…</button>
<div class="nu"><section><div class="nt"><h2>Programme de la nuit</h2><span>${P.length} rakʿât, environ ${tot} min à ${nuit.wpm} mots par minute</span></div>
<ol class="np">${P.map((p, i) => { const j = sajda(p), m = p[3] === 3 && !(nuit.quoi && !nuit.libre[i] && !(nuit.leg && i < 2)); return `<li${i < nuit.fait ? ' class="fait"' : ''}><button class="nl" data-n="edit" data-i="${i}" aria-expanded="${edite === i}"><span class="nk">${nomC(i)}</span><span><b>${nomP(p)}</b><small>${plage(p)}${j ? `, prosternation ${j}` : ''}${m ? ', choisi à part' : ''}${i < nuit.fait ? ', lu' : ''}</small></span><i lang="ar" dir="rtl">${esc(S[p[0] - 1][0])}</i><span>${duree(p)} min</span></button>${edite === i ? `<div class="ne"><label>Sourate<select id="ne-s">${optS(p[0])}</select></label><label>Du verset<input id="ne-a" type="number" inputmode="numeric" min="1" max="${nv(p[0])}" value="${p[1]}"></label><label>Au verset<input id="ne-b" type="number" inputmode="numeric" min="1" max="${nv(p[0])}" value="${p[2]}"></label>${nuit.libre[i] ? `<button class="btn s" data-n="suivi">Remettre la ${nuit.quoi ? 'sourate choisie' : 'suite du Coran'}</button>` : ''}<button class="btn" data-n="ok">Terminé</button></div>${sorte(p) || nuit.quoi ? '' : '<p class="src np0">Si vous changez ce passage, la lecture du Coran se répartit sur les autres rakʿât.</p>'}` : ''}</li>`; }).join('')}</ol>
<div class="row nd">${nuit.pos > 0 ? `<button class="btn" data-n="rep">Reprendre : ${nomK(nuit.pos)}</button><button class="btn s" data-n="go">Relire depuis le début</button><button class="btn s" data-n="neuve">Nouvelle nuit à partir d’ici</button>` : '<button class="btn" data-n="go">Commencer la lecture</button>'}</div></section>
<section><h2>${profils.liste.length > 1 ? `Lecture du Coran : ${esc(profil().nom)}` : 'Votre lecture du Coran'}</h2><p class="ici">Vous en êtes à <b>${nomS(cs)}, verset ${ca}</b> (${ouEn(nuit.ici)}).${nuit.tours ? ` Coran terminé ${nuit.tours} fois.` : ''}</p><div class="nav1" role="img" aria-label="${Math.round(100 * nuit.ici / FIN)} % du Coran"><i style="width:${100 * nuit.ici / FIN}%"></i></div>
<div class="nf"><label>Choisir le point de départ par<select id="nd-r">${optV(Object.entries(REP), nuit.rep)}</select></label>${nuit.rep === 's' ? `<label>Sourate<select id="nd-s">${optS(cs)}</select></label><label>Verset<input id="nd-a" type="number" inputmode="numeric" min="1" max="${nv(cs)}" value="${ca}"></label>` : `<label>Numéro, de 1 à ${mx}<input id="nd-x" type="number" inputmode="numeric" min="1" max="${mx}" value="${val}"></label>`}</div>
<h2>Chaque nuit</h2><div class="nf"><label>Prières de 2 rakʿât<select id="nq-np">${optV([1, 2, 3, 4, 5, 6].map(x => [x, `${x} (${2 * x} rakʿât)`]), nuit.np)}</select></label><label>Shafʿ et witr ensuite<select id="nq-sw">${optV([[1, 'oui, 3 rakʿât'], [0, 'non, déjà priés']], +nuit.sw)}</select></label>${nuit.quoi ? '' : `<label>Quantité à lire<input id="nq-qn" type="number" inputmode="numeric" min="1" max="${U[2]}" value="${nuit.qn}"></label><label>en<select id="nq-qu">${optV(Object.entries(UNITES).map(([k, x]) => [k, x[0]]), nuit.qu)}</select></label>`}<label>Deux premières rakʿât<select id="nq-leg">${optV([[0, 'comme les autres'], [1, 'légères (sunna)']], +nuit.leg)}</select></label></div>
${der ? `<p class="bilan">Cette nuit, vous lisez jusqu’à <b>${nomS(der[0])}, verset ${der[2]}</b>. ${nn === 1 ? 'Vous terminez le Coran cette nuit.' : `À ce rythme, vous terminez le Coran en <b>${nn} nuits</b>, vers le ${fdate}.`}</p>` : nuit.quoi ? `<p class="bilan">Cette nuit, vous lisez <b>${nomS(nuit.quoi)}</b>. Votre lecture suivie reprendra ensuite à ${nomS(cs)}, verset ${ca}.</p>` : '<p class="bilan">Tous les passages sont choisis à part : la lecture du Coran n’avance pas.</p>'}
<details class="sun"><summary>Ce que rapporte la sunna</summary><ul>${SUNNA.map(([t, d, ref, u]) => `<li><b>${t}</b><span>${d} <a href="${u}" target="_blank" rel="noopener">${ref}</a></span></li>`).join('')}</ul></details>
<p class="src">Version du %%VERSION%%</p></section></div>`;
  if (act && $(act)) $(act).focus();
}
const clicN = e => {
  const b = e.target.closest('[data-n]'); if (!b) return; const i = b.dataset.i, P = nuit.prog; let foc;
  switch (b.dataset.n) {
    case 'edit': edite = edite === +i ? -1 : +i; foc = `[data-n=edit][data-i="${i}"]`; break;
    case 'ok': foc = `[data-n=edit][data-i="${edite}"]`; edite = -1; break;
    case 'suivi': { const k = edite; delete nuit.libre[k]; neuve(); foc = `[data-n=edit][data-i="${k}"]`; break; }
    case 'quoi': { const s = i === 's'; if (s !== !!nuit.quoi) { nuit.quoi = s ? nuit.qd : 0; [nuit.libre, nuit.libre2] = [nuit.libre2, nuit.libre]; neuve(); } foc = `[data-n=quoi][data-i="${i}"]`; break; }
    case 'neuve': neuve(); foc = '[data-n=go]'; break;
    case 'th': choisir(i); foc = `[data-n=th][data-i="${i}"]`; break;
    case 'auto': nuit.auto = i === '1'; foc = `[data-n=auto][data-i="${i}"]`; break;
    case 'mode': nuit.mode = i; foc = `[data-n=mode][data-i="${i}"]`; break;
    case 'qui': if (i !== profils.actif) { nSave(); changeProfil(i); } foc = '[data-n=qui][aria-pressed=true]'; break;
    case 'pf': saisie = i; foc = i === '+' || i === 'nom' ? '#pf-n' : i ? '[data-n=pf][data-i=""]' : '[data-n=qui][aria-pressed=true]'; break;
    case 'pf-sup': { const id = profils.actif; if (profils.liste.length < 2) return; profils.liste = profils.liste.filter(x => x.id !== id); try { localStorage.removeItem('coran.' + cleP(id)); } catch {} changeProfil(profils.liste[0].id); foc = '[data-n=qui][aria-pressed=true]'; break; }
    case 'go': return lireNuit(0);
    case 'rep': return lireNuit(nuit.pos);
  }
  refaire(); foc && document.querySelector(foc)?.focus();
};
const refaire = () => { nSave(); if (vue === 'nuit') pageNuit(); if ($('regl').open) peindreRegl(); };
const chgN = e => {
  const t = e.target, v = t.value, p = nuit.prog[edite], borne = (x, m) => Math.min(Math.max(1, Math.round(+x) || 1), m); if (!/^n[cedqr]-/.test(t.id)) return;
  if (t.id.startsWith('ne')) {
    let [s, a, b] = p; if (t.id === 'ne-s') { s = +v; a = 1; b = 1; while (b < nv(s) && mots(s, 1, b) < 200) b++; if (nv(s) - b < 4) b = nv(s); } else if (t.id === 'ne-a') { a = borne(v, nv(s)); b = Math.max(a, b); } else { b = borne(v, nv(s)); a = Math.min(a, b); }
    const k = edite; if (sorte(p)) nuit.fins[k - 2 * nuit.np] = [s, a, b, p[3]]; else nuit.libre[k] = [s, a, b]; neuve(); edite = k;
  } else if (t.id === 'nc-s') { nuit.quoi = nuit.qd = +v; nuit.ent = null; nuit.libre = {}; neuve(); }
  else if (t.id === 'nc-e') { nuit.ent = v === '1'; neuve(); }
  else if (t.id === 'nd-r') nuit.rep = v;
  else if (t.id.startsWith('nd')) { nuit.ici = t.id === 'nd-s' ? gi(+v, 1) : t.id === 'nd-a' ? gi(+$('nd-s').value, borne(v, nv(+$('nd-s').value))) : nuit.rep === 'p' ? DEB.p[borne(v, 604) - 1] : DEB.r[(borne(v, { j: 30, h: 60, r: 240 }[nuit.rep]) - 1) * { j: 8, h: 4, r: 1 }[nuit.rep]]; neuve(); }
  else if (t.id.startsWith('nq')) { const k = t.id.slice(3); if (k === 'qu') { nuit.qu = v; nuit.qn = UNITES[v][3]; } else if (k === 'qn') nuit.qn = borne(v, UNITES[nuit.qu][2]); else nuit[k] = k === 'np' ? +v : v === '1'; if (k === 'np') for (const x in nuit.libre) if (x >= 2 * nuit.np) delete nuit.libre[x]; neuve(); }
  else { const k = { wpm: 'wpm', fat: 'fat', barre: 'barre', tr: 'tr', tj: 'tj', inv: 'inv', ct: 'ct', cf: 'cf' }[t.id.slice(3)]; nuit[k] = /^(fat|barre|tr|tj|inv)$/.test(k) ? v === '1' : /^c/.test(k) ? v : +v; }
  if (/^nr-c/.test(t.id)) choisir('perso'); refaire();
};
$('page').addEventListener('submit', envoiProfil);
for (const z of ['page', 'regl']) { $(z).addEventListener('click', clicN); $(z).addEventListener('change', chgN); }

// Pages du mushaf : mots et lignes
let MU = null;
async function mushaf() {
  if (MU) return MU; const L = await load('d-mushaf'), V = [], pg = {}; let w = 0;
  S.forEach((s, i) => s[4].forEach((v, j) => { V.push([w, i + 1, j + 1]); w += v[0]; }));
  let c = 0, vi = 0; const pages = L.map((l, p) => { const o = []; for (let i = 0; i < l.length; i += 2) { const ws = []; for (let n = 0; n < l[i + 1]; n++, c++) { while (vi + 1 < V.length && V[vi + 1][0] <= c) vi++; const [d, s, a] = V[vi]; ws.push([s, a, c - d]); pg[s + ':' + a] ||= p + 1; } o.push([l[i], ws]); } return o; });
  return MU = { pages, pg };
}
function lignes(p) { // 15 lignes : mots, nom de sourate ou basmala
  const at = Object.fromEntries(MU.pages[p - 1]), out = [], n = p < 3 ? 8 : 15, next = MU.pages[p]?.[0]?.[1][0];
  const deb = l => { for (let x = l + 1; x <= l + 2; x++) if (at[x]) { const [s, a, k] = at[x][0]; return a === 1 && !k ? [s, x - l] : null; } return null; };
  for (let l = 1; l <= n; l++) { if (at[l]) { out.push(at[l]); continue; } const d = deb(l); if (d) out.push(d[1] === 2 || d[0] === 9 || d[0] === 1 ? { nom: d[0] } : { bas: d[0] }); else if (l === n && next && next[1] === 1) out.push({ nom: next[0] }); }
  return out;
}

// Lecture plein écran
const N = { on: false }, X = $('nuit'), motT = (t, s, a, k) => `<span class="mt" data-r="${s}:${a}:${k}">${esc(t)}</span>`, BAS = () => { const x = affiche(brut(1, 0)); return x.t.map((t, k) => motT(t, 1, 0, k) + (k < x.t.length - 1 ? x.s[k] : '')).join(''); };
// Mots i à j d'un verset ; le sens de chaque mot est dessous, visible seulement si « Traduction » est active
const motsV = (s, a, i = 0, j = 1e4, fin = true) => { const v = brut(s, a), x = affiche(v), w = x.t; return w.slice(i, j).map((t, k) => `<span class="mo">${v.brut ? esc(t) : motT(t, s, a, i + k)}${fin && i + k === w.length - 1 ? numero(x.f) : ''}<small lang="fr" dir="ltr">${esc(v.brut ? '' : v[3][i + k] || '')}</small></span>${x.s[i + k]}`).join(''); }, BASV = () => motsV(1, 0, 0, 4, false);
const blocs = k => (nuit.fat && !N.sauve ? [[1, 1, 7]] : []).concat(segs(nuit.prog[k]));
async function veille(on) { try { if (on) { if (navigator.wakeLock && !N.wl) { N.wl = await navigator.wakeLock.request('screen'); N.wl.addEventListener('release', () => { N.wl = null; }); if (!N.on) N.wl.release(); } } else if (N.wl) await N.wl.release(); } catch { N.wl = null; } }
document.addEventListener('visibilitychange', () => { if (N.on && !document.hidden) veille(true); });
// Depuis l'onglet Lecture : la sourate affichée, sans toucher au programme du tahajjud
function lireLibre() { N.sauve = Object.fromEntries(['prog', 'fait', 'pos', 'ici', 'tours', 'quand'].map(k => [k, nuit[k]])); nuit.prog = [[pref.s, pref.a, nv(pref.s), 3]]; nuit.fait = nuit.pos = 0; lireNuit(0); }
$('plein').onclick = lireLibre;
const versetVu = () => { const [s, a, b] = nuit.prog[0]; try { return Math.min(b, N.ecran === 'defile' ? a + rangDe(N.ov[0], haut() + N.y0) : N.ecran === 'page' ? MU.pages[N.pp[N.i][0] - 1].flatMap(l => l[1]).find(x => x[0] === s && x[1] >= a)[1] : N.vs[N.i][1] || a); } catch { return a; } };
async function lireNuit(k) {
  stop(); N.on = true; N.recu = false; try { if (!history.state?.nuit) history.pushState({ nuit: 1 }, ''); } catch {} N.khatma = false; N.foc = scrollY; X.hidden = false; N.fini = false; theme(); document.documentElement.style.overflow = 'hidden';
  try { X.requestFullscreen?.().catch(() => {}); } catch {} veille(true);
  X.innerHTML = `<div class="nh"><button data-q="quit" class="f">← Menu</button></div><div class="nz ni"><p role="status">Réception du texte…</p></div>`;
  await mushaf(); const P = nuit.prog.flatMap(segs), D = new Set([1, ...P.map(x => x[0])]); if (nuit.mode === 'page') for (const [s, a, b] of P) for (let p = MU.pg[s + ':' + a]; p <= MU.pg[s + ':' + b]; p++) MU.pages[p - 1].forEach(l => l[1].forEach(x => D.add(x[0])));
  try { await Promise.all([...D].map(sourate)); } catch { if (N.on) { X.querySelector('.nz').innerHTML = `<h2>Pas de connexion</h2><p>${HORS}</p><button class="btn">Réessayer</button>`; X.querySelector('.nz button').onclick = () => lireNuit(k); } return; }
  await Promise.all([document.fonts.load('40px "Hafs"'), document.fonts.load('40px "Amiri Quran"')]); if (N.on) { N.recu = true; rakaa(k); }
}
// Le bouton « retour » de la tablette ramène aussi au menu
addEventListener('popstate', () => quitter(true));
function quitter(r) { if (!N.on) return; const vu = N.sauve ? versetVu() : 0; N.on = false; if (r !== true) try { if (history.state?.nuit) history.back(); } catch {} arret(); clearTimeout(N.sc); if (!N.fini && !vu) { if (N.ecran === 'defile') pose(); else if (N.bout && performance.now() - N.quand > 20000) marque(N.k); } veille(false); try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} X.hidden = true; X.innerHTML = ''; document.documentElement.style.overflow = ''; if (vu) { Object.assign(nuit, N.sauve); N.sauve = null; nSave(); show(pref.s, vu); return; } nSave(); pageNuit(); scrollTo(0, N.foc); $('page').querySelector('[data-n=rep],[data-n=go]')?.focus(); }
const cadre = (droite, corps, bas) => { X.innerHTML = `<div class="nh"><button data-q="quit" class="f">← Menu</button><span class="nlieu">${nomK(N.k)}</span><span id="nd">${droite}</span>${N.ecran === 'page' ? '' : `<button data-q="trad" aria-pressed="${nuit.tr}">Traduction</button>`}<button data-q="tajwid" aria-pressed="${nuit.tj}">Tajwid</button><button data-q="coul">Couleurs</button>${nuit.barre ? '<div class="rst"><div class="nj"><i id="nrb"></i></div><span id="nrt"></span></div>' : ''}</div>${corps}<div class="nb">${bas}</div>`; };
// Couleurs de tajwid : les mêmes mots déjà coloriés par la source qu'en Lecture (colorier), posés une fois le texte reçu affiché et contrôlé
const suitesT = z => { const G = []; z.querySelectorAll('[data-r]').forEach(e => { const [s, a, k] = e.dataset.r.split(':').map(Number), g = G.at(-1); g && g.s === s && g.a === a && g.k + g.E.length === k ? g.E.push(e) : G.push({ s, a, k, E: [e] }); }); return G; };
const recevoirT = async (s, a, k = 0, n = 1e4) => { const M = await motsColories(s, a || 1); await Promise.all([...new Set(M.slice(k, k + n).map(m => m.p))].map(police)); };
async function teindre() {
  const tour = N.tour = (N.tour || 0) + 1, z = $('nz'); if (!nuit.tj || !z) return; const S1 = N.ecran === 'defile' ? [...z.querySelectorAll('section')] : [z];
  for (const L of N.ecran === 'defile' ? [[S1[N.k]], S1] : [S1]) { // le passage en cours d'abord, puis toute la nuit
    const G = L.flatMap(suitesT); await Promise.allSettled(G.map(g => recevoirT(g.s, g.a, g.k, g.E.length))); if (tour !== N.tour || !N.on || !z.isConnected) return;
    await surPlace(() => Promise.all(G.map(g => colorier(g.E, g.s, g.a, g.k, false, () => nuit.tj))));
  }
}
async function surPlace(f) { // les mots coloriés n'ont pas la même largeur : on remesure, sans perdre l'endroit où l'on lit
  const z = $('nz');
  if (N.ecran === 'defile') { figer(); const y = haut(), M = N.om.flat(), i = rangDe(M, y + N.y0), r = y === N.dep[N.k] ? { d: N.k } : arrive() || i >= M.length ? { s: N.k } : { i }; await f(); caleDefile(r); if ('i' in r) { z.scrollTop = N.om.flat()[i] - M[i] + y; suivreD(); resteD(); } }
  else if (N.ecran === 'page') { const y = z.scrollTop; await f(); calePage(); z.scrollTop = y; }
  else { await f(); const m = z.firstChild; for (let fs = parseFloat(m.style.fontSize); z.scrollHeight > z.clientHeight + 1 && fs > 20;) m.style.fontSize = (fs *= .96) + 'px'; }
}
function tajwid() { nuit.tj = !nuit.tj; nSave(); X.querySelector('[data-q=tajwid]').setAttribute('aria-pressed', nuit.tj); if (nuit.tj) return teindre(); N.tour++; N.ecran === 'grand' ? vGrand() : surPlace(() => X.querySelectorAll('.gy').forEach(enTexte)); }
function rakaa(k, bout) { // bout : ouvrir la rakʿa sur sa dernière page ou son dernier verset
  clearTimeout(N.sc); arret(); X.classList.remove('fp'); N.k = k; nuit.pos = k; nSave(); N.fini = false; N.ecran = nuit.mode; N.i = 0;
  if (nuit.tj && nuit.mode !== 'defile') for (const [s, a, b] of blocs(k)) for (let i = a; i <= b; i++) recevoirT(s, i).catch(() => {});
  if (nuit.mode === 'page') { N.pp = [...(nuit.fat && !N.sauve ? [[[1, 1, 7]]] : []), segs(nuit.prog[k])].flatMap(G => { const o = [], d = G[0], f = G.at(-1), z = MU.pg[f[0] + ':' + f[2]]; for (let p = MU.pg[d[0] + ':' + d[1]]; p <= z; p++) o.push([p, G]); return o; }); if (bout) N.i = N.pp.length - 1; vPage(); }
  else if (nuit.mode === 'defile') vDefile(bout); else { N.vs = blocs(k).flatMap(b => { const o = []; if (b[1] === 1 && b[0] !== 1 && b[0] !== 9) o.push([b[0], 0]); for (let a = b[1]; a <= b[2]; a++) o.push([b[0], a]); return o; }); N.c = 0; if (bout) { N.i = N.vs.length - 1; N.c = -1; } vGrand(); }
}
const derniere = () => N.k === nuit.prog.length - 1, apres = () => derniere() ? 'Terminer' : 'Passage suivant';
const titreP = () => { const p = nuit.prog[N.k]; return `${nomP(p)}, ${plage(p)}`; };
// Combien il reste avant de s'incliner : versets et temps, Al-Fatiha comprise
function reste(mr, vr, tot) { const t = $('nrt'); if (!t) return; const min = mr / nuit.wpm; $('nrb').style.width = 100 * (1 - mr / tot) + '%'; t.textContent = vr ? `Encore ${vr} verset${vr > 1 ? 's' : ''}, ${min < 1 ? 'moins d’une minute' : `environ ${Math.round(min)} min`}` : 'Dernier verset lu'; }
const resteD = () => { if (!$('nrt') || !N.om) return; const k = N.k, y = haut() + N.y0, B = N.om[k], V = N.ov[k]; if (arrive()) { $('nrb').style.width = '100%'; $('nrt').textContent = 'Fin du passage'; } else reste(B.length - rangDe(B, y), V.length - rangDe(V, y), B.length); };
// 1. page du mushaf
function vPage() {
  const [p, G] = N.pp[N.i], dans = (s, a) => G.some(b => s === b[0] && a >= b[1] && a <= b[2]), debut = s => G.some(b => b[0] === s && b[1] === 1), LG = lignes(p), t0 = LG.filter(Array.isArray).flat().find(([s, a]) => dans(s, a))[0], der = G.at(-1);
  cadre(`${nomS(t0)}, page ${p}`, `<div class="nz pm" id="nz" tabindex="-1"><div class="pmi" lang="ar" dir="rtl">${LG.map(l => l.nom ? `<div class="pl0 cn${debut(l.nom) ? '' : ' off'}"><span>سُورَةُ ${esc(S[l.nom - 1][0])}</span></div>` : l.bas ? `<div class="pl0 cc${debut(l.bas) ? '' : ' off'}"><span>${BAS(l.bas)}</span></div>` : `<div class="pl0 l">${l.map(([s, a, k], i) => { const x = affiche(brut(s, a)), suite = i && k && !x.s[k - 1]; return `${suite ? '' : `<span${dans(s, a) ? '' : ' class="off"'}>`}${x.t[k] ? motT(x.t[k], s, a, k) : ''}${k === x.t.length - 1 ? numero(x.f) : ''}${i < l.length - 1 && k < x.t.length - 1 && !x.s[k] ? '' : '</span>'}`; }).join('')}</div>`).join('')}</div></div>`,
    `<button data-q="av">${N.i < N.pp.length - 1 ? 'Page suivante' : apres()}</button><span>${G[0][0] === 1 && nuit.fat && N.i === 0 ? 'Ensuite : ' + titreP() : `Jusqu’${G.length > 1 ? `à ${nomS(der[0])}, verset ${der[2]}` : `au verset ${der[2]}`}`}</span><button data-q="re"${N.i || N.k ? '' : ' disabled'}>Page précédente</button>`);
  { const W = LG.filter(Array.isArray).flat(), nu = t => t.replace(/\s/g, ''), lu = nu([...X.querySelectorAll('.pl0.l')].map(e => e.textContent).join('')), rc = nu([...new Set(W.map(w => w[0] + ':' + w[1]))].map(r => { const [s, a] = r.split(':'); return brut(+s, +a)[5]; }).join('')); if (rc !== lu) { const vu = new Set(); [...X.querySelector('.pmi').children].forEach((e, i) => { if (!Array.isArray(LG[i])) return; e.innerHTML = '<span></span>'; e.firstChild.textContent = LG[i].map(w => w[0] + ':' + w[1]).filter(r => !vu.has(r) && vu.add(r)).map(r => recuDe(...r.split(':').map(Number))).join(' '); if (!e.textContent) e.hidden = true; }); }
    X.querySelectorAll('.pl0.cc:not(.l) > span').forEach(e => { if (e.textContent !== recuDe(1, 0)) e.textContent = recuDe(1, 0); }); }
  N.quand = performance.now(); N.bout = N.i === N.pp.length - 1; if (N.bout) [...X.querySelectorAll('.pl0.l')].filter(l => l.querySelector(':scope > span:not(.off)')).at(-1)?.classList.add('gf');
  calePage(); if (nuit.barre) { const M = N.pp.map(([q, H]) => MU.pages[q - 1].flatMap(l => l[1]).filter(([x, y]) => H.some(b => x === b[0] && y >= b[1] && y <= b[2]))), T = M.slice(N.i).flat(); reste(T.length, new Set(T.map(x => x[0] + ':' + x[1])).size, M.flat().length); }
  teindre();
}
function calePage() { // la ligne la plus longue remplit la largeur ; 15 lignes par écran si la hauteur le permet
  const z = $('nz'), t = z.firstChild, L = [...t.querySelectorAll('.l')], n = t.children.length, W = z.clientWidth - 2 * Math.max(16, z.clientWidth * .045), H = z.clientHeight; t.style.width = ''; t.style.fontSize = '40px';
  const lw = L.map(l => [...l.children].reduce((x, c) => x + c.getBoundingClientRect().width, 0) + 7 * (l.children.length - 1)), mx = Math.max(...lw); let fs = Math.min(40 * W / mx, 64);
  if (n * 1.95 * fs > H && (n < 9 || innerHeight > innerWidth || H / n / 1.95 > fs * .78)) fs = H / n / 1.95;
  const lh = Math.max(1.95 * fs, Math.min(H / n, 2.9 * fs)); t.style.fontSize = fs + 'px'; t.style.lineHeight = lh + 'px'; t.style.width = Math.min(W, mx * fs / 40 * 1.12) + 'px'; L.forEach((l, i) => l.classList.toggle('cc', lw[i] < mx * .62 || n < 9)); z.scrollTop = 0;
  t.style.paddingBottom = n * lh > H + 4 ? '24px' : '';
  const b = X.querySelector('[data-q=av]'), dit = () => { b.textContent = z.scrollTop + z.clientHeight < z.scrollHeight - 8 ? 'Suite de la page' : N.i < N.pp.length - 1 ? 'Page suivante' : apres(); }; z.onscroll = dit; dit();
}
// 2. défilement
// Toute la nuit se suit dans un seul texte ; un gros trait marque la fin de chaque passage et arrête le défilement
function vDefile(bout) {
  N.mk = nuit.prog.map((_, k) => blocs(k).reduce((n, b) => n + mots(...b), 0)); N.om = null;
  cadre(titreP(), `<div class="nz df" id="nz" tabindex="-1"><div class="dfi" lang="ar" dir="rtl">${nuit.prog.map((_, k) => `<section>${blocs(k).map((b, i) => `${i || b[1] === 1 ? `<p class="cn"><span>سُورَةُ ${esc(S[b[0] - 1][0])}</span></p>` : ''}${b[1] === 1 && b[0] !== 1 && b[0] !== 9 ? `<p class="bs">${BASV(b[0])}</p>` : ''}<p class="vs">${Array.from({ length: b[2] - b[1] + 1 }, (_, j) => motsV(b[0], b[1] + j)).join(' ')}</p>`).join('')}</section><div class="trt" role="separator"></div>`).join('')}</div></div><div class="v1" aria-hidden="true"></div><div class="v2" aria-hidden="true"></div>`, '');
  // même contrôle qu'en Lecture : chaque passage affiché = texte reçu, sinon le texte reçu est montré seul
  X.querySelectorAll('section').forEach((x, k) => { const P = [...x.querySelectorAll('p.vs')]; blocs(k).forEach((b, i) => { const t = S[b[0] - 1][4].slice(b[1] - 1, b[2]).map(d => d[5]).join(' '); if (montre(P[i]) !== t) P[i].textContent = t; }); });
  X.querySelectorAll('p.bs').forEach(e => { if (montre(e) !== recuDe(1, 0)) e.textContent = recuDe(1, 0); });
  barreD(); caleDefile(bout ? { s: N.k } : { d: N.k });
  $('nz').onscroll = () => { suivreD(); clearTimeout(N.sc); N.sc = setTimeout(() => { if (N.on && !N.go && !N.fini && N.ecran === 'defile') pose(); }, 3000); if (performance.now() - (N.tr0 || 0) > 300) { N.tr0 = performance.now(); resteD(); } };
  N.att = 4000; if (nuit.auto && !bout) demarre(); else arret(); teindre();
}
const arrive = () => !!N.stop && haut() >= N.stop[N.k] - 3;
// Le passage en cours est celui dont le trait n'est pas encore dépassé
function suivreD() {
  const y = haut(); let k = N.stop.findIndex(x => y <= x + 3); if (k < 0) k = N.stop.length - 1;
  if (k !== N.k) { N.k = k; nuit.pos = k; nSave(); X.querySelector(".nlieu").textContent = nomK(k); $('nd').innerHTML = titreP(); resteD(); } etatD();
}
function etatD() { const a = arrive(), j = $('njeu'), t = $('nterm'); X.classList.toggle('fp', a && !N.go); if (j) j.textContent = N.go ? 'Pause' : a && derniere() ? 'Terminer' : 'Lecture'; if (t) t.hidden = !(a && derniere()); }
function pose() { const k = haut() >= N.stop[N.k] - 3 ? N.k : N.k - 1; if (k >= 0) marque(k); }
function va(k) { const z = $('nz'); figer(); z.scrollTo({ top: N.dep[k], behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); N.att = 4000; if (nuit.auto) demarre(); }
const barreD = () => { X.querySelector('.nb').innerHTML = `${nuit.auto ? `<button data-q="jeu" id="njeu" class="f">${N.go ? 'Pause' : 'Lecture'}</button><div class="nv"><button data-q="lent" aria-label="Ralentir">−</button><span id="nw">${nuit.wpm} mots/min</span><button data-q="vite" aria-label="Accélérer">+</button></div>` : '<button data-q="fin" id="nterm" class="f" hidden>Terminer</button>'}<button data-q="doigt">${nuit.auto ? 'Avec le doigt' : 'Défilement automatique'}</button><div class="nv"><button data-q="pt" aria-label="Réduire le texte">A−</button><button data-q="gr" aria-label="Agrandir le texte">A+</button></div><button data-q="relire">Relire ce passage</button>`; };
const ouD = () => arrive() ? { s: N.k } : { i: rangDe(N.om.flat(), haut() + N.y0) }, sens = fs => Math.max(13, fs * .3);
function caleDefile(r = ouD()) {
  figer();
  const z = $('nz'), t = z.firstChild, fs = Math.min(nuit.fd * 1.15, z.clientWidth * .11), tr = nuit.tr, lh = tr ? fs * 1.75 + sens(fs) * 4 : fs * 2.05, h = z.clientHeight, top = Math.min(h * .2, lh * 1.6);
  X.style.setProperty('--sm', sens(fs) + 'px'); t.style.fontSize = fs + 'px'; t.style.lineHeight = (tr ? fs * 1.75 : lh) + 'px'; t.style.paddingTop = top + 'px'; t.style.paddingBottom = Math.max(20, h - top - 2 * lh) + 'px'; N.lh = lh;
  X.style.setProperty('--hd', z.offsetTop + 'px'); X.style.setProperty('--b1', top - lh * .15 + 'px'); X.style.setProperty('--b2', top + 2 * lh + 'px'); X.style.setProperty('--zh', h + 'px'); X.style.setProperty('--gl', lh * .35 + 'px'); N.y0 = top + lh * 1.1;
  const oy = z.getBoundingClientRect().top - z.scrollTop, bas = x => x.getBoundingClientRect().bottom - oy, sec = [...t.querySelectorAll('section')]; N.om = sec.map(x => [...x.querySelectorAll('.mo')].map(bas)); N.ov = sec.map(x => [...x.querySelectorAll('.fv')].map(bas));
  N.dep = sec.map(x => Math.floor(Math.max(0, x.getBoundingClientRect().top - oy - top))); N.stop = sec.map((x, k) => Math.max(N.dep[k], Math.floor(bas(x.nextSibling) + 8 - top - 2 * lh)));
  const M = N.om.flat(); z.scrollTop = r.s >= 0 ? N.stop[r.s] : r.d >= 0 ? N.dep[r.d] : r.i ? M[Math.min(r.i, M.length - 1)] - N.y0 - 1 : 0; suivreD(); resteD();
}
function demarre() { if (N.fini) return; N.go = true; N.t = 0; etatD(); clearTimeout(N.raf); N.raf = setTimeout(pas, 0); }
function arret() { N.go = false; figer(); clearTimeout(N.raf); if (N.on && !N.fini && N.ecran === 'defile' && $('nz') && N.om) etatD(); }
// Le mouvement est confié au navigateur, au lieu de déplacer le texte image par image (positions arrondies au pixel, donc à-coups).
// Il est coupé en tronçons d'environ un écran, enchaînés à l'instant exact : une tablette n'a alors que le texte proche à préparer.
const glisse = () => N.an ? N.an.y0 + N.an.d * Math.min(1, (N.an.a.currentTime || 0) / N.an.ms) : 0, haut = () => $('nz').scrollTop + glisse();
function figer() { if (!N.an) return; const z = $('nz'), y = z ? haut() : 0; N.an.a.cancel(); N.an = null; if (z) z.scrollTop = y; }
function lance(k, prec) {
  const z = $('nz'), max = N.stop[k], y0 = prec ? prec.y0 + prec.d : 0, r = max - z.scrollTop - y0, d = r > 1000 ? 800 : r, ms = d * (N.mk[k] / nuit.wpm * 60000) / (max - N.dep[k] + 2 * N.lh); if (d < 1) return;
  const a = z.firstChild.animate([{ transform: `translate3d(0,${-y0}px,0)` }, { transform: `translate3d(0,${-y0 - d}px,0)` }], { duration: ms, easing: 'linear', fill: 'forwards' });
  if (prec) { if (prec.a.startTime !== null) a.startTime = prec.a.startTime + prec.ms; prec.a.cancel(); }
  N.an = { y0, d, ms, a }; a.onfinish = () => { if (N.go && N.an?.a === a) { clearTimeout(N.raf); pas(); } };
}
function pas() { // surveillance légère : ne touche pas à l'affichage du texte
  if (!N.go) return; const z = $('nz'), t = performance.now(), dt = N.t ? Math.min(250, t - N.t) : 0; N.t = t;
  if (document.hidden) { /* reprend au retour */ }
  else if (N.doigt || N.att > 0) { if (!N.doigt) N.att -= dt; }
  else if (haut() >= N.stop[N.k] - 1) { const k = N.k; figer(); z.scrollTop = N.stop[k]; marque(k); arret(); resteD(); return; }
  else if (!N.an) lance(N.k);
  else if (N.an.a.playState === 'finished') lance(N.k, N.an);
  else if (t - (N.tr0 || 0) > 1000) { N.tr0 = t; resteD(); }
  N.raf = setTimeout(pas, 100);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) figer(); });
// 3. un verset à la fois
function parts(s, a) { const P = tranches(affiche(brut(a ? s : 1, a)).t, (i, j) => a ? motsV(s, a, i, j) : motsV(1, 0, i, j, false)), z = document.createElement('div'); z.innerHTML = P.join('');
  if (montre(z) === recuDe(s, a)) return P; const w = recuDe(s, a).split(' '); // écart : le texte reçu seul, coupé aux espaces
  return tranches(w, (i, j) => esc(w.slice(i, j).join(' ') + (j < w.length ? ' ' : ''))); }
function tranches(w, html) { // découpe un verset long en morceaux qui tiennent à l'écran, si possible après un signe d'arrêt
  const z = $('nz'), m = z.firstChild, H = z.clientHeight - 40, out = [], tient = (i, j) => { m.innerHTML = html(i, j); return m.offsetHeight <= H; };
  for (let i = 0; i < w.length;) { let j = w.length; if (!tient(i, j)) { let lo = i + 1, hi = j; while (lo < hi) { const c = (lo + hi + 1) >> 1; tient(i, c) ? lo = c : hi = c - 1; } j = lo; for (let x = j; x > i + (j - i) * .5; x--) if (/[ۖۗۚۘ]/.test(w[x - 1])) { j = x; break; } } out.push(html(i, j)); i = j; }
  return out;
}
function vGrand() {
  const [s, a] = N.vs[N.i];
  if (!X.querySelector('.gv')) cadre('', '<div class="nz gv" id="nz" tabindex="-1"><div lang="ar" dir="rtl"></div></div>', '<button data-q="av" class="f">Suite</button><div class="nv"><button data-q="pt" aria-label="Réduire le texte">A−</button><button data-q="gr" aria-label="Agrandir le texte">A+</button></div><button data-q="re">Retour</button>');
  const m = $('nz').firstChild, fs = Math.min(nuit.fg * 1.15, $('nz').clientWidth * .13); m.style.fontSize = fs + 'px'; X.style.setProperty('--sm', sens(fs) + 'px'); $('nd').textContent = `${S[s - 1][1]}, verset ${a}, partie 1 sur 9`; m.className = ''; const P = parts(s, a); N.n = P.length; if (N.c < 0 || N.c >= P.length) N.c = P.length - 1; m.innerHTML = P[N.c]; N.quand = performance.now(); N.bout = N.i === N.vs.length - 1 && N.c === P.length - 1; m.className = N.bout ? 'gf' : ''; X.querySelector(".nlieu").textContent = nomK(N.k);
  $('nd').innerHTML = `${esc(S[s - 1][1])}, ${a ? 'verset ' + a : 'basmala'}${P.length > 1 ? `, partie ${N.c + 1} sur ${P.length}` : ''}`; X.querySelector('[data-q=re]').disabled = !N.i && !N.c && !N.k; X.querySelector('[data-q=av]').textContent = N.bout ? apres() : 'Suite'; resteV(); teindre();
}
const resteV = () => { if (!nuit.barre) return; const W = N.vs.map(([s, a]) => a ? mots(s, a, a) : 4), som = A => A.reduce((x, y) => x + y, 0); reste(som(W.slice(N.i)) - W[N.i] * N.c / N.n, N.vs.slice(N.i).filter(x => x[1]).length, som(W)); };
function avancer(d) {
  if (!N.recu) return; // le texte n'est pas encore arrivé
  if (N.fini) return d > 0 ? null : rakaa(N.k, true); const z = $('nz');
  if (N.ecran === 'defile' && !nuit.auto) return d > 0 && arrive() && derniere() ? finNuit() : z.scrollBy({ top: d * 2 * N.lh });
  if (N.ecran === 'defile') return d > 0 ? bascule() : (figer(), z.scrollBy({ top: -2 * N.lh }));
  if (N.ecran === 'page') { const lp = parseFloat(z.firstChild.style.lineHeight), pas1 = Math.max(1, Math.floor(z.clientHeight / lp)) * lp; if (d > 0 && z.scrollTop + z.clientHeight < z.scrollHeight - 8) return z.scrollBy({ top: pas1 }); if (d < 0 && z.scrollTop > 8) return z.scrollBy({ top: -pas1 }); if (d > 0 && N.bout) return suivante(); if (d < 0 && !N.i) return N.k ? rakaa(N.k - 1, true) : null; N.i += d; vPage(); if (d < 0) $('nz').scrollTop = 1e6; return; }
  if (d > 0) { if (N.c < N.n - 1) N.c++; else if (N.bout) return suivante(); else { N.i++; N.c = 0; } } else { if (N.c) N.c--; else if (N.i) { N.i--; N.c = -1; } else return N.k ? rakaa(N.k - 1, true) : null; } vGrand();
}
// Au trait, « Lecture » passe à la suite ; si l'on est remonté dans le texte, elle repart de là
function bascule() { if (N.go) return arret(); if (arrive()) { marque(N.k); return derniere() ? finNuit() : va(N.k + 1); } N.att = 0; demarre(); }
function marque(k) { // passages lus jusqu'à k compris
  for (let i = nuit.fait; i <= k; i++) { const p = nuit.prog[i]; if (!p[3]) { const [s, , b] = segs(p).at(-1); nuit.ici = gi(s, b) + 1; if (nuit.ici >= FIN) { nuit.ici = 7; nuit.tours++; N.khatma = true; } } nuit.fait = i + 1; nuit.quand = Date.now(); }
  nuit.pos = k + 1 < nuit.prog.length ? k + 1 : 0; nSave();
}
function finNuit() { if (N.sauve) return quitter(); marque(N.k); arret(); clearTimeout(N.sc); N.fini = true; X.classList.remove('fp'); X.innerHTML = `<div class="nh"><button data-q="quit" class="f">← Menu</button><span class="nlieu">${nuit.prog.length} rakʿât</span><span></span></div><div class="nz ni"><h2>${N.khatma ? 'Vous avez terminé le Coran' : 'Nuit terminée'}</h2><p>${nuit.quoi ? `Sourate choisie : ${nomS(nuit.quoi)}. Votre lecture suivie du Coran reste à` : 'La prochaine nuit commence à'} ${nomS(vers(nuit.ici)[0])}, verset ${vers(nuit.ici)[1]}.</p></div><div class="nb gd"><button class="f" data-q="demain">Voir la prochaine nuit</button><button data-q="rev">Revenir au texte</button></div>`; }
const suivante = () => { if (performance.now() - N.quand < 800) return; marque(N.k); derniere() ? finNuit() : rakaa(N.k + 1); }; // 800 ms : un double toucher ne saute pas le trait
const taille = d => { const k = N.ecran === 'defile' ? 'fd' : 'fg'; nuit[k] = Math.min(140, Math.max(26, nuit[k] + d)); nSave(); if (N.ecran === 'defile') caleDefile(); else { N.c = 0; vGrand(); } };
const vitesse = d => { nuit.wpm = Math.min(150, Math.max(20, nuit.wpm + d)); nSave(); figer(); $('nw').textContent = nuit.wpm + ' mots/min'; resteD(); };
// Le doigt a toujours la main : le défilement attend, puis repart de l'endroit où l'on a laissé le texte
const relache = () => { if (N.doigt) { N.doigt = false; N.att = Math.max(N.att, 1500); } };
X.addEventListener('touchstart', e => { if (e.target.closest('.df')) { N.doigt = true; figer(); } }, { passive: true }); X.addEventListener('touchend', relache); X.addEventListener('touchcancel', relache);
X.addEventListener('wheel', e => { if (e.target.closest('.df')) { figer(); N.att = Math.max(N.att || 0, 800); } }, { passive: true });
let gx = null, gliss = false;
X.addEventListener('pointerdown', e => { gx = [e.clientX, e.clientY]; gliss = false; });
X.addEventListener('touchend', e => { if (!gx || N.ecran === 'defile' || !e.target.closest('.nz')) return; const t = e.changedTouches[0], dx = t.clientX - gx[0], dy = t.clientY - gx[1]; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) { gliss = true; avancer(dx > 0 ? 1 : -1); } }, { passive: true }); // comme un livre arabe : on pousse la page vers la droite
X.addEventListener('click', e => {
  const b = e.target.closest('[data-q]');
  if (b) return ({ quit: quitter, trad: () => { const d = N.ecran === 'defile', r = d ? ouD() : null; nuit.tr = !nuit.tr; nSave(); theme(); b.setAttribute('aria-pressed', nuit.tr); d ? caleDefile(r) : vGrand(); }, tajwid, coul: () => { const k = Object.keys(THEMES); choisir(k[(k.indexOf(nuit.th) + 1) % k.length]); theme(); b.textContent = THEMES[nuit.th][0]; if (N.ecran === 'page' && !N.fini) calePage(); }, av: () => avancer(1), re: () => avancer(-1), jeu: bascule, doigt: () => { nuit.auto = !nuit.auto; nSave(); theme(); arret(); barreD(); caleDefile(); if (nuit.auto) { N.att = 1500; demarre(); } X.querySelector('[data-q=doigt]').focus(); }, lent: () => vitesse(-5), vite: () => vitesse(5), pt: () => taille(-4), gr: () => taille(4), fin: finNuit, relire: () => va(N.k), rev: () => rakaa(N.k, true), demain: quitter })[b.dataset.q]();
  if (gliss) { gliss = false; return; } if (gx && Math.abs(e.clientX - gx[0]) + Math.abs(e.clientY - gx[1]) > 12) return; if (N.fini || !e.target.closest('.nz')) return;
  if (N.ecran === 'defile') { if (nuit.auto) bascule(); } else avancer(e.clientX < innerWidth / 2 ? 1 : -1);
});
document.addEventListener('keydown', e => {
  if (!N.on) return; const k = e.key, av = nuit.inv ? 'ArrowLeft' : 'ArrowRight', re = nuit.inv ? 'ArrowRight' : 'ArrowLeft', bt = e.target.closest?.('[data-q]');
  if (k === 'Escape') { e.preventDefault(); return quitter(); }
  if ((k === 'Enter' || k === ' ') && bt) return;
  if (k === 'Tab') { const f = [...X.querySelectorAll('button:not(:disabled)')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus(); return; }
  const d = [av, 'PageDown', 'ArrowDown', 'Enter', ' '].includes(k) ? 1 : [re, 'PageUp', 'ArrowUp'].includes(k) ? -1 : 0; if (d) { e.preventDefault(); if (!e.repeat) avancer(d); }
});
let calT; addEventListener('resize', () => { if (!N.on || N.fini) return; clearTimeout(calT); calT = setTimeout(() => { if (!N.on || N.fini || !$('nz')) return; if (N.ecran === 'page') calePage(); else if (N.ecran === 'defile') caleDefile(); else { N.c = 0; vGrand(); } }, 150); });
