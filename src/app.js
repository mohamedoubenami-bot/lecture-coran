(async () => {
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
// --- Préférences et progrès (gardés dans ce navigateur) ---
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('coran.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('coran.' + k, JSON.stringify(v)); } catch {} } };
const pref = Object.assign({ s: 1, a: 1, rec: 'Husary_64kbps', tj: true, nr: true, g: true, p: false, fr: true, fs: 34, vit: '1', rep: '1', pau: '0' }, store.get('pref', {}));
const save = () => store.set('pref', pref);
const lus = store.get('lus', {}), revoir = store.get('revoir', {});

const RECIT = [['Husary_64kbps', 'Mahmoud Khalil Al-Husary (clair, posé)', 1], ['Husary_Muallim_128kbps', 'Al-Husary, lecture d’enseignement', 1], ['Minshawy_Murattal_128kbps', 'Mohamed Siddiq Al-Minshawi', 1], ['Abdul_Basit_Murattal_64kbps', 'Abdul Basit Abdus Samad', 1], ['Abdul_Basit_Mujawwad_128kbps', 'Abdul Basit, style mujawwad', 1], ['Alafasy_128kbps', 'Mishary Rashid Al-Afasy', 1], ['Abdurrahmaan_As-Sudais_192kbps', 'Abdurrahman As-Sudais', 1], ['Saood_ash-Shuraym_128kbps', 'Saoud Ash-Shuraym', 1], ['Abu_Bakr_Ash-Shaatree_128kbps', 'Abu Bakr Ash-Shatri', 1], ['Hani_Rifai_192kbps', 'Hani Ar-Rifai', 1], ['MaherAlMuaiqly128kbps', 'Maher Al-Muaiqly', 0], ['Yasser_Ad-Dussary_128kbps', 'Yasser Ad-Dossari', 0], ['Ghamadi_40kbps', 'Saad Al-Ghamdi', 0], ['Hudhaify_64kbps', 'Ali Al-Hudhaify', 0]];

// Version publiée dans Claude : l'audio est livré avec la page (dossier o/), rien ne vient d'internet
const SITE = typeof AUDIO === 'object' ? AUDIO : null;
if (SITE) { for (let i = RECIT.length - 1; i >= 0; i--) if (!SITE[RECIT[i][0]]) RECIT.splice(i, 1); if (!SITE[pref.rec]) pref.rec = 'Husary_64kbps'; }
// --- Données compressées dans la page ---
async function load(id) {
  const b = Uint8Array.from(atob($(id).textContent.trim()), c => c.charCodeAt());
  return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
let Q; try { Q = await load('d-donnees'); } catch (e) { $('sub').textContent = 'Ce navigateur est trop ancien pour ouvrir l’application. Mettez-le à jour (Chrome, Edge, Firefox ou Safari récents).'; return; }
const S = Q.s, TAGS = Q.t, TJ = await load('d-tajwid'), CO = await load('d-couleurs'), times = {};
const timing = async r => times[r] ||= RECIT.find(x => x[0] === r)[2] ? load('d-t_' + r).then(d => d.map(s => s.map(a => { let p = 0; return a.map(x => p += x); }))) : Promise.resolve(null);

const brut = (s, a) => a ? S[s - 1][4][a - 1] : S[0][4][0]; // verset 0 : la basmala en tête de sourate, prise dans 1:1
// --- Texte du Coran : jamais dans la page, reçu de Quran.com (édition du Complexe du Roi Fahd) à l'ouverture ---
const API = 'https://api.quran.com/api/v4/quran/verses/qpc_hafs?', attente = new Map();
function recevoir(q) { // une demande par sourate ou par verset ; en cas d'échec, la suivante repart de zéro
  if (!attente.has(q)) { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000), p = fetch(API + q, { signal: c.signal }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(r => {
    for (const v of r.verses) { const [s, a] = v.verse_key.split(':').map(Number), d = S[s - 1][4][a - 1]; if (d[5] === null && v.text_qpc_hafs) { d[5] = v.text_qpc_hafs; d.brut = empreinte(d[5]) !== d[7]; } } }).finally(() => clearTimeout(t)); attente.set(q, p); p.catch(() => attente.delete(q)); }
  return attente.get(q);
}
const recue = s => S[s - 1][4].every(d => d[5] !== null);
const sourate = async s => { if (recue(s)) return; await recevoir('chapter_number=' + s); if (!recue(s)) { attente.delete('chapter_number=' + s); throw Error('sourate incomplète'); } };
const unVerset = async (s, a) => { if (brut(s, a)[5] === null) await recevoir(`verse_key=${s}:${a}`); if (brut(s, a)[5] === null) throw Error('verset absent'); };
const HORS = 'Impossible de recevoir le texte du Coran. Vérifiez la connexion à internet, puis réessayez.';
// Contrôle à chaque ouverture : ce qui est affiché doit être, caractère par caractère, ce qui a été reçu. Sinon, le texte reçu est montré seul.
const montre = e => { const c = e.cloneNode(true); c.querySelectorAll('small').forEach(x => x.remove()); return c.textContent; };
// Texte reçu, lu sans passer par le découpage ; verset 0 : la basmala de 1:1, sans son numéro
const recuDe = (s, a) => { const d = brut(s, a); return a || d.brut ? d[5] : d[5].replace(/[ \u00a0][٠-٩]+$/, ''); };
function controler(e, s, a) { const t = recuDe(s, a); if (montre(e) === t) return true; e.className = 'ar'; e.textContent = t; return false; }

const cache = new Map(), PRECIS = { '12:11': ['\u06EC', '\u06EB'], '52:37': ['\u06DC', '\u06E3'] }; // deux signes au même dessin mais au sens différent
function verse(s, a) { // mots et lettres du texte affiché
  const key = s + ':' + a; if (cache.has(key)) return cache.get(key);
  const d = brut(s, a), aff = affiche(d), L = [], all = [], M = TJ.v[(a ? s : 1) - 1][(a || 1) - 1];
  if (!d.brut) aff.t.forEach((t, k) => { const { T, stops } = lettresDe(t, k), st = stops.map(x => ({ ...x, w: k, d: [], c: x.b })), m = M[k];
    for (const l of T) { // règles de tajwid : uniquement celles marquées par Quran.com, sur les lettres qu'il marque
      for (let i = 0; i < m.length; i += 2) if (m[i] >= l.i && m[i] < l.j) { const r = REGLE[TJ.c[m[i + 1]]]; if (!l.r.includes(r)) l.r.push(r); }
      const p = PRECIS[key]; if (p) l.d.forEach(y => { if (y.m === p[0]) y.m = p[1]; });
      while (st.length && st[0].i < l.i) all.push(st.shift()); all.push(l); L.push(l); } all.push(...st); });
  const o = { d, aff, all, L };
  if (cache.size > 400) cache.clear(); cache.set(key, o); return o;
}
// --- Mots déjà coloriés : dessinés par la police « Tajweed V4 » que Quran.com envoie, une police par page du mushaf de Médine ---
// L'appli ne pose aucune couleur : elle montre d'abord le mot reçu en texte, puis le même mot colorié dès que sa police est arrivée.
const API2 = 'https://api.quran.com/api/v4/verses/', CHAMPS = 'words=true&word_fields=code_v2,text_qpc_hafs,v2_page', POLICE = p => `https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p${p}.woff2`;
const PALETTES = !!self.CSS?.supports?.('font-palette', '--v0'), dessins = new Map(), demandes = new Map(), polices = new Map();
if (PALETTES) { const st = document.createElement('style'), F = Array.from({ length: 604 }, (_, i) => 'v4p' + (i + 1)).join(); st.textContent = [0, 1, 2].map(n => `@font-palette-values --v${n}{font-family:${F};base-palette:${n}}`).join(''); document.head.append(st); }
const unique = (M, k, f) => { if (!M.has(k)) { const p = f(); M.set(k, p); p.catch(() => M.delete(k)); } return M.get(k); };
const police = p => unique(polices, p, async () => { const f = new FontFace('v4p' + p, `url(${POLICE(p)}) format("woff2")`); await f.load(); document.fonts.add(f); });
async function motsColories(s, a, seul) { // mots d'un verset, tels qu'envoyés : dessin, page, et le même mot en texte
  const k = s + ':' + a; if (dessins.has(k)) return dessins.get(k);
  const q = seul ? `by_key/${k}?${CHAMPS}` : `by_chapter/${s}?${CHAMPS}&per_page=50&page=${Math.ceil(a / 50)}`;
  await unique(demandes, q, async () => { const r = await fetch(API2 + q); if (!r.ok) throw Error(r.status); const j = await r.json(); for (const v of j.verses || [j.verse]) dessins.set(v.verse_key, v.words.filter(w => w.char_type_name === 'word').map(w => ({ g: w.code_v2, p: w.v2_page, t: w.text_qpc_hafs }))); });
  return dessins.get(k) || [];
}
const sansEsp = t => t.replace(/\s/g, '');
async function colorier(E, s, a, k0 = 0, seul, voulu = () => pref.tj) { // E : mots affichés en texte, à partir du mot k0
  const d = brut(s, a), clair = E[0]?.dataset.r ? /blanc|perso/.test(nuit.th) && X.classList.contains('cl') : !document.documentElement.dataset.c || document.documentElement.dataset.c === 'blanc'; if (!voulu() || d.brut || !(PALETTES || clair)) return;
  try {
    const M = await motsColories(s, a || 1, seul), T = affiche(d).t; if (M.length !== T.length || M.some((m, k) => sansEsp(m.t) !== sansEsp(T[k]))) return; // pas exactement les mêmes mots : le texte reçu reste
    await Promise.all([...new Set(E.map((_, i) => M[k0 + i].p))].map(police));
    E.forEach((e, i) => { if (!e.isConnected || !voulu() || e.classList.contains('gy') || e.textContent !== T[k0 + i]) return; const m = M[k0 + i]; e.textContent = m.g; e.className = 'gy'; e.style.fontFamily = 'v4p' + m.p; e.setAttribute('role', 'img'); e.setAttribute('aria-label', T[k0 + i]); });
  } catch { } // sans connexion, le texte reçu reste affiché, sans couleurs
}
const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); paintVerse(e.target); } }, { rootMargin: '600px' });
// Règles à nommer sous le mot (les plus fréquentes, 2 temps, muettes et épaisses, restent en couleur seule)
const named = ls => { const o = new Map(); for (const l of ls) for (const r of l.r) if (RULES[r] && NAMED.test(r)) o.set(RULES[r][0], RULES[r][1] || 'nz'); return [...o]; };
function paintVerse(el) { const s = +el.dataset.s, v = verse(s, +el.dataset.a);
  if (!el.dataset.nr) { el.dataset.nr = 1; el.querySelectorAll('.w').forEach((w, k) => w.insertAdjacentHTML('beforeend', named(lettres(v, k)).map(([n, g]) => `<small class="ru" style="--c:var(--${g})">${n}</small>`).join(''))); }
  colorier([...el.querySelectorAll('.w')].map(w => w.firstChild), s, +el.dataset.a); }
