// --- Tahajjud : programme de la nuit et lecture plein écran, sans gestes inutiles pendant la prière ---
const nuit = Object.assign({ mode: 'defile', wpm: 50, fat: true, p1: 90, p2: 180, fd: 50, fg: 72, th: 'nuit', ct: '#1a1a1a', cf: '#e8f0e4', auto: true, tr: true, inv: false, fill: 0, n: 4, mn: 4, sr: 67, last: null, pos: 0, prog: [[67, 1, 12], [67, 13, 30], [32, 1, 15], [32, 16, 30], [87, 1, 19, 2], [109, 1, 6, 2], [112, 1, 4, 1]] }, store.get('nuit', {}));
// 4e valeur d'un passage : 1 = witr, une seule rakʿa, toujours la dernière ; 2 = shafʿ, les deux rakʿât juste avant ; les deux sont gardés d'une nuit à l'autre
nuit.prog.filter(p => p[3] === 1).slice(0, -1).forEach(p => { p[3] = 2; });
const nSave = () => store.set('nuit', nuit), nv = s => S[s - 1][4].length, mots = (s, a, b) => { let n = 0; for (let i = a; i <= b; i++) n += S[s - 1][4][i - 1][0].split(' ').length; return n; };
const MODES = { page: ['Page du mushaf', '15 lignes, coupées comme dans le mushaf de Médine. Vous tournez la page.'], defile: ['Défilement', 'Grand texte qui avance seul à votre vitesse, ou que vous faites glisser.'], grand: ['Un verset à la fois', 'Texte très grand, lisible de loin. Un toucher par verset.'] };
const THEMES = { mushaf: ['Mushaf', '#1b130a', '#fbf4e0'], blanc: ['Noir sur blanc', '#111111', '#ffffff'], noir: ['Blanc sur noir', '#ffffff', '#000000'], nuit: ['Nuit', '#e6eeec', '#071519'], doux: ['Nuit douce', '#a3b1b0', '#071519'], perso: ['Mes couleurs', '', ''] };
const clair = h => { const n = parseInt(h.slice(1), 16); return .3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255) > 128; };
function theme() { const p = nuit.th === 'perso', c = p ? clair(nuit.cf) : /mushaf|blanc/.test(nuit.th); X.className = 'th-' + nuit.th + (c ? ' cl' : '') + (nuit.tr ? ' tr' : '') + (N.fini && N.ecran === 'defile' ? ' fp' : ''); for (const [v, x] of [['--t', nuit.ct], ['--f', nuit.cf]]) p ? X.style.setProperty(v, x) : X.style.removeProperty(v); }
const arN = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]), fin1 = a => `<span class="fv">۝${arN(a)}</span>`;
const mm = t => t < 60 ? `${t} s` : `${Math.floor(t / 60)} min${t % 60 ? ' ' + String(t % 60).padStart(2, '0') : ''}`;
const dureeX = ([s, a, b]) => (mots(s, a, b) + (nuit.fat ? 29 : 0)) / nuit.wpm, duree = p => dureeX(p) < .75 ? '&lt; 1' : Math.round(dureeX(p));
const plage = ([s, a, b]) => a === b ? `verset ${a}` : `versets ${a} à ${b}`;
const rang = k => { const P = nuit.prog, g = P[k][3] || 0, m = p => (p[3] || 0) === g; return [P.slice(0, k + 1).filter(m).length, P.filter(m).length]; };
const nomK = k => { const g = nuit.prog[k][3], [i, n] = rang(k); return g === 1 ? 'Witr' : g === 2 ? `Shafʿ, rakʿa ${i} sur ${n}` : `Rakʿa ${i} sur ${n}`; };
const nomC = k => { const g = nuit.prog[k][3], i = rang(k)[0]; return g === 1 ? 'Witr<small>1 rakʿa</small>' : g === 2 ? `Shafʿ<small>rakʿa ${i}</small>` : `Rakʿa ${i}`; };
const sajda = ([s, a, b]) => { for (let i = a; i <= b; i++) if (S[s - 1][4][i - 1][0].includes('۩')) return i; return 0; };
const apres = ([s, a]) => a < nv(s) ? [s, a + 1] : [s % 114 + 1, 1];
let edite = -1;
const manque = () => { const n = g => nuit.prog.filter(p => p[3] === g).length; return [n(2) < 2 && 'le shafʿ', !n(1) && 'le witr'].filter(Boolean); };

