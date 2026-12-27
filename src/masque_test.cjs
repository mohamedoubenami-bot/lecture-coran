// Règle de Mohamed (27/12) : rien n'est calculé par l'appli. Ouvre chaque mot, lettre et signe de plusieurs sourates et cherche toute explication calculée.
const { chromium } = require('/home/user/app/src/reseau.cjs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), err = [];
  p.on('pageerror', e => err.push(e.message));
  await p.goto('file:///home/user/app/dist/lecture-du-coran.html'); await p.waitForSelector('.vv');
  const r = await p.evaluate(async () => {
    const INTERDIT = /Rôle dans le mot|Ce que vous entendez|Fin du mot|Si vous commencez par ce mot|Dans ce mot|Si vous vous arrêtez|Pronom (sujet|complément)|Prolongation supprimée|Râʾ (épais|fin)|Iẓhâr|\bIci : |Écrit : «|Se lit ici|ne s’entend pas ici|voix de synthèse|Présente (\d|une)/;
    const ko = {}, $ = i => document.getElementById(i), sel = $('sourate'); let n = 0;
    const voir = (t, r) => { n++; const m = INTERDIT.exec(t.replace(/En savoir plus sur ce signe[^]*/, '')); // la fiche générale du signe ne dépend pas du mot
      if (m) (ko[m[0]] ||= []).push(r); };
    for (const s of [1, 55, 91, 98, 104, 112]) {
      sel.value = s; sel.onchange({ target: sel }); for (let z = 0; z < 400 && (!document.querySelector('#texte .v') || document.querySelector('#texte .att')); z++) await new Promise(r => setTimeout(r, 5));
      for (const w of [...document.querySelectorAll('#texte .vv .w')].slice(0, 160)) {
        w.dispatchEvent(new MouseEvent('click', { bubbles: true })); const nom = s + ' ' + w.firstChild.textContent; voir($('side').textContent, nom);
        for (const t of $('det').querySelectorAll('.tiles button')) { t.click(); voir($('un').textContent, nom + ' ' + t.textContent); }
      }
    }
    $('ferme').click();
    return { n, ko: Object.entries(ko).map(([k, x]) => [k, x.length, x[0]]) };
  });
  // bulle au survol
  const bulles = [];
  for (const k of [0, 2, 5]) { await p.locator('.v .w').nth(k).click(); await p.waitForTimeout(150); const B = p.locator('.tiles button'), n = await B.count();
    for (let i = 0; i < n; i++) { await p.mouse.move(1, 1); await B.nth(i).hover(); await p.waitForTimeout(30); const t = await p.evaluate(() => { const t = document.getElementById('tip'); return t.hidden ? '' : t.textContent; }); if (t) bulles.push(t); } }
  const kb = bulles.filter(t => /Se lit ici|En continuant|À l’arrêt :|Dans ce mot|ne se prononce pas ici/.test(t));
  console.log(r.n, 'fiches', JSON.stringify(r.ko), '|', bulles.length, 'bulles, calculées :', kb.length, kb.slice(0, 1), err);
  await b.close();
  if (r.ko.length || kb.length || !bulles.length || err.length) { console.log('NON'); process.exit(1); }
  console.log('ok rien de calculé dans les fiches');
})();