const enTexte = e => { e.textContent = e.getAttribute('aria-label'); e.className = e.dataset.r ? 'mt' : ''; e.style.fontFamily = ''; e.removeAttribute('role'); e.removeAttribute('aria-label'); };
function repaint() { // après un changement de réglage : on repart du texte reçu
  document.querySelectorAll('.gy').forEach(enTexte); if (N.on) teindre();
  document.querySelectorAll('.vv').forEach(e => { seen.unobserve(e); seen.observe(e); }); document.querySelectorAll('[data-ex]').forEach(e => { if (e.dataset.plein) colorierEx(e); }); if (cur && $('big')) bigPaint(); }
if (!PALETTES) new MutationObserver(repaint).observe(document.documentElement, { attributeFilter: ['data-c'] }); // sans palettes, le dessin noir ne sert que sur fond blanc

// --- Affichage d'une sourate ---
// RÈGLE ABSOLUE : le texte du Coran s'affiche caractère pour caractère comme dans la source (contrôle : src/texte_test.cjs).
// Chaque mot montré est une tranche du texte de la source (aff.js) : aucun caractère n'est ajouté, retiré ni remplacé.
const lettres = (v, k) => v.all.filter(l => l.w === k); // lettres visibles d'un mot
const mots1 = (s, a, i = 0, j = 1e4) => { const x = affiche(brut(s, a)); return x.t.slice(i, j).map((w, k) => w + (i + k + 1 < Math.min(j, x.t.length) ? x.s[i + k] : '')).join(''); };
const gloss = (d, k) => d[3][k];
const wordsHTML = (s, a) => { const d = brut(s, a), x = affiche(d); return d.brut ? `<p class="ar" lang="ar">${esc(d[5])}</p>` : `<p class="ar vv" lang="ar" data-s="${s}" data-a="${a}">` + x.t.map((w, k) => `<span class="w" role="button" tabindex="0" data-k="${k}"><span>${esc(w)}</span><small class="ph" lang="ar-Latn">${esc(d[2][k])}</small><small class="gl">${esc(gloss(d, k))}</small></span>` + x.s[k]).join('') + (a ? `<span class="fv">${x.f}</span>` : '') + '</p>'; };
// Boutons d'un verset : une icône, et son nom pour l'infobulle et les lecteurs d'écran
const ICO = { play: ['Écouter ce verset', '<path d="M8 5l11 7-11 7z" fill="currentColor"/>'], rec: ['M’enregistrer', '<g class="mic"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></g><rect class="stp" x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/>'], lu: ['Je sais le lire', '<path d="M5 12.5l4.5 4.5L19 7.5"/>'], rev: ['À revoir', '<path d="M7 4h10v16l-5-4-5 4z"/>'] };
const btnV = (t, on) => `<button data-do="${t}" title="${ICO[t][0]}" aria-label="${ICO[t][0]}"${on === undefined ? '' : ` aria-pressed="${on}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[t][1]}</svg></button>`;
const key = (s, a) => s + ':' + a;
function show(s, a = 1, scroll = true) {
  stop(); pref.s = s; pref.a = Math.min(a, S[s - 1][4].length); save(); seen.disconnect();
  const x = S[s - 1], n = x[4].length;
  $('nom').textContent = `${s}. ${x[1]}`; $('nomar').textContent = x[0]; $('sub').textContent = `${x[2]}, ${n} versets, révélée à ${x[3] ? 'La Mecque' : 'Médine'}`;
  $('sourate').value = s; $('verset').max = n;
  $('nav').innerHTML = (s > 1 ? `<button class="btn s" data-go="${s - 1}">Sourate précédente : ${esc(S[s - 2][1])}</button>` : '') + (s < 114 ? `<button class="btn" data-go="${s + 1}">Sourate suivante : ${esc(S[s][1])}</button>` : '');
  const peindre = () => {
    $('texte').innerHTML = (s !== 1 && s !== 9 ? `<div class="bis">${wordsHTML(1, 0)}</div>` : '') + x[4].map((d, i) => { const k = key(s, i + 1);
      return `<section class="v" id="v${i + 1}"><div class="vt"><b>${i + 1}</b>${btnV('play')}${btnV('rec')}${btnV('lu', !!lus[k])}${btnV('rev', !!revoir[k])}</div>${wordsHTML(s, i + 1)}<p class="fr">${esc(d[1])}</p></section>`; }).join('');
    $('texte').querySelectorAll('.vv').forEach(e => controler(e, s, +e.dataset.a));
    document.querySelectorAll('.vv').forEach(e => seen.observe(e));
    mark(pref.a, scroll && pref.a > 1); if (!scroll || pref.a === 1) scrollTo(0, 0);
  };
  if (recue(s) && recue(1)) { peindre(); return Promise.resolve(true); }
  $('texte').innerHTML = '<p class="att" role="status">Réception du texte…</p>'; $('verset').value = pref.a; status(); if (!scroll || pref.a === 1) scrollTo(0, 0);
  const ici = () => pref.s === s && !$('texte').querySelector('.v');
  return Promise.all([sourate(s), sourate(1)]).then(() => { if (ici()) peindre(); return pref.s === s; }, () => { if (ici()) { $('texte').innerHTML = `<div class="att" role="alert"><p>${HORS}</p><button class="btn">Réessayer</button></div>`; $('texte').querySelector('button').onclick = () => show(s, a, scroll); } return false; });
}
function mark(a, scroll) { document.querySelector('.v.on')?.classList.remove('on'); pref.a = a; save(); $('verset').value = a; const e = $('v' + a); if (!e) return status(); e.classList.add('on'); if (scroll) e.scrollIntoView({ block: 'start' }); status(); }
const status = t => $('etat').textContent = t || `${S[pref.s - 1][1]}, verset ${pref.a}`;
function modes() { const c = document.body.classList; c.toggle('mm', pref.g || pref.p || pref.nr); c.toggle('nr', pref.nr); c.toggle('tj', pref.tj); c.toggle('g', pref.g); c.toggle('p', pref.p); c.toggle('nofr', !pref.fr); for (const k of ['tj', 'nr', 'g', 'p', 'fr']) $('t-' + k).setAttribute('aria-pressed', pref[k]); document.body.style.setProperty('--fs', pref.fs + 'px'); save(); }