function suite(deb, n, min) { // passages d'environ « min » minutes, sans couper un verset ni mélanger deux sourates
  const out = []; let [s, a] = deb; const but = Math.max(15, min * nuit.wpm - (nuit.fat ? 29 : 0));
  for (let k = 0; k < n; k++) { let b = a; while (b < nv(s) && mots(s, a, b) < but) b++; if (nv(s) - b < 3 && mots(s, b, nv(s)) < but / 3) b = nv(s); out.push([s, a, b]); [s, a] = apres([s, b]); }
  return out;
}
function partage(s, n) { // une sourate en parts proches, au verset près
  const N = nv(s), all = mots(s, 1, N), out = []; n = Math.min(n, N); let a = 1, fait = 0;
  for (let k = 1; k <= n; k++) { let b = a; const max = N - (n - k); while (b < max && fait + mots(s, a, b) + mots(s, b + 1, b + 1) / 2 <= all * k / n) b++; if (k === n) b = N; out.push([s, a, b]); fait += mots(s, a, b); a = b + 1; }
  return out;
}
const optS = v => S.map((s, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>${i + 1}. ${esc(s[1])}</option>`).join('');
const optV = (o, v) => o.map(([x, t]) => `<option value="${x}"${String(x) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
function pageNuit() {
  const P = nuit.prog, deb = nuit.last ? apres(nuit.last) : [67, 1], tot = Math.max(1, Math.round(P.reduce((n, p) => n + dureeX(p), 0))), f = nuit.fill, act = document.activeElement?.id;
  $('page').innerHTML = `<h1>Tahajjud</h1><p class="intro">Préparez les versets de chaque rakʿa, posez la tablette devant vous, puis lisez sans rien chercher.</p>
<div class="nu"><section><div class="nt"><h2>Programme de la nuit</h2><span>${P.length ? `${P.length} rakʿât${P.some(p => p[3]) ? ` avec ${[[2, 'le shafʿ'], [1, 'le witr']].filter(([g]) => P.some(p => p[3] === g)).map(x => x[1]).join(' et ')}` : ''}, environ ${tot} min à ${nuit.wpm} mots par minute` : ''}</span></div>
<ol class="np">${P.map((p, i) => { const j = sajda(p); return `<li><button class="nl" data-n="edit" data-i="${i}" aria-expanded="${edite === i}"><span class="nk">${nomC(i)}</span><span><b>${esc(S[p[0] - 1][1])}</b><small>${plage(p)}${j ? `, prosternation au verset ${j}` : ''}</small></span><i lang="ar" dir="rtl">${esc(S[p[0] - 1][0])}</i><span>${duree(p)} min</span></button>${edite === i ? `<div class="ne"><label>Sourate<select id="ne-s">${optS(p[0])}</select></label><label>Du verset<input id="ne-a" type="number" inputmode="numeric" min="1" max="${nv(p[0])}" value="${p[1]}"></label><label>Au verset<input id="ne-b" type="number" inputmode="numeric" min="1" max="${nv(p[0])}" value="${p[2]}"></label><button class="btn s" data-n="haut"${i && P[i - 1][3] === p[3] ? '' : ' disabled'}>Monter</button><button class="btn s" data-n="sup">Supprimer</button><button class="btn" data-n="ok">Terminé</button></div>` : ''}</li>`; }).join('')}</ol>${P.length ? '' : '<p class="intro">Aucun passage pour l’instant. Ajoutez une rakʿa ou remplissez le programme.</p>'}
<div class="row"><button class="btn s" data-n="plus">Ajouter une rakʿa</button>${manque().length ? `<button class="btn s" data-n="witr">Ajouter ${manque().join(' et ')}</button>` : ''}${P.length ? '<button class="btn s" data-n="vide">Tout effacer</button>' : ''}</div>
${P.length ? `<div class="row nd"><button class="btn" data-n="go">Commencer la lecture</button>${nuit.pos > 0 && nuit.pos < P.length ? `<button class="btn s" data-n="rep">Reprendre à ${nomK(nuit.pos)}</button>` : ''}</div>` : ''}</section>
<section><h2>Remplir automatiquement</h2><div class="ns" role="group" aria-label="Façon de remplir">${['Reprendre la suite', 'Répartir une sourate'].map((t, i) => `<button data-n="fill" data-i="${i}" aria-pressed="${f === i}">${t}</button>`).join('')}</div>
${f ? `<div class="nf"><label>Sourate<select id="nf-sr">${optS(nuit.sr)}</select></label><label>Nombre de rakʿât<select id="nf-n">${optV([2, 4, 6, 8, 10, 12].map(x => [x, x]), nuit.n)}</select></label></div>`
    : `<p>${nuit.last ? `Vous vous êtes arrêté à ${esc(S[nuit.last[0] - 1][1])}, verset ${nuit.last[1]}.` : 'L’appli retiendra où vous vous arrêtez chaque nuit.'} La suite commence ici :</p><div class="nf"><label>Sourate<select id="nf-s">${optS(deb[0])}</select></label><label>Verset<input id="nf-a" type="number" inputmode="numeric" min="1" value="${deb[1]}"></label><label>Nombre de rakʿât<select id="nf-n">${optV([2, 4, 6, 8, 10, 12].map(x => [x, x]), nuit.n)}</select></label><label>Durée d’une rakʿa<select id="nf-mn">${optV([2, 3, 4, 5, 7, 10, 15, 20].map(x => [x, x + ' min']), nuit.mn)}</select></label></div>`}
<div class="row"><button class="btn s" data-n="remplir">Remplir le programme</button></div>${P.some(p => p[3]) ? '<p class="src np0">Le shafʿ et le witr ne changent pas.</p>' : ''}
<h2>Affichage</h2><div class="nm" role="group" aria-label="Affichage">${Object.entries(MODES).map(([m, [t, d]]) => `<button data-n="mode" data-i="${m}" aria-pressed="${nuit.mode === m}"><b>${t}</b><small>${d}</small></button>`).join('')}</div>
<h2>Couleurs</h2><div class="nt5" role="group" aria-label="Couleurs">${Object.entries(THEMES).map(([k, [t, c, f]]) => `<button data-n="th" data-i="${k}" aria-pressed="${nuit.th === k}"><i lang="ar" style="color:${c || nuit.ct};background:${f || nuit.cf}">ٱللَّهُ</i>${t}</button>`).join('')}</div>
${nuit.th === 'perso' ? `<div class="nf"><label>Couleur du texte<input id="nr-ct" type="color" value="${nuit.ct}"></label><label>Couleur du fond<input id="nr-cf" type="color" value="${nuit.cf}"></label></div>` : ''}
<h2>Réglages</h2><div class="nf"><label>Votre vitesse de lecture<select id="nr-wpm">${optV([30, 35, 40, 45, 50, 55, 60, 70, 80, 90, 100, 120].map(x => [x, x + ' mots par minute']), nuit.wpm)}</select></label><label>Al-Fatiha<select id="nr-fat">${optV([[1, 'affichée avant chaque passage'], [0, 'non affichée']], +nuit.fat)}</select></label><label>Reprise après une rakʿa impaire<select id="nr-p1">${optV([[0, 'quand je touche'], ...[45, 60, 90, 120, 150, 180].map(x => [x, 'après ' + mm(x)])], nuit.p1)}</select></label><label>Reprise après deux rakʿât (salâm)<select id="nr-p2">${optV([[0, 'quand je touche'], ...[90, 120, 180, 240, 300, 420].map(x => [x, 'après ' + mm(x)])], nuit.p2)}</select></label><label>Traduction sous les mots<select id="nr-tr">${optV([[1, 'affichée'], [0, 'masquée']], +nuit.tr)}</select></label><label>Défilement<select id="nr-auto">${optV([[1, 'avance tout seul'], [0, 'avec le doigt seulement']], +nuit.auto)}</select></label><label>Télécommande : flèche qui avance<select id="nr-inv">${optV([[0, 'droite'], [1, 'gauche']], +nuit.inv)}</select></label></div>
<p class="src">Une télécommande ou une pédale Bluetooth qui tourne les pages fonctionne comme un clavier : elle avance ou recule, et met en pause le défilement. ${navigator.wakeLock ? 'L’écran reste allumé pendant la lecture.' : 'Ce navigateur ne sait pas garder l’écran allumé : réglez la mise en veille de l’appareil sur « jamais » avant de commencer.'}</p></section></div>`;
  if (act && $(act)) $(act).focus();
}
$('page').addEventListener('click', e => {
  const b = e.target.closest('[data-n]'); if (!b) return; const i = b.dataset.i, P = nuit.prog; let foc;
  switch (b.dataset.n) {
    case 'edit': edite = edite === +i ? -1 : +i; foc = `[data-n=edit][data-i="${i}"]`; break;
    case 'ok': foc = `[data-n=edit][data-i="${edite}"]`; edite = -1; break;
    case 'sup': P.splice(edite, 1); edite = -1; nuit.pos = 0; foc = '[data-n=plus]'; break;
    case 'haut': [P[edite - 1], P[edite]] = [P[edite], P[edite - 1]]; edite--; nuit.pos = 0; foc = '[data-n=haut]'; break;
    case 'plus': { const w = P.findIndex(p => p[3]), at = w < 0 ? P.length : w, d = at ? apres([P[at - 1][0], P[at - 1][2]]) : nuit.last ? apres(nuit.last) : [67, 1]; P.splice(at, 0, suite(d, 1, nuit.mn)[0]); edite = at; nuit.pos = 0; foc = '#ne-s'; break; }
    case 'witr': { const a = P.filter(p => !p[3]), c = P.filter(p => p[3] === 2), w = P.filter(p => p[3] === 1); for (const x of [[87, 1, 19, 2], [109, 1, 6, 2]]) if (c.length < 2 && !c.some(p => p[0] === x[0])) c.push(x); nuit.prog = [...a, ...c, ...(w.length ? w : [[112, 1, 4, 1]])]; edite = -1; nuit.pos = 0; foc = `[data-n=edit][data-i="${a.length}"]`; break; }
    case 'vide': nuit.prog = []; edite = -1; nuit.pos = 0; foc = '[data-n=plus]'; break;
    case 'fill': nuit.fill = +i; foc = `[data-n=fill][data-i="${i}"]`; break;
    case 'th': nuit.th = i; foc = `[data-n=th][data-i="${i}"]`; break;
    case 'mode': nuit.mode = i; foc = `[data-n=mode][data-i="${i}"]`; break;
    case 'remplir': { const s = +$('nf-s')?.value; nuit.prog = (nuit.fill ? partage(nuit.sr, nuit.n) : suite([s, Math.min(Math.max(1, +$('nf-a').value || 1), nv(s))], nuit.n, nuit.mn)).concat(P.filter(p => p[3])); edite = -1; nuit.pos = 0; foc = '[data-n=go]'; break; }
    case 'go': return lireNuit(0);
    case 'rep': return lireNuit(nuit.pos);
  }
  nSave(); pageNuit(); $('page').querySelector(foc)?.focus();
});
$('page').addEventListener('change', e => {
  const t = e.target, v = t.value, p = nuit.prog[edite]; if (!/^n[efr]-/.test(t.id)) return;
  if (t.id === 'ne-s') { p[0] = +v; p[1] = 1; p[2] = Math.min(nv(+v), suite([+v, 1], 1, nuit.mn)[0][2]); }
  else if (t.id === 'ne-a') { p[1] = Math.min(Math.max(1, Math.round(+v) || 1), nv(p[0])); p[2] = Math.max(p[1], p[2]); }
  else if (t.id === 'ne-b') { p[2] = Math.min(Math.max(1, Math.round(+v) || 1), nv(p[0])); p[1] = Math.min(p[1], p[2]); }
  else if (t.id === 'nf-s') { $('nf-a').value = 1; $('nf-a').max = nv(+v); return; }
  else if (t.id === 'nf-a') { t.value = Math.min(Math.max(1, Math.round(+v) || 1), nv(+$('nf-s').value)); return; }
  else { const k = { sr: 'sr', n: 'n', mn: 'mn', wpm: 'wpm', p1: 'p1', p2: 'p2', fat: 'fat', auto: 'auto', tr: 'tr', inv: 'inv', ct: 'ct', cf: 'cf' }[t.id.slice(3)]; nuit[k] = /^(fat|auto|tr|inv)$/.test(k) ? v === '1' : /^c/.test(k) ? v : +v; if (t.id.startsWith('nf')) return nSave(); }
  if (t.id.startsWith('ne')) nuit.pos = 0;
  nSave(); pageNuit();
});

// Pages du mushaf : mots et lignes
let MU = null;
async function mushaf() {
  if (MU) return MU; const L = await load('d-mushaf'), V = [], pg = {}; let w = 0;
  S.forEach((s, i) => s[4].forEach((v, j) => { V.push([w, i + 1, j + 1]); w += v[0].split(' ').length; }));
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
const N = { on: false }, X = $('nuit'), mot = (s, a, k) => S[s - 1][4][a - 1][0].split(' ')[k], BAS = () => esc(S[0][4][0][0].split(' ').map(disp).join(' '));
// Mots i à j d'un verset ; le sens de chaque mot est dessous, visible seulement si « Traduction » est active
const motsV = (s, a, i = 0, j = 1e4, fin = true) => { const v = S[s - 1][4][a - 1], w = v[0].split(' '); return w.slice(i, j).map((x, k) => `<span class="mo">${esc(disp(x))}${fin && i + k === w.length - 1 ? '\u00a0' + fin1(a) : ''}<small lang="fr" dir="ltr">${esc(v[3][i + k] || '')}</small></span>`).join(' '); }, BASV = () => motsV(1, 1, 0, 4, false);
const blocs = k => { const [s, a, b] = nuit.prog[k]; return (nuit.fat ? [[1, 1, 7]] : []).concat([[s, a, b]]); };
async function veille(on) { try { if (on) { if (navigator.wakeLock && !N.wl) { N.wl = await navigator.wakeLock.request('screen'); N.wl.addEventListener('release', () => { N.wl = null; }); if (!N.on) N.wl.release(); } } else if (N.wl) await N.wl.release(); } catch { N.wl = null; } }
document.addEventListener('visibilitychange', () => { if (N.on && !document.hidden) veille(true); });
async function lireNuit(k) {
  stop(); hideTip(); N.on = true; N.foc = scrollY; X.hidden = false; N.fini = false; theme(); document.documentElement.style.overflow = 'hidden';
  try { X.requestFullscreen?.().catch(() => {}); } catch {} veille(true);
  await mushaf(); await document.fonts.load('40px "Amiri Quran"'); if (N.on) rakaa(k);
}
function quitter() { if (!N.on) return; N.on = false; arret(); clearInterval(N.cd); clearTimeout(N.end); veille(false); try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} X.hidden = true; X.innerHTML = ''; document.documentElement.style.overflow = ''; nSave(); pageNuit(); scrollTo(0, N.foc); $('page').querySelector('[data-n=rep],[data-n=go]')?.focus(); }
const cadre = (droite, corps, bas) => { X.innerHTML = `<div class="nh"><span>${nomK(N.k)}</span><span id="nd">${droite}</span>${N.ecran === 'page' ? '' : `<button data-q="trad" aria-pressed="${nuit.tr}">Traduction</button>`}<button data-q="coul">Couleurs</button><button data-q="quit">Quitter</button></div>${corps}<div class="nb">${bas}</div>`; };
function rakaa(k) {
  clearInterval(N.cd); clearTimeout(N.end); arret(); N.k = k; nuit.pos = k; nSave(); N.fini = false; N.ecran = nuit.mode; N.i = 0;
  if (nuit.mode === 'page') { N.pp = blocs(k).flatMap(b => { const o = [], z = MU.pg[b[0] + ':' + b[2]]; for (let p = MU.pg[b[0] + ':' + b[1]]; p <= z; p++) o.push([p, b]); return o; }); vPage(); }
  else if (nuit.mode === 'defile') vDefile(); else { N.vs = blocs(k).flatMap(b => { const o = []; if (b[1] === 1 && b[0] !== 1 && b[0] !== 9) o.push([b[0], 0]); for (let a = b[1]; a <= b[2]; a++) o.push([b[0], a]); return o; }); N.c = 0; vGrand(); }
}
const titreP = () => { const p = nuit.prog[N.k]; return `${esc(S[p[0] - 1][1])}, ${plage(p)}`; };
// 1. page du mushaf
function vPage() {
  const [p, b] = N.pp[N.i], dans = (s, a) => s === b[0] && a >= b[1] && a <= b[2];
  cadre(`${esc(S[b[0] - 1][1])}, page ${p}`, `<div class="nz pm" id="nz" tabindex="-1"><div class="pmi" lang="ar" dir="rtl">${lignes(p).map(l => l.nom ? `<div class="pl0 cn${l.nom === b[0] && b[1] === 1 ? '' : ' off'}"><span>سُورَةُ ${esc(S[l.nom - 1][0])}</span></div>` : l.bas ? `<div class="pl0 cc${l.bas === b[0] && b[1] === 1 ? '' : ' off'}"><span>${BAS()}</span></div>` : `<div class="pl0 l">${l.map(([s, a, k], i) => `<span${dans(s, a) ? '' : ' class="off"'}>${esc(disp(mot(s, a, k)))}${k === S[s - 1][4][a - 1][0].split(' ').length - 1 ? ' ' + fin1(a) : ''}</span>`).join('')}</div>`).join('')}</div></div>`,
    `<button data-q="av">${N.i < N.pp.length - 1 ? 'Page suivante' : 'Fin du passage'}</button><span>${b[0] === 1 && nuit.fat && N.i === 0 ? 'Ensuite : ' + titreP() : 'Jusqu’au verset ' + b[2]}</span><button data-q="re"${N.i ? '' : ' disabled'}>Page précédente</button>`);
  calePage();
}
function calePage() { // la ligne la plus longue remplit la largeur ; 15 lignes par écran si la hauteur le permet
  const z = $('nz'), t = z.firstChild, L = [...t.querySelectorAll('.l')], n = t.children.length, W = z.clientWidth - 2 * Math.max(16, z.clientWidth * .045), H = z.clientHeight; t.style.width = ''; t.style.fontSize = '40px';
  const lw = L.map(l => [...l.children].reduce((x, c) => x + c.getBoundingClientRect().width, 0) + 7 * (l.children.length - 1)), mx = Math.max(...lw); let fs = Math.min(40 * W / mx, 64);
  if (n * 2.2 * fs > H && (n < 9 || innerHeight > innerWidth || H / n / 2.2 > fs * .78)) fs = H / n / 2.2;
  const lh = Math.max(2.2 * fs, Math.min(H / n, 2.9 * fs)); t.style.fontSize = fs + 'px'; t.style.lineHeight = lh + 'px'; t.style.width = Math.min(W, mx * fs / 40 * 1.12) + 'px'; L.forEach((l, i) => l.classList.toggle('cc', lw[i] < mx * .62 || n < 9)); z.scrollTop = 0;
  t.style.paddingBottom = n * lh > H + 4 ? '24px' : '';
  const b = X.querySelector('[data-q=av]'), dit = () => { b.textContent = z.scrollTop + z.clientHeight < z.scrollHeight - 8 ? 'Suite de la page' : N.i < N.pp.length - 1 ? 'Page suivante' : 'Fin du passage'; }; z.onscroll = dit; dit();
}
// 2. défilement
function vDefile() {
  const B = blocs(N.k); N.mots = B.reduce((n, b) => n + mots(...b), 0);
  cadre(titreP(), `<div class="nz df" id="nz" tabindex="-1"><div class="dfi" lang="ar" dir="rtl">${B.map((b, i) => `${i || b[1] === 1 && b[0] !== 1 ? `<p class="cn"><span>سُورَةُ ${esc(S[b[0] - 1][0])}</span></p>` : ''}${b[1] === 1 && b[0] !== 1 && b[0] !== 9 ? `<p>${BASV()}</p>` : ''}<p>${Array.from({ length: b[2] - b[1] + 1 }, (_, j) => motsV(b[0], b[1] + j)).join(' ')}</p>`).join('')}</div></div><div class="v1" aria-hidden="true"></div><div class="v2" aria-hidden="true"></div>`, '');
  barreD(); caleDefile(); $('nz').onscroll = () => { if (!N.go) N.pos = null; }; N.att = 4000; if (nuit.auto) demarre(); else arret();
}
const barreD = () => { X.querySelector('.nb').innerHTML = `<button data-q="jeu" id="njeu" class="f">${N.go ? 'Pause' : 'Défiler'}</button><div class="nv"><button data-q="lent" aria-label="Ralentir">−</button><span id="nw">${nuit.wpm} mots/min</span><button data-q="vite" aria-label="Accélérer">+</button></div><div class="nv"><button data-q="pt" aria-label="Réduire le texte">A−</button><button data-q="gr" aria-label="Agrandir le texte">A+</button></div><button data-q="fin">Fin du passage</button>`; };
const ouD = () => { const z = $('nz'); return z.scrollHeight > z.clientHeight ? z.scrollTop / (z.scrollHeight - z.clientHeight) : 0; }, sens = fs => Math.max(13, fs * .3);
function caleDefile(r = ouD()) {
  const z = $('nz'), t = z.firstChild, fs = Math.min(nuit.fd, z.clientWidth * .11), tr = nuit.tr, lh = tr ? fs * 1.95 + sens(fs) * 4 : fs * 2.3, h = z.clientHeight, top = Math.min(h * .2, lh * 1.6);
  X.style.setProperty('--sm', sens(fs) + 'px'); t.style.fontSize = fs + 'px'; t.style.lineHeight = (tr ? fs * 1.95 : lh) + 'px'; t.style.paddingTop = top + 'px'; t.style.paddingBottom = Math.max(20, h - top - 2 * lh) + 'px'; N.lh = lh;
  X.style.setProperty('--hd', z.offsetTop + 'px'); X.style.setProperty('--b1', top - lh * .15 + 'px'); X.style.setProperty('--b2', top + 2 * lh + 'px'); X.style.setProperty('--zh', h + 'px'); if (N.k0 === N.k) z.scrollTop = r * (z.scrollHeight - h); N.k0 = N.k; N.pos = null;
}
function demarre() { if (N.fini) return; N.go = true; N.t = 0; N.pos = null; $('njeu').textContent = 'Pause'; cancelAnimationFrame(N.raf); N.raf = requestAnimationFrame(pas); }
function arret() { N.go = false; cancelAnimationFrame(N.raf); if ($('njeu')) $('njeu').textContent = 'Défiler'; }
function pas(t) {
  if (!N.go) return; const z = $('nz'), dt = N.t ? Math.min(120, t - N.t) : 0, max = z.scrollHeight - z.clientHeight; N.t = t;
  if (N.pos === null || Math.abs(Math.floor(N.pos) - z.scrollTop) > 3) N.pos = z.scrollTop;
  if (N.doigt || N.att > 0) { if (!N.doigt) N.att -= dt; N.pos = z.scrollTop; } else { N.pos = Math.min(max, N.pos + dt * (max + 2 * N.lh) / (N.mots / nuit.wpm * 60000)); z.scrollTop = Math.floor(N.pos); z.firstChild.style.transform = `translateY(${-(N.pos % 1)}px)`; }
  if (N.pos >= max - 1 && !N.doigt && !(N.att > 0)) { arret(); const ms = 2 * N.lh / (max + 2 * N.lh) * N.mots / nuit.wpm * 60000; N.end = setTimeout(() => { if (N.on && !N.go && N.ecran === 'defile') finPassage(); }, ms); return; }
  N.raf = requestAnimationFrame(pas);
}
// 3. un verset à la fois
function parts(s, a) { // découpe un verset long en morceaux qui tiennent à l'écran, si possible après un signe d'arrêt
  const w = a ? S[s - 1][4][a - 1][0].split(' ') : S[0][4][0][0].split(' '), z = $('nz'), m = z.firstChild, H = z.clientHeight - 8, out = [], html = (i, j) => a ? motsV(s, a, i, j) : motsV(1, 1, i, j, false), tient = (i, j) => { m.innerHTML = html(i, j); return m.offsetHeight <= H; };
  for (let i = 0; i < w.length;) { let j = w.length; if (!tient(i, j)) { let lo = i + 1, hi = j; while (lo < hi) { const c = (lo + hi + 1) >> 1; tient(i, c) ? lo = c : hi = c - 1; } j = lo; for (let x = j; x > i + (j - i) * .5; x--) if (/[ۖۗۚۘ]/.test(w[x - 1])) { j = x; break; } } out.push(html(i, j)); i = j; }
  return out;
}
function vGrand() {
  const [s, a] = N.vs[N.i];
  if (!X.querySelector('.gv')) cadre('', '<div class="nz gv" id="nz" tabindex="-1"><div lang="ar" dir="rtl"></div></div>', '<button data-q="av" class="f">Suite</button><div class="nv"><button data-q="pt" aria-label="Réduire le texte">A−</button><button data-q="gr" aria-label="Agrandir le texte">A+</button></div><button data-q="re">Retour</button>');
  const m = $('nz').firstChild, fs = Math.min(nuit.fg, $('nz').clientWidth * .13); m.style.fontSize = fs + 'px'; X.style.setProperty('--sm', sens(fs) + 'px'); $('nd').textContent = `${S[s - 1][1]}, verset ${a}, partie 1 sur 9`; const P = parts(s, a); N.n = P.length; if (N.c < 0 || N.c >= P.length) N.c = P.length - 1; m.innerHTML = P[N.c];
  $('nd').innerHTML = `${esc(S[s - 1][1])}, ${a ? 'verset ' + a : 'basmala'}${P.length > 1 ? `, partie ${N.c + 1} sur ${P.length}` : ''}`; X.querySelector('[data-q=re]').disabled = !N.i && !N.c; X.querySelector('[data-q=av]').textContent = N.i === N.vs.length - 1 && N.c === P.length - 1 ? 'Fin du passage' : 'Suite';
}
function avancer(d) {
  if (N.fini) return d > 0 ? suivante() : revenir(); const z = $('nz');
  if (N.ecran === 'defile') return d > 0 ? bascule() : (z.scrollBy({ top: -2 * N.lh }), N.pos = null);
  if (N.ecran === 'page') { const lp = parseFloat(z.firstChild.style.lineHeight), pas1 = Math.max(1, Math.floor(z.clientHeight / lp)) * lp; if (d > 0 && z.scrollTop + z.clientHeight < z.scrollHeight - 8) return z.scrollBy({ top: pas1 }); if (d < 0 && z.scrollTop > 8) return z.scrollBy({ top: -pas1 }); if (d > 0 && N.i === N.pp.length - 1) return finPassage(); if (d < 0 && !N.i) return; N.i += d; vPage(); if (d < 0) $('nz').scrollTop = 1e6; return; }
  if (d > 0) { if (N.c < N.n - 1) N.c++; else if (N.i === N.vs.length - 1) return finPassage(); else { N.i++; N.c = 0; } } else { if (N.c) N.c--; else if (N.i) { N.i--; N.c = -1; } else return; } vGrand();
}
function bascule() { clearTimeout(N.end); if (N.go) arret(); else { const z = $('nz'); if (z.scrollTop >= z.scrollHeight - z.clientHeight - 2) return finPassage(); N.att = 0; demarre(); } }
// Entre deux rakʿât
function finPassage() {
  if (N.fini) return; clearTimeout(N.end); arret(); N.fini = true; const p = nuit.prog[N.k], q = nuit.prog[N.k + 1]; if (!p[3]) nuit.last = [p[0], p[2]]; nuit.pos = q ? N.k + 1 : 0; nSave();
  if (!q) { X.innerHTML = `<div class="nh"><span>${nuit.prog.length} rakʿât</span><span></span><button data-q="quit">Quitter</button></div><div class="nz ni"><h2>Programme terminé</h2>${nuit.last ? `<p>La prochaine nuit peut commencer à ${esc(S[apres(nuit.last)[0] - 1][1])}, verset ${apres(nuit.last)[1]}.</p>` : ''}</div><div class="nb gd"><button class="f" data-q="demain">Préparer la prochaine nuit</button><button data-q="rev">Revenir au texte</button></div>`; return; }
  let sec = rang(N.k)[0] % 2 && q[3] === p[3] ? nuit.p1 : nuit.p2; N.max = sec; N.sec = sec; const info = `${nomK(N.k + 1)} : ${esc(S[q[0] - 1][1])}, ${plage(q)}`, barre = sec ? '<p>Reprise dans <b id="ncd"></b></p><div class="nj"><i id="njb"></i></div>' : '<p>Touchez pour reprendre.</p>', bt = `<button class="f" data-q="suiv">Reprendre maintenant</button>${sec ? '<button data-q="p30">Ajouter 30 secondes</button>' : ''}<button data-q="rev">Revenir au texte</button>`;
  if (N.ecran === 'defile') { X.querySelector('.nb').innerHTML = `<div class="nq"><p>Ensuite, ${info}</p>${barre}</div>${bt}`; X.classList.add('fp'); }
  else X.innerHTML = `<div class="nh"><span>${nomK(N.k)} terminée</span><span></span><button data-q="quit">Quitter</button></div><div class="nz ni"><p>Ensuite, ${nomK(N.k + 1)}</p><i lang="ar" dir="rtl">${esc(S[q[0] - 1][0])}</i><h2>${esc(S[q[0] - 1][1])}, ${plage(q)}</h2><p class="ap" lang="ar" dir="rtl">${esc(S[q[0] - 1][4][q[1] - 1][0].split(' ').slice(0, 8).map(disp).join(' '))}</p>${barre}</div><div class="nb gd">${bt}</div>`;
  const aff = () => { if (!$('ncd')) return; $('ncd').textContent = mm(N.sec); $('njb').style.width = 100 * N.sec / N.max + '%'; }; aff(); N.aff = aff;
  if (sec) { let z = Date.now() + sec * 1000; N.plus = () => { z += 30000; N.sec += 30; N.max = Math.max(N.max, N.sec); aff(); }; N.cd = setInterval(() => { N.sec = Math.max(0, Math.round((z - Date.now()) / 1000)); aff(); if (!N.sec) suivante(); }, 500); }
}
const suivante = () => { X.classList.remove('fp'); if (N.k + 1 < nuit.prog.length) rakaa(N.k + 1); };
function revenir() { clearInterval(N.cd); X.classList.remove('fp'); N.fini = false; nuit.pos = N.k; nSave(); if (N.ecran === 'page') vPage(); else if (N.ecran === 'grand') vGrand(); else { if (!$('nz')?.classList.contains('df')) { vDefile(); arret(); $('nz').scrollTop = 1e6; } else barreD(); N.pos = null; } }
const taille = d => { const k = N.ecran === 'defile' ? 'fd' : 'fg'; nuit[k] = Math.min(140, Math.max(26, nuit[k] + d)); nSave(); if (N.ecran === 'defile') caleDefile(); else { N.c = 0; vGrand(); } };
const vitesse = d => { nuit.wpm = Math.min(150, Math.max(20, nuit.wpm + d)); nSave(); $('nw').textContent = nuit.wpm + ' mots/min'; };
// Le doigt a toujours la main : le défilement attend, puis repart de l'endroit où l'on a laissé le texte
const relache = () => { if (N.doigt) { N.doigt = false; N.att = Math.max(N.att, 1500); } };
X.addEventListener('touchstart', e => { if (e.target.closest('.df')) { N.doigt = true; $('nz').firstChild.style.transform = ''; } }, { passive: true }); X.addEventListener('touchend', relache); X.addEventListener('touchcancel', relache);
X.addEventListener('wheel', e => { if (e.target.closest('.df')) N.att = Math.max(N.att || 0, 800); }, { passive: true });
let gx = null, gliss = false;
X.addEventListener('pointerdown', e => { gx = [e.clientX, e.clientY]; gliss = false; });
X.addEventListener('touchend', e => { if (!gx || N.ecran === 'defile' || !e.target.closest('.nz')) return; const t = e.changedTouches[0], dx = t.clientX - gx[0], dy = t.clientY - gx[1]; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(dy)) { gliss = true; avancer(dx > 0 ? 1 : -1); } }, { passive: true }); // comme un livre arabe : on pousse la page vers la droite
X.addEventListener('click', e => {
  const b = e.target.closest('[data-q]');
  if (b) return ({ quit: quitter, trad: () => { const d = N.ecran === 'defile', r = d ? ouD() : 0; nuit.tr = !nuit.tr; nSave(); theme(); b.setAttribute('aria-pressed', nuit.tr); d ? caleDefile(r) : vGrand(); }, coul: () => { const k = Object.keys(THEMES); nuit.th = k[(k.indexOf(nuit.th) + 1) % k.length]; nSave(); theme(); b.textContent = THEMES[nuit.th][0]; if (N.ecran === 'page' && !N.fini) calePage(); }, av: () => avancer(1), re: () => avancer(-1), jeu: bascule, lent: () => vitesse(-5), vite: () => vitesse(5), pt: () => taille(-4), gr: () => taille(4), fin: finPassage, suiv: suivante, rev: revenir, p30: () => N.plus(), demain: () => { const w = nuit.prog.filter(p => p[3]), n = nuit.prog.length - w.length; if (n && nuit.last) nuit.prog = suite(apres(nuit.last), n, nuit.mn).concat(w); quitter(); } })[b.dataset.q]();
  if (gliss) { gliss = false; return; } if (!e.target.closest('.nz') || gx && Math.abs(e.clientX - gx[0]) + Math.abs(e.clientY - gx[1]) > 12) return;
  if (N.fini) { if (N.ecran !== 'defile' && !N.max && N.k + 1 < nuit.prog.length) suivante(); return; }
  if (N.ecran === 'defile') bascule(); else avancer(e.clientX < innerWidth / 2 ? 1 : -1);
});
document.addEventListener('keydown', e => {
  if (!N.on) return; const k = e.key, av = nuit.inv ? 'ArrowLeft' : 'ArrowRight', re = nuit.inv ? 'ArrowRight' : 'ArrowLeft', bt = e.target.closest?.('[data-q]');
  if (k === 'Escape') { e.preventDefault(); return quitter(); }
  if ((k === 'Enter' || k === ' ') && bt) return;
  if (k === 'Tab') { const f = [...X.querySelectorAll('button:not(:disabled)')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus(); return; }
  const d = [av, 'PageDown', 'ArrowDown', 'Enter', ' '].includes(k) ? 1 : [re, 'PageUp', 'ArrowUp'].includes(k) ? -1 : 0; if (d) { e.preventDefault(); if (!e.repeat) avancer(d); }
});
let calT; addEventListener('resize', () => { if (!N.on || N.fini) return; clearTimeout(calT); calT = setTimeout(() => { if (!N.on || N.fini || !$('nz')) return; if (N.ecran === 'page') calePage(); else if (N.ecran === 'defile') caleDefile(); else { N.c = 0; vGrand(); } }, 150); });