const ready = {}, prep = r => timing(r).then(T => ready[r] = T);
// --- Audio ---
const au = new Audio(), wa = new Audio(); au.preload = wa.preload = 'auto';
const url = (r, s, a) => `https://everyayah.com/data/${r}/${String(s).padStart(3, 0)}${String(a).padStart(3, 0)}.mp3`;
// Où trouver un verset : fichier en ligne, ou passage d'un fichier livré avec la page
const blobs = new Map(), packs = new Map();
function pack(f) { // un paquet contient plusieurs passages ; on garde les trois derniers
  if (!packs.has(f)) { const p = fetch(f).then(x => { if (!x.ok) throw Error(x.status); return x.blob(); }); packs.set(f, p); p.catch(() => packs.delete(f)); if (packs.size > 3) packs.delete(packs.keys().next().value); }
  return packs.get(f);
}
async function clip(r, s, a) {
  if (!SITE) return { u: url(r, s, a), at: 0, end: Infinity };
  const [k, at, d] = SITE[r].t[s][a - 1], [n, o, len] = SITE[r].f[s + '-' + k], f = r + s + '-' + k;
  if (!blobs.has(f)) {
    const p = pack(`o/${SITE[r].d}${String(n).padStart(2, 0)}.mp4`).then(b => URL.createObjectURL(b.slice(o, o + len, 'audio/mp4')));
    blobs.set(f, p); p.catch(() => blobs.delete(f));
    if (blobs.size > 6) { const [o, q] = blobs.entries().next().value; blobs.delete(o); q.then(u => u !== au.src && u !== wa.src && URL.revokeObjectURL(u)).catch(() => {}); }
  }
  return { u: await blobs.get(f), at, end: at + d };
}
const voice = (r, s) => SITE && !SITE[r].t[s] ? 'Husary_64kbps' : r;
// Un son vide lancé pendant le clic autorise la suite, même après un chargement
const VIDE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const prime = e => { if (SITE && !e.ok) { e.ok = 1; e.src = VIDE; e.play().catch(() => {}); } };
const seek = (e, c) => new Promise((ok, ko) => { const go = () => { e.currentTime = c.at; ok(); }; if (e.src === c.u && e.readyState >= 1) return go(); e.addEventListener('loadedmetadata', go, { once: true }); e.addEventListener('error', ko, { once: true }); e.src = c.u; });
let seg = { at: 0, end: Infinity }, turn = 0;
let playing = false, count = 0, wait = 0, intro = false, tick = 0, wordEnd = 0;
const setIcon = () => { $('ico').setAttribute('d', playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4v16l13-8z'); $('play').setAttribute('aria-label', playing ? 'Pause' : 'Écouter'); };
let blocked = false; document.addEventListener('securitypolicyviolation', e => { if (/media|default/.test(e.effectiveDirective || e.violatedDirective)) blocked = true; });
const fail = async e => { if (e && e.name === 'AbortError') return; stop(); await new Promise(r => setTimeout(r, 50)); if (!SITE && (blocked || self !== top)) { if (vue !== 'lire') aller('lire'); $('bloc').hidden = false; $('bloc').scrollIntoView({ block: 'center' }); return; } $('msg').textContent = $('pmsg').textContent = 'L’audio ne se charge pas. Vérifiez la connexion internet, puis réessayez.'; };
function stop() { playing = false; clearTimeout(wait); wait = 0; au.pause(); wa.pause(); cancelAnimationFrame(tick); document.querySelectorAll('.w.now').forEach(e => e.classList.remove('now')); setIcon(); if (S) status(); }
// Pendant l'écoute, le verset lu reste au milieu de la partie visible. S'il est plus haut que l'écran, c'est le mot récité qui y reste.
let aLaMain = false, glis = 0; for (const t of ['wheel', 'touchmove']) addEventListener(t, e => { if (!e.target.closest?.('#side')) { aLaMain = true; cancelAnimationFrame(glis); } }, { passive: true });
const basVisible = () => { const D = $('side'), f = document.querySelector('footer.pl').getBoundingClientRect().top; return D.classList.contains('open') && innerWidth < 900 ? Math.min(f, D.getBoundingClientRect().top) : f; };
function auMilieu(e, mot) {
  cancelAnimationFrame(glis); if (vue !== 'lire' || !e) return;
  const ecart = () => { const h = basVisible(), r = e.getBoundingClientRect(); if (r.height <= h - 16) return (r.top + r.bottom - h) / 2; if (!mot) return r.top - 8; const m = mot.getBoundingClientRect(); return Math.min(Math.max((m.top + m.bottom - h) / 2, r.top - 8), r.bottom - h + 8); };
  const net = document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches, va = d => scrollBy({ top: d, behavior: 'instant' }); let calme = 0, n = 0;
  const pas = () => { // la hauteur des versets encore jamais affichés est estimée : on remesure à chaque image
    if (!e.isConnected || aLaMain || vue !== 'lire') return; const d = ecart(), y = scrollY;
    if (Math.abs(d) < 1.5) calme++; else { calme = 0; va(net || n > 90 ? d : Math.abs(d) > 2 * innerHeight ? d - Math.sign(d) * innerHeight / 2 : Math.sign(d) * Math.max(1, Math.abs(d) * .14)); if (Math.abs(scrollY - y) < .1) calme++; }
    if (calme < 6 && ++n < 150) glis = requestAnimationFrame(pas);
  };
  pas();
}
async function playVerse(a, withIntro) {
  wa.pause(); clearTimeout(wait); wait = 0; $('msg').textContent = ''; mark(a, false); aLaMain = false;
  playing = true; setIcon(); intro = !!withIntro && a === 1 && pref.s !== 1 && pref.s !== 9; document.body.classList.add('suivi'); auMilieu(intro && document.querySelector('.bis') || $('v' + a));
  const me = ++turn, r = voice(pref.rec, intro ? 1 : pref.s);
  if (r !== pref.rec) $('msg').textContent = 'Pour cette sourate, la lecture est faite par Al-Husary.';
  if (SITE) {
    prime(au); status('Chargement de l’audio…');
    try { const c = await clip(r, intro ? 1 : pref.s, a); if (me !== turn || !playing) return; await seek(au, c); if (me !== turn || !playing) return; seg = c; status(); } catch (e) { return fail(e); }
  } else au.src = intro ? url(r, 1, 1) : url(r, pref.s, a);
  au.playbackRate = +pref.vit; au.play().catch(fail);
  const T = r in ready ? ready[r] : await prep(r); if (me !== turn || !playing) return; follow(T);
  if (a < S[pref.s - 1][4].length) { if (SITE) clip(voice(r, pref.s), pref.s, a + 1).catch(() => {}); else { const n = new Audio(); n.preload = 'auto'; n.src = url(r, pref.s, a + 1); } }
}
function follow(T) {
  cancelAnimationFrame(tick); if (!T && !SITE) return; let last = -1;
  const box = intro ? document.querySelector('.bis') : $('v' + pref.a), t = intro ? T[0][0] : T[pref.s - 1][pref.a - 1], ws = box.querySelectorAll('.w');
  const f = () => { if (!playing) return; if (au.currentTime >= seg.end) return ended(); const c = (au.currentTime - seg.at) * 100; let k = -1; for (let i = 0; i < ws.length; i++) if (t[2 * i + 1] && c >= t[2 * i] && c <= t[2 * i + 1] + 4) k = i; if (k !== last) { ws[last]?.classList.remove('now'); ws[k]?.classList.add('now'); last = k; if (ws[k] && !aLaMain && box.offsetHeight > basVisible() - 16) auMilieu(box, ws[k]); } tick = requestAnimationFrame(f); };
  f();
}
// Le compteur d'images s'arrête quand la page est cachée : on surveille aussi la fin ici
au.ontimeupdate = () => { if (playing && !au.paused && au.currentTime >= seg.end) ended(); };
au.onended = () => { if (playing && au.src !== VIDE) ended(); };
function ended() {
  if (!playing || wait) return; turn++; cancelAnimationFrame(tick); if (SITE) au.pause();
  document.querySelectorAll('.w.now').forEach(e => e.classList.remove('now'));
  if (intro) return playVerse(1);
  count++; const again = pref.rep === '0' || count < +pref.rep, n = S[pref.s - 1][4].length;
  const go = () => { if (again) return playVerse(pref.a); count = 0; if (pref.pau === 's' || pref.a >= n) return stop(); playVerse(pref.a + 1); };
  if (pref.pau === '1') { status('À vous de répéter…'); wait = setTimeout(go, (SITE ? seg.end - seg.at : au.duration) * 1000 / au.playbackRate + 600); } else go();
}
au.onerror = () => playing && au.src !== VIDE && fail();
$('play').onclick = () => { if (playing) return stop(); count = 0; playVerse(pref.a, true); };
$('suiv').onclick = () => step(1); $('prec').onclick = () => step(-1);
function step(d) { const a = pref.a + d; if (a < 1 || a > S[pref.s - 1][4].length) return; count = 0; playing ? playVerse(a) : mark(a, true); }
// Un mot seul, découpé dans la récitation du verset
 // minutages déjà ouverts : Safari exige que la lecture parte pendant le clic
async function playWord(s, a, k, rate, z = k) { // z : dernier mot
  if (!a) s = a = 1;
  stop(); $('msg').textContent = $('pmsg').textContent = ''; prime(wa); let r = voice(pref.rec, s), T = r in ready ? ready[r] : await prep(r); if (!T || !T[s - 1][a - 1][2 * k + 1]) { r = 'Husary_64kbps'; T = ready[r] || await prep(r); }
  const t = T[s - 1][a - 1]; if (!t[2 * k + 1] || !t[2 * z + 1]) { (vue === 'lire' ? $('snd') : $('pmsg')).textContent = 'Le minutage de ce mot n’est pas disponible.'; return; }
  let g; try { g = await clip(r, s, a); } catch (e) { return fail(e); }
  const from = g.at + Math.max(0, t[2 * k] / 100 - .03), to = g.at + t[2 * z + 1] / 100 + .05, u = g.u;
  if (wa.src !== u) wa.src = u; wa.playbackRate = rate; wa.preservesPitch = true; wordEnd = to;
  const run = () => { wa.currentTime = from; wa.play().catch(fail); const f = () => { if (wa.paused) return; if (wa.currentTime >= wordEnd) return wa.pause(); requestAnimationFrame(f); }; wa.onplaying = f; };
  if (wa.readyState >= 1) return run();
  wa.muted = true; wa.onloadedmetadata = () => { wa.onloadedmetadata = null; wa.muted = false; run(); }; wa.play().catch(fail);
}
wa.onerror = () => wa.src !== VIDE && fail();
// Voix de synthèse arabe de l'appareil, pour une syllabe isolée

// --- Enregistrement de sa voix ---
let mr = null; const takes = {};
async function record(btn, k) {
  if (mr) { mr.stop(); return; }
  stop(); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { $('msg').textContent = 'Le micro n’est pas accessible. Autorisez-le dans le navigateur, puis réessayez.'; $('msg').scrollIntoView({ block: 'center' }); return; }
  const parts = []; mr = new MediaRecorder(st); mr.ondataavailable = e => parts.push(e.data);
  mr.onstop = () => { st.getTracks().forEach(t => t.stop()); mr = null; btn.classList.remove('enr'); btn.title = btn.ariaLabel = ICO.rec[0]; const old = takes[k]; if (old) { URL.revokeObjectURL(old.src); old.remove(); } const p = document.createElement('audio'); p.controls = true; p.src = URL.createObjectURL(new Blob(parts)); p.style.cssText = 'width:100%;margin-top:8px'; takes[k] = p; btn.closest('.v').append(p); };
  mr.start(); btn.classList.add('enr'); btn.title = btn.ariaLabel = 'Arrêter l’enregistrement';
}

// --- Clic : mot, lettre, signe ---
let cur = null;
// Le mot choisi reste visible à côté de la fiche ou au-dessus d'elle. On revérifie sur quelques images : la mise en page bouge quand la fiche s'ouvre.
function garderVu(n) {
  const e = document.querySelector('.w.sel'); if (!e || !$('side').classList.contains('open')) return;
  const bas = matchMedia('(min-width:900px)').matches ? document.querySelector('footer.pl').getBoundingClientRect().top : $('side').getBoundingClientRect().top, r = e.getBoundingClientRect(), d = r.top < 4 || r.height > bas - 8 ? r.top - 4 : r.bottom > bas - 4 ? r.bottom - bas + 8 : 0;
  if (Math.abs(d) > 1) scrollBy({ top: d, behavior: 'instant' }); if (n) requestAnimationFrame(() => garderVu(n - 1));
}
function open(s, a, k) {
  const v = verse(s, a), letters = lettres(v, k); document.querySelectorAll('.w.sel').forEach(e => e.classList.remove('sel'));
  cur = { s, a, k, l: letters.find(l => !l.stop), m: '', clos: false }; detail(); poseFiche(); $('side').classList.add('open'); $('side').scrollTop = 0; document.body.classList.add('fiche');
  garderVu(6);
}
// Signe montré seul, sur un trait d'appui : recopié du mot s'il vient d'un verset, sinon dans le code de la même police
const tileMark = c => 'ـ' + (c === '\u0622' ? '\u0653' : DE_CLE[c] || c), signe = (l, x, v) => (x.m === '\u0622' ? 'أ' : 'ـ') + v.aff.t[l.w].slice(x.i, x.i + x.n), leSigne = (l, m) => l.d.find(x => x.m === m);
// Sens d'un tanwin selon la façon dont il est dessiné
const tanNote = (l, m) => !TANWIN.includes(m) ? '' : leSigne(l, m)?.dec ? ' Ses deux traits sont décalés : le « n » n’est pas prononcé clairement, il se cache ou se fond dans la lettre suivante.' : leSigne(l, m)?.iq ? ' Il s’écrit ici avec une seule voyelle et un petit mîm : le « n » se change en « m » devant un bâʾ.' : ' Ses deux traits sont l’un au-dessus de l’autre : le « n » se prononce clairement.';
const cap = t => t[0].toUpperCase() + t.slice(1);
// Fiche détaillée d'un signe ; les exemples [2:7|mot] deviennent du texte arabe avec leur référence
// Mot cité dans une explication : une place vide, remplie avec le texte reçu
const cite = (r, p, c) => `<bdi lang="ar"${c || ''} data-tx="${r.replace(':', ',')},${p.replace('-', ',')}">…</bdi>`;
const rich = t => esc(t).replace(/\[(\d+:\d+)\|(\d+-\d+)\]/g, (_, r, p) => `<span class="ex">${cite(r, p)} <small>${r}</small></span>`);
const proche = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { proche.unobserve(x.target); remplirUn(x.target); } }, { rootMargin: '600px' });
const remplir = z => z.querySelectorAll('[data-tx],[data-ex]').forEach(e => proche.observe(e));
async function remplirUn(e) {
  const ex = e.dataset.ex, [s, a, k, z] = (ex || e.dataset.tx).split(',').map(Number); try { await unVerset(s, a); } catch { if (e.isConnected) proche.observe(e); return; }
  const v = verse(s, a), o = ex ? e.firstChild : e; if (v.d.brut) { o.textContent = v.d[5]; return; }
  const t = mots1(s, a, k, z + 1); if (!v.d[5].includes(t)) { o.textContent = v.d[5]; return; } if (!ex) { o.textContent = t; return; }
  o.innerHTML = v.aff.t.slice(k, z + 1).map((w, i) => `<span>${esc(w)}</span>${k + i < z ? v.aff.s[k + i] : ''}`).join(''); e.dataset.plein = 1; colorierEx(e);
}
const colorierEx = e => { const [s, a, k] = e.dataset.ex.split(',').map(Number); return colorier([...e.firstChild.querySelectorAll('span')], s, a, k, true); };
addEventListener('online', () => { document.querySelectorAll('[data-tx],[data-ex]').forEach(e => { if (/^…?$/.test(e.textContent)) { proche.unobserve(e); proche.observe(e); } }); if ($('texte').querySelector('.att button')) show(pref.s, pref.a); });
const RELEVE = 'https://github.com/quran-ws/quran-svg-elements/blob/HEAD/docs/reference/mushaf-signs.html', lien = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const sourceDe = ([, n, p, , f]) => !f ? `Commission du mushaf de Médine, Complexe du Roi Fahd. Texte repris dans ${lien('https://shamela.ws/book/13896/' + n, `al-Muharrar de Musâʿid al-Tayyâr, p.&nbsp;${p}`)}, traduit en français pour l’appli.`
  : `Pages de fin du mushaf de Médine, feuillet <bdi lang="ar">${f}</bdi> (${lien(RELEVE, 'relevé des signes')}). ${n ? `Texte arabe de ces règles dans ${lien('https://shamela.ws/book/11528/' + n, `Rasm al-muṣḥaf de Shaʿbân Ismâʿîl, p.&nbsp;${p}`)}, traduit` : 'Traduit'} en français pour l’appli.`;
const officiel = (c, s, a) => { let o = OFFICIEL[c]; if (o && Array.isArray(o[0])) o = o.find(x => x[3].includes(`${s}:${a}`)); return o ? `<div class="of"><b>Explication du mushaf de Médine</b><p>${o[0]}</p><p class="src">${sourceDe(o)}</p></div>` : ''; };
const guide = c => GUIDE[c] ? GUIDE[c].s.map(([t, x]) => `<div><dt>${t}</dt><dd>${rich(x)}</dd></div>`).join('') : '';
const more = c => GUIDE[c] ? `<h4>Pour bien comprendre</h4><dl>${guide(c)}</dl>` : '';
// Lâm-alif (لا) : les deux lettres se croisent. En haut, le trait de droite est le lâm, celui de gauche l'alif.
function lamAlif(l, letters) {
  const L = letters.filter(x => !x.stop), i = L.indexOf(l); if (i < 0) return null;
  for (const j of [i, i - 1, i - 2]) { if (L[j]?.b !== 'ل') continue; const h = L[j + 1]?.b === 'ء' && L[j + 2]?.b === 'ا' ? L[j + 1] : null, x = h ? L[j + 2] : L[j + 1]; if (x && 'اأإآٱ'.includes(x.b[0]) && L.indexOf(x) >= i) return { lam: L[j], alif: x, h, me: l === L[j] ? 'lam' : l === x || x.dans === l ? 'alif' : 'h' }; }
  return null;
}
const LA_RULE = 'On lit de droite à gauche : le lâm toujours en premier, l’alif ensuite.';
const laFig = () => `<div class="la">${[['1', 'lâm', 'à droite', 'x1'], ['2', 'alif', 'à gauche', 'x2']].map(([n, t, d, c]) => `<div><i class="${c}" lang="ar">لا</i><span><b>${n}. ${t}</b><br>trait ${d}</span></div>`).join('')}</div>`;
function laPaint() { if (!CSS.highlights || !self.Highlight) return; const H = new Highlight(); document.querySelectorAll('.la i').forEach(e => { const r = new Range(), o = e.className === 'x1' ? 1 : 0; r.setStart(e.firstChild, o); r.setEnd(e.firstChild, o + 1); H.add(r); }); CSS.highlights.set('pale', H); }
function laHTML(l, letters, L) {
  const p = lamAlif(l, letters); if (!p) return '';
  return `<h4>Lâm-alif : quel trait est quelle lettre ?</h4><p>Regardez le <b>haut</b> des deux traits. ${LA_RULE}</p>${laFig()}`;
}
// --- Lignes de la fiche : nom et sens de chaque lettre et de chaque signe ---
// Lettre écrite mais pas prononcée : marquée ainsi par la source, ou wâw / yâʾ sans signe sous un petit alif (règle de la commission du mushaf de Médine)
const sousAlif = (l, L) => 'ويى'.includes(l.b) && !l.d.some(x => x.m) && L[L.indexOf(l) + 1]?.b === '\u0670';
const muette = (l, L) => l.stop ? '' : sousAlif(l, L) ? 'Ne se prononce pas ici : on lit le petit alif écrit au-dessus.' : l.r.some(r => r === 'silent' || r === 'lam_shamsiyyah') ? 'Ne se prononce pas ici.' : '';
function brief(l, m, L, v) { // nom et sens en quelques mots
  const names = l.r.filter(r => RULES[r]).map(r => RULES[r]);
  if (l.stop) return [cap(STOPS[l.b][0]), GUIDE[l.b].b, tileMark(l.b), []];
  if (m) { const M = MARKS[m]; return [cap(M[0]), (GUIDE[m]?.b || M[2]) + tanNote(l, m), signe(l, leSigne(l, m), v), TANWIN.includes(m) || m === A.MADDA || m === A.SUKUN || m === A.SHADDA || m === A.MEEM_UP || m === A.MEEM_LOW ? l.r.filter(r => RULES[r] && NAMED.test(r)).map(r => RULES[r]) : []]; }
  const N = LETTERS[l.b] || ['lettre', '', '', '']; return [cap(N[0]), muette(l, L) || (GUIDE[l.b] ? GUIDE[l.b].b : N[3]), l.c, names];
}
// Grammaire : étiquettes du Quranic Arabic Corpus, traduites une à une, posées sur le morceau du mot affiché
// Contrôle de la fiche : le découpage redonne le verset reçu, et chaque lettre montrée est dans le mot (ـ et أ servent d'appui aux signes)
const entier = v => v.aff.t.map((t, i) => t + v.aff.s[i]).join('') + v.aff.f === v.d[5], duMot = (t, mot) => [...t].every(c => c === 'ـ' || c === 'أ' || mot.includes(c));
function ficheFidele(v, k) { const mot = v.aff.t[k], D = $('det'), txt = q => [...D.querySelectorAll(q)].map(e => e.textContent); return entier(v) && $('big').textContent === mot && txt('.tiles .lt').every(t => duMot(t, mot)) && txt('.sg .q').every(t => mot.includes(t)); }
const segsDe = (v, k) => { const g = v.d[4][k], S1 = describe(g, TAGS); S1.forEach((x, i) => x.vu = v.aff.t[k].slice(g[2 * i], g[2 * i + 2])); return S1; };
// Règles du mot : celles que la source marque sur ses lettres, puis les couleurs qu'elle dessine sans nommer de règle. Rien n'est déduit.
// Quand la même règle est marquée à la fin d'un mot et au début du suivant, les deux mots sont montrés ensemble.
const BITS = ['mu', 'm1', 'm2', 'm4', 'm6', 'gh', 'q', 'tf'], couleursDe = (s, a, k) => { const n = parseInt(CO[(a ? s : 1) - 1][(a || 1) - 1].slice(2 * k, 2 * k + 2), 16) || 0; return BITS.filter((_, i) => n >> i & 1); };
function reglesDe(s, a, k) {
  const v = verse(s, a), L = v.L.filter(l => l.w === k), bout = (j, r) => v.L.filter(l => l.w === j).slice(-2).some(l => l.r.includes(r)), tete = (j, r) => !!v.L.find(l => l.w === j)?.r.includes(r), o = [];
  for (const r of new Set(L.flatMap(l => l.r))) { const f = LIRE[r]; if (!f) continue; const lie = f.n === 5 || f.n === 10 || f.n === 14, de = lie && k && tete(k, r) && bout(k - 1, r) ? k - 1 : k, z = lie && bout(k, r) && tete(k + 1, r) ? k + 1 : k, vues = new Set(); for (let j = de; j <= z; j++) couleursDe(s, a, j).forEach(c => vues.add(c)); o.push({ nom: RULES[r][0], tps: RULES[r][3], source: true, de, a: z, ...f, coul: f.c.filter(c => vues.has(c[0])) }); }
  const dites = new Set(o.flatMap(x => x.coul.map(c => c[0]))); for (const c of couleursDe(s, a, k)) if (!dites.has(c)) { const [nom, tps, f] = COULEUR[c]; o.push({ nom, tps, source: false, de: k, a: k, ...f, coul: f.c }); }
  return o;
}
function reglesHTML(s, a, k) {
  const R = reglesDe(s, a, k); if (!R.length) return '<h2>Règle de lecture</h2><div class="regs"><p>La source ne marque aucune règle de tajwid sur ce mot.</p></div>';
  return `<h2>${R.length > 1 ? 'Règles de lecture' : 'Règle de lecture'}</h2><div class="regs">${R.map(x => `<section class="rg"><h3 class="rn"><i class="dot" style="--c:var(--${x.coul.at(-1)?.[0] || 'line'})"></i>${x.nom}${x.tps ? ` <small>${x.tps}</small>` : ''}</h3>
${x.a > x.de ? `<button class="ecoute" data-ex="${s},${a},${x.de},${x.a}" aria-label="Écouter ces mots"><span lang="ar" dir="rtl">…</span></button>` : ''}
<p class="rd">${arTxt(x.d)}</p>${x.coul.length ? `<ul class="pt">${x.coul.map(([c, t]) => `<li><i class="dot" style="--c:var(--${c})"></i>${arTxt(t)}</li>`).join('')}</ul>` : ''}<p class="rp"><b>Pour la reconnaître.</b> ${arTxt(x.p)}</p><button class="lien" data-lec="${x.n - 1}">Voir la leçon ${x.n} : ${arTxt(LECONS[x.n - 1].t)}</button></section>`).join('')}<p class="src">Règles et couleurs : Quran.com. Explications rédigées pour l’appli, non relues par un enseignant.</p></div>`;
}
function detail() {
  const { s, a, k } = cur, v = verse(s, a), d = v.d, letters = lettres(v, k), segs = segsDe(v, k), root = segs.map(x => x.t.ROOT).find(Boolean), lem = (segs.find(x => x.t.stem) || segs[0]).t.LEM;
  const ligne = (l, i, m, g) => { const [t, x] = brief(l, m, v.L, v); return `<div class="li"><button data-i="${i}" data-m="${m}" aria-expanded="false">${g}<span class="tx"><b>${t}</b><small>${x}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div>`; };
  $('det').innerHTML = `<div class="mot"><div class="big" lang="ar" id="big"><span>${esc(v.aff.t[k])}</span></div><div><p class="gloss">${esc(gloss(d, k))}</p><p class="phon" lang="ar-Latn">${esc(d[2][k])}</p>
<div class="row"><button class="btn" id="w1">Écouter le mot</button><button class="btn s" id="w2">Lentement</button></div><p id="snd" role="status"></p></div></div>
${reglesHTML(s, a, k)}<h2>Lettres et signes</h2><div class="tiles">${letters.map((l, i) => (l.dans ? '' : ligne(l, i, '', `<span class="lt" lang="ar">${esc(l.stop && l.b !== '۞' && l.b !== '۩' ? tileMark(l.b) : l.c)}</span>`)) + (l.dans ? '' : l.d.filter(x => x.m).map(x => ligne(l, i, x.m, `<span class="lt sg1" lang="ar">${signe(l, x, v)}</span>`)).join(''))).join('')}</div><div id="un"></div>
<div><h2>Grammaire</h2>${segs.map(x => `<div class="sg"><i lang="ar" class="q">${esc(x.vu)}</i><div><b>${esc(x.name)}</b>${x.d.length ? '<br>' + esc(x.d.join(', ')) : ''}</div></div>`).join('')}
${lem ? `<div class="sg"><i lang="ar">${esc(lem)}</i><div><b>Forme du dictionnaire</b></div></div>` : ''}${root ? `<div class="sg"><i lang="ar">${esc([...root].join(' '))}</i><div><b>Racine</b></div></div>` : ''}<p class="src">Source : <a href="https://corpus.quran.com/wordmorphology.jsp?location=(${s}:${a || 1}:${k + 1})">Quranic Arabic Corpus</a>, traduit en français.</p>
<p class="src">Sourate ${s}, ${a ? `verset ${a}` : 'basmala'}, mot ${k + 1}</p></div>`;
  if (!ficheFidele(v, k)) return ficheBrute(s, a);
  $('w1').onclick = () => playWord(s, a, k, 1); $('w2').onclick = () => playWord(s, a, k, .6);
  $('det').querySelector('.tiles').onclick = e => { const b = e.target.closest('.li>button'); if (!b) return; const D = $('side'), y = b.getBoundingClientRect().top; cur.clos = b.getAttribute('aria-expanded') === 'true'; cur.l = letters[b.dataset.i]; cur.m = b.dataset.m; one(); D.scrollTop += b.getBoundingClientRect().top - y; const h = D.querySelector('.tete').offsetHeight, r = b.getBoundingClientRect(), R = D.getBoundingClientRect(); if (r.top < R.top + h || !cur.clos && r.bottom > R.top + R.height / 2) D.scrollTop += r.top - R.top - h; }; // la ligne touchée ne bouge pas, sauf si son explication sortirait de l'écran
  document.querySelectorAll(`.vv[data-s="${s}"][data-a="${a}"] .w[data-k="${k}"]`).forEach(e => e.classList.add('sel'));
  $('det').querySelector('.regs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.lec) { fermer(); aller('cours'); $('lec' + b.dataset.lec).scrollIntoView(); } else { const [x, y, i, z] = b.dataset.ex.split(',').map(Number); playWord(x, y, i, 1, z); } };
  bigPaint(); one(); remplir($('det').querySelector('.regs'));
}
function ficheBrute(s, a) { $('det').innerHTML = '<div><p class="ar" lang="ar"></p><p class="src">Le détail de ce mot ne correspond pas au texte reçu. Il n’est pas affiché : voici le texte reçu.</p></div>'; $('det').querySelector('.ar').textContent = recuDe(s, a); }
const bigPaint = () => colorier([$('big').firstChild], cur.s, cur.a, cur.k);
const NOTE = '<p class="red">Cette partie est rédigée pour l’appli. Elle n’a pas été relue par un enseignant.</p>';
function one() {
  const { s, a, k, l, m } = cur, v = verse(s, a), letters = lettres(v, k), i = letters.indexOf(l), u = $('un'); let ici = null;
  $('det').querySelectorAll('.li>button').forEach(b => { const o = !cur.clos && +b.dataset.i === i && b.dataset.m === m; b.setAttribute('aria-expanded', o); b.parentNode.classList.toggle('ou', o); if (o) ici = b.parentNode; });
  u.hidden = !ici; if (!ici) return; ici.append(u);
  const dl = o => { const x = o.filter(x => x[1]); return x.length ? `<dl>${x.map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>` : ''; }, rules = rs => rs.map(r => RULES[r] && `<div class="rl"><span class="dot" style="--c:var(--${RULES[r][1] || 'line'})"></span><span><b>${RULES[r][0]}</b>${RULES[r][3] ? ` (${RULES[r][3]})` : ''}. ${RULES[r][2]}</span></div>`).filter(Boolean).join('');
  const c = m || l.b, tait = m ? '' : muette(l, v.L), of = officiel(m && leSigne(l, m)?.iq ? '\u06E2' : !m && sousAlif(l, v.L) ? '\u0670' : c, s, a), dire = of || !GUIDE[c] ? '' : `<p>${GUIDE[c].b}</p>`; let h;
  if (l.stop) h = dire;
  else if (m) {
    const M = MARKS[m] || ['signe', '', '', ''], tan = TANWIN.includes(m), rs = l.r.filter(r => m === '\u0622' ? /^madd/.test(r) : tan ? /ikhfa$|iqlab|idghaam_(no_)?ghunnah|izhar$|tanwin/.test(r) : m === A.MADDA ? /^madd/.test(r) : m === A.SUKUN ? /qalq|izhar|leen|ikhfa|iqlab/.test(r) : m === A.SHADDA ? /ghunnah|lam_/.test(r) : m === 'ۜ' ? /sak|sad/.test(r) : m === 'ۢ' || m === 'ۭ' ? /iqlab/.test(r) : false);
    h = dire + dl([['Prononciation', `${GUIDE[m] ? '' : M[2]}${tanNote(l, m)}`], ['Tajwid', rules(rs)]]);
  } else {
    const N = LETTERS[l.b] || ['lettre', '', '', ''];
    h = dire + dl([['Prononciation', tait || (GUIDE[l.b] ? '' : N[3])], ['D’où sort le son', !tait && N[2] && N[2][0].toUpperCase() + N[2].slice(1) + '.'], ['Tajwid', rules(l.r)]]) + laHTML(l, letters, v.L);
  }
  u.innerHTML = of + h + more(c) + NOTE; remplir(u); laPaint();
}
// --- Événements ---
$('texte').onclick = e => {
  const w = e.target.closest('.w'), b = e.target.closest('button[data-do]');
  if (w) { const p = w.parentElement; if (w.closest('.v')) mark(+p.dataset.a, false); open(+p.dataset.s, +p.dataset.a, +w.dataset.k, e.target.tagName === 'SMALL' ? null : e, w.firstChild.firstChild); }
  if (b) { const a = +b.closest('.v').id.slice(1), k = key(pref.s, a), t = b.dataset.do; if (t === 'play') { count = 0; playVerse(a); } if (t === 'rec') record(b, k);
    if (t === 'lu' || t === 'rev') { const [x, y, n] = t === 'lu' ? [lus, revoir, 'rev'] : [revoir, lus, 'lu']; if (x[k]) delete x[k]; else { x[k] = 1; delete y[k]; } store.set('lus', lus); store.set('revoir', revoir); b.setAttribute('aria-pressed', !!x[k]); b.parentElement.querySelector(`[data-do=${n}]`).setAttribute('aria-pressed', !!y[k]); } }
};
$('texte').onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('w')) { e.preventDefault(); const p = e.target.parentElement; open(+p.dataset.s, +p.dataset.a, +e.target.dataset.k); } };
$('nav').onclick = e => e.target.dataset.go && show(+e.target.dataset.go);
const poseFiche = () => { $('side').style.bottom = document.querySelector('footer.pl').offsetHeight + 'px'; }; addEventListener('resize', poseFiche); // la barre d'écoute reste accessible
const fermer = () => { const e = document.querySelector('.w.sel'), y = e?.getBoundingClientRect().top; $('side').classList.remove('open'); document.body.classList.remove('fiche'); if (e?.isConnected) scrollBy({ top: e.getBoundingClientRect().top - y, behavior: 'instant' }); document.querySelectorAll('.w.sel').forEach(e => e.classList.remove('sel')); };
$('ferme').onclick = fermer; document.addEventListener('keydown', e => { if (e.key === 'Escape' && !N.on && !document.querySelector('dialog[open]')) fermer(); });
$('sourate').innerHTML = S.map((x, i) => `<option value="${i + 1}">${i + 1}. ${esc(x[1])} (${esc(x[2])})</option>`).join('');
$('sourate').onchange = e => show(+e.target.value);
$('verset').onchange = e => { const a = Math.max(1, Math.min(S[pref.s - 1][4].length, +e.target.value || 1)); stop(); mark(a, true); };
$('recit').innerHTML = RECIT.map(r => `<option value="${r[0]}">${esc(r[1])}</option>`).join(''); $('recit').value = pref.rec;
$('recit').onchange = e => { const p = playing; stop(); pref.rec = e.target.value; save(); prep(pref.rec); if (p) playVerse(pref.a); };
// Couleurs de l'écran : celles de l'appareil tant qu'aucun choix n'est fait
const teinte = () => { const c = document.documentElement.dataset.c; document.querySelectorAll('.tc button').forEach(b => b.setAttribute('aria-pressed', pref.th !== 'perso' && b.dataset.c === c)); };
document.querySelectorAll('.tc button').forEach(b => b.onclick = () => choisir(b.dataset.c)); teinte();
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change', e => { if (!pref.th) { document.documentElement.dataset.c = e.matches ? 'nuit' : 'blanc'; teinte(); } });
// Retour au menu, visible dès qu'on a descendu la page
addEventListener('scroll', () => { const h = $('haut'); h.hidden = scrollY < 500; if (!h.hidden) h.style.bottom = document.querySelector('footer.pl').offsetHeight + 14 + 'px'; }, { passive: true });
$('haut').onclick = () => { scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); document.querySelector('[aria-current=page]').focus({ preventScroll: true }); };
for (const k of ['tj', 'nr', 'g', 'p', 'fr']) $('t-' + k).onclick = () => { pref[k] = !pref[k]; modes(); if (k === 'tj') repaint(); };
$('plus').onclick = () => { pref.fs = Math.min(64, pref.fs + 4); modes(); }; $('moins').onclick = () => { pref.fs = Math.max(24, pref.fs - 4); modes(); };
for (const k of ['vit', 'rep', 'pau']) { $(k).value = pref[k]; $(k).onchange = e => { pref[k] = e.target.value; save(); if (k === 'vit') au.playbackRate = +pref.vit; }; }
// Agrandit et centre chaque symbole d'après la place réelle de son dessin (le caractère ne change pas)
const grandir = () => document.fonts.load('80px "Hafs"').then(() => { const x = document.createElement('canvas').getContext('2d'); x.direction = 'rtl'; x.textAlign = 'center'; document.querySelectorAll('.sy>span').forEach(e => {
  x.font = '100px "Hafs"'; const m = x.measureText(e.textContent), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, k = Math.min(1.7, 80 / h, 88 / w);
  e.style.fontSize = 100 * k + 'px'; e.style.transform = `translate(${(m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 * k}px,${((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent)) / 2 * k}px)`; }); });
const sym = c => `<details><summary><i class="sy" lang="ar"><span>${/\p{Mn}/u.test(c) ? tileMark(c) : c}</span></i><span><b>${cap((STOPS[c] || MARKS[c] || LETTERS[c])[0])}</b>. ${GUIDE[c].b}</span></summary><dl>${guide(c)}</dl></details>`;
document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => b.closest('dialog').close());
$('b-leg').onclick = () => { $('legc').innerHTML = Object.entries(GROUPS).map(([g, n]) => `<h3 id="r-${g}" class="gh"><i class="dot" style="--c:var(--${g})"></i>${n}</h3>` + Object.values(RULES).filter(r => r[1] === g).map(r => `<div class="rl"><span class="dot" style="--c:var(--${g})"></span><span><b>${r[0]}</b>${r[3] ? ` (${r[3]})` : ''}. ${r[2]}</span></div>`).join('')).join('') + `<h3 style="margin-top:16px">Sans couleur, expliquées au clic</h3>` + Object.values(RULES).filter(r => !r[1]).map(r => `<div class="rl"><span class="dot"></span><span><b>${r[0]}</b>${r[3] ? ` (${r[3]})` : ''}. ${r[2]}</span></div>`).join(''); $('legc').innerHTML += [['Signes d’arrêt et repères', Object.keys(STOPS).filter(c => c !== 'ۙ')], ['Voyelles et autres signes', Object.keys(MARKS).filter(c => c !== 'ۭ')], ['Lettres particulières', ['ٰ', 'ۥ', 'ۦ', 'ٱ', 'ة', 'ى', 'ء']]].map(([t, cs]) => `<h3 style="margin-top:16px">${t}</h3>` + cs.map(sym).join('')).join('') + `<details><summary><i class="sy" lang="ar">لا</i><span><b>Lâm-alif</b>. Deux lettres croisées. ${LA_RULE}</span></summary><p>Regardez le haut des deux traits :</p>${laFig()}<p>Les signes posés du côté droit appartiennent au lâm, ceux du côté gauche à l’alif.</p></details>`; laPaint(); $('leg').showModal(); grandir(); $('leg').scrollTop = 0; };
$('b-prog').onclick = () => {
  const by = {}, n = Object.keys(lus).length, rv = Object.keys(revoir); Object.keys(lus).forEach(k => { const s = +k.split(':')[0]; by[s] = (by[s] || 0) + 1; });
  $('progc').innerHTML = `<h2>Mes progrès</h2><p>${n} verset${n > 1 ? 's' : ''} que je sais lire sur 6 236</p><progress max="6236" value="${n}"></progress>${rv.length ? `<h3 style="margin-top:16px">À revoir</h3><div class="occ">${rv.map(k => `<button data-k="${k}">${esc(S[k.split(':')[0] - 1][1])} ${k}</button>`).join('')}</div>` : ''}${Object.keys(by).length ? '<h3 style="margin-top:16px">Par sourate</h3>' + Object.keys(by).map(s => `<p>${esc(S[s - 1][1])} : ${by[s]} sur ${S[s - 1][4].length}</p><progress max="${S[s - 1][4].length}" value="${by[s]}"></progress>`).join('') : '<p>Appuyez sur « Je sais le lire » sous un verset pour le compter ici.</p>'}<p class="src">Ces progrès sont gardés dans ce navigateur, sur cet appareil.</p>`;
  $('progc').onclick = e => { const k = e.target.dataset.k; if (k) { $('prog').close(); show(...k.split(':').map(Number)); } }; $('prog').showModal(); };
$('lgd').innerHTML = Object.entries(SHORT).map(([g, n]) => `<button data-g="${g}" style="--c:var(--${g})"><i class="dot"></i>${n}</button>`).join(''); $('lgd').onclick = e => { const g = e.target.closest('button')?.dataset.g; if (g) { $('b-leg').onclick(); document.getElementById('r-' + g).scrollIntoView(); } };
// --- Affichage du cours et des subtilités ---
const arTxt = t => esc(t).replace(/\[(\d+:\d+)\|(\d+-\d+)\]|[\u0621-\u065F\u0670-\u06ED\u08F0-\u08F2]+(?: [\u0621-\u065F\u0670-\u06ED]+)*|ـ[\u064B-\u0670\u06D6-\u06ED]+/g, (m, r, w) => r ? cite(r, w, ' class="q"') : `<bdi lang="ar"${m[0] === 'ـ' ? ' class="q sgn"' : ''}>${m[0] === 'ـ' && m.length === 2 ? tileMark(m[1]) : m}</bdi>`);
function exemple(e) { // mots du verset, avec leurs couleurs de tajwid
  const [r, p, l, n] = e.split('|'), [s, a] = r.split(':').map(Number), [k, z] = p.split('-').map(Number);
  return `<li><button class="ecoute" data-ex="${s},${a},${k},${z}" aria-label="Écouter ${esc(l)}"><span lang="ar" dir="rtl">…</span></button><div><b class="snd">${esc(l)}</b>${n ? `<br>${arTxt(n)}` : ''}<br><button class="lien" data-va="${s},${a},${k}">Voir le verset ${r}</button></div></li>`;
}
const cas = k => k ? `<table><tbody>${k.map(([a, d, x, n, g]) => `<tr><th scope="row"><bdi lang="ar"${/^\p{Mn}/u.test(a) ? ' class="q"' : ''}>${/^\p{Mn}/u.test(a) ? a.split(' ').map(m => tileMark(m)).join(' ') : a}</bdi>${d ? `<small>${d}</small>` : ''}</th><td${g ? ` style="border-color:var(--${g})"` : ''}>${x}${n ? `<small>Nom : <b>${n}</b></small>` : ''}</td></tr>`).join('')}</tbody></table>` : '';
let vue = 'lire';
const regle = x => { const [n, ...d] = x.split(' :: '); return d.length ? `<b>${arTxt(n)}.</b> ${arTxt(d.join(''))}` : arTxt(x); };
const nom = z => { const [n, ar, d] = z.split('|'); return `<p class="nom">Nom de la règle : <b>${esc(n)}</b> <bdi lang="ar">${ar}</bdi> <span>(${esc(d)})</span></p>`; };
const methode = ([t, li, suite]) => `<div class="meth"><p><b>${arTxt(t)}</b></p><ol>${li.map(x => typeof x === 'string' ? `<li>${arTxt(x)}</li>` : `<li>${arTxt(x[0])}<ul>${x.slice(1).map(y => `<li>${arTxt(y)}</li>`).join('')}</ul></li>`).join('')}</ol>${suite ? `<p>8 mots font exception. <button class="btn s" data-aller="lec${suite}">Voir la leçon ${suite + 1}</button></p>` : ''}</div>`;
const lecon = (l, i) => `<section class="lec" id="lec${i}"><div><h3>${i + 1}. ${arTxt(l.t)}</h3>${nom(l.z)}<p class="ret">${arTxt(l.b)}</p>${l.m ? methode(l.m) : ''}${l.x.length ? `<ul>${l.x.map(x => `<li>${regle(x)}</li>`).join('')}</ul>` : ''}${cas(l.k)}${l.c.length ? `<p class="coul">${l.c.map(g => `<span><i class="dot" style="--c:var(--${g})"></i>${GROUPS[g]}</span>`).join('')}</p>` : ''}${l.n ? `<p>${l.n}</p>` : ''}<p><b>L’erreur fréquente.</b> ${arTxt(l.f)}</p><p><b>À vous.</b> ${arTxt(l.g[1])}</p><div class="row"><button class="btn" data-va="${l.g[0]},1">Ouvrir la sourate ${l.g[0]}</button><button class="btn s" data-ok="${i}" aria-pressed="${!!pref.lec?.[i]}">${pref.lec?.[i] ? 'Leçon acquise ✓' : 'Je maîtrise cette leçon'}</button></div></div><div><h4>Exemples <small>${l.v || ''}</small></h4><ul class="exs">${l.e.map(exemple).join('')}</ul></div></section>`;
const avance = () => { const n = LECONS.filter((_, i) => pref.lec?.[i]).length; $('avance').innerHTML = `<label>${n} leçon${n > 1 ? 's' : ''} sur ${LECONS.length}<progress max="${LECONS.length}" value="${n}"></progress></label>`; };
function pageCours() {
  $('page').innerHTML = `<h1>Cours de tajwid</h1><p class="intro">Une leçon = une règle. Lisez-la, écoutez les exemples, puis entraînez-vous sur la sourate proposée.</p><div id="avance"></div><nav aria-label="Leçons">${LECONS.map((l, i) => `<button data-aller="lec${i}">${i + 1}. ${arTxt(l.t)}</button>`).join('')}</nav><section class="lec" id="signes"><div><h3>Les signes à connaître avant de commencer</h3><p>Les leçons emploient tous ces signes. Revenez ici si vous en oubliez un.</p></div>${cas(SIGNES.map(([c, n, x, l]) => [c, n, x + (l ? ` <small>Leçon ${l}</small>` : ''), '', '']))}</section>${PARTIES.map(([t, d], p) => `<h2>${t}</h2><p class="intro">${d}</p>${LECONS.map((l, i) => l.p === p ? lecon(l, i) : '').join('')}`).join('')}<p class="src">Ce cours suit la lecture de Hafs d’après ʿÂṣim. Il n’a pas été relu par un enseignant : faites corriger votre lecture par quelqu’un.</p>`; avance();
}
function pageSubtil() {
  const symb = [...Object.keys(MARKS).filter(c => !'ًٌٍَُِْۭ'.includes(c)), 'ٰ', 'ۥ', 'ۦ', 'ٱ', 'ة', 'ى', 'ء'];
  $('page').innerHTML = `<h1>Subtilités</h1><p class="intro">Tout ce qui sort de l’ordinaire : signes rares, mots uniques, exceptions. Les voyelles de base et le tanwin n’y sont pas.</p><label class="cher">Chercher<input id="cher" type="search" placeholder="hamza, arrêt, 18:63…"></label><nav aria-label="Rubriques"><button data-aller="sub-s">Les symboles</button>${SUBTIL.map(([t], i) => `<button data-aller="sub${i}">${arTxt(t)}</button>`).join('')}</nav>
<section id="sub-s" class="rub"><h2>Les symboles</h2><p class="intro">Cliquez sur un symbole pour l’explication complète.</p><div class="symb">${[...symb, ...Object.keys(STOPS)].filter(c => !'ۣۙ'.includes(c)).map(sym).join('')}</div></section>${SUBTIL.map(([t, xs], i) => `<section class="rub" id="sub${i}"><h2>${arTxt(t)}</h2><div class="cartes">${xs.map(([n, d, e, z]) => `<article class="card"><h3>${arTxt(n)}</h3>${z ? `<p class="nom">Nom : <b>${arTxt(z)}</b></p>` : ''}<p>${arTxt(d)}</p>${e.length ? `<ul class="exs">${e.map(exemple).join('')}</ul>` : ''}</article>`).join('')}</div></section>`).join('')}<p id="rien" hidden>Aucun résultat. Essayez un autre mot.</p><p class="src">Lecture de Hafs d’après ʿÂṣim. Quand plusieurs lectures sont admises, elles sont indiquées. Page non relue par un enseignant.</p>`;
  const nu = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u0670\u06D6-\u06ED\u08F0-\u08F2ʿʾ’']/g, '').replace(/ٱ/g, 'ا');
  $('cher').oninput = e => { const q = nu(e.target.value.trim()); let n = 0; $('page').querySelectorAll('.rub').forEach(r => { let m = 0; const all = nu(r.querySelector('h2').textContent).includes(q); r.querySelectorAll('article,details').forEach(x => { x.hidden = !all && !nu(x.textContent).includes(q); if (!x.hidden) m++; }); r.hidden = !m; n += m; }); $('rien').hidden = n > 0; };
}
function peindrePage() { grandir(); remplir($('page')); }
function aller(v) {
  stop(); if (vue === 'lire') aller.y = scrollY; vue = v; document.body.dataset.vue = v; document.querySelectorAll('[data-onglet]').forEach(b => b.dataset.onglet === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (v === 'lire') { $('page').innerHTML = ''; repaint(); scrollTo(0, aller.y || 0); return; }
  if (v === 'nuit') { pageNuit(); scrollTo(0, 0); return; }
  (v === 'cours' ? pageCours : pageSubtil)(); peindrePage(); scrollTo(0, 0);
}
document.querySelectorAll('[data-onglet]').forEach(b => b.onclick = () => aller(b.dataset.onglet));
$('page').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.ex) { const [s, a, k, z] = d.ex.split(',').map(Number); playWord(s, a, k, 1, z); }
  else if (d.va) { const [s, a, k] = d.va.split(',').map(Number); aller('lire'); show(s, a).then(ok => { if (ok && k >= 0 && !brut(s, a).brut) open(s, a, k); }); }
  else if (d.aller) document.getElementById(d.aller).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  else if (d.ok) { (pref.lec ||= {})[d.ok] = !pref.lec[d.ok]; save(); b.setAttribute('aria-pressed', pref.lec[d.ok]); b.textContent = pref.lec[d.ok] ? 'Leçon acquise ✓' : 'Je maîtrise cette leçon'; avance(); }
};
//%%NUIT%%
if (pref.th) ecran(pref.th);
// Sur l'adresse web, une page gardée en mémoire par l'appareil se met à jour seule, jamais pendant une lecture
const occupe = () => document.hidden || playing || !$('nuit').hidden || $('side').classList.contains('open');
async function aJour() {
  if (!location.hostname.endsWith('.github.io') || occupe()) return;
  try { const r = await fetch('version.txt?' + Date.now(), { cache: 'no-store' }), v = (await r.text()).trim(); if (r.ok && !occupe() && v && v.length < 40 && v !== '%%VERSION%%' && sessionStorage.maj !== v) { sessionStorage.maj = v; location.replace(location.pathname + '?v=' + encodeURIComponent(v) + location.hash); } } catch {}
}
document.addEventListener('visibilitychange', aJour); aJour();
prep('Husary_64kbps'); prep(pref.rec); modes(); show(pref.s, pref.a);
// Lien direct vers une leçon : #lecon-11
const lienLecon = () => { const n = location.hash.match(/^#lecon-(\d+)$/); if (n && LECONS[n[1] - 1]) { aller('cours'); setTimeout(() => $('lec' + (n[1] - 1)).scrollIntoView(), 60); } }; addEventListener('hashchange', lienLecon); lienLecon();
})();
