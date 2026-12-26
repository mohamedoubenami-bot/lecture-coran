// Vérifie tous les mots (explications sans erreur) puis l'audio réel.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'], proxy: { server: process.env.HTTPS_PROXY } });
  const p = await b.newPage({ viewport: { width: 1280, height: 1300 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file:///home/user/app/dist/lecture-du-coran.html'); await p.waitForSelector('.v');
  // pour chaque signe du premier écran : cliquer là où il est dessiné doit l'ouvrir
  const pts = await p.evaluate(() => { const o = [], cv = document.createElement('canvas').getContext('2d'); cv.font = '34px "Amiri Quran"'; const low = 'ٍِ';
    document.querySelectorAll('.v .w').forEach(w => { const r0 = w.getBoundingClientRect(); if (r0.bottom > 1150) return; const n = w.firstChild.firstChild; for (const l of lettersOf(n.data)) { if (l.stop || l.b === 'ٰ') continue; const r = new Range(); r.setStart(n, l.i); r.setEnd(n, l.j); const b = r.getBoundingClientRect(), base = b.top + 62; for (const m of l.m) { const k = cv.measureText('\u200d' + l.b + '\u200d' + (l.m.includes('ّ') && m !== 'ّ' ? 'ّ' : '') + m), e = cv.measureText('\u200d' + l.b + '\u200d'); o.push([b.left + b.width / 2, 'مح'.includes(l.b) && low.includes(m) ? base + 11 : low.includes(m) ? base + k.actualBoundingBoxDescent - 2 : base - k.actualBoundingBoxAscent + (m === 'ّ' ? 6 : 3), MARKS[m][0], n.data]); } o.push([b.left + b.width / 2, base - 5, LETTERS[l.b][0], n.data]); } }); return o; });
  let ok = 0; const ko = []; for (const [x, y, name, w] of pts) { await p.mouse.click(x, y); const t = (await p.textContent('#un h3')).toLowerCase(); t.startsWith(name.toLowerCase()) ? ok++ : ko.push(w + ' ' + name + ' → ' + t); } console.log('clics justes', ok, 'sur', pts.length, ko.slice(0, 25));
  await p.locator('#v1 .w').first().click();
  await p.click('#play'); await p.waitForTimeout(3500);
  console.log('lecture', await p.textContent('#etat'), '| msg', await p.textContent('#msg'), '| surligné', await p.evaluate(() => document.querySelector('.w.now')?.textContent));
  await p.click('#play'); await p.click('#w1'); await p.waitForTimeout(1200); console.log('mot', await p.textContent('#msg'), await p.textContent('#snd'));
  await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/b1.png' });
  await p.selectOption('#recit', 'MaherAlMuaiqly128kbps'); await p.click('#play'); await p.waitForTimeout(2500); console.log('Maher msg:', await p.textContent('#msg')); await p.click('#play');
  await p.selectOption('#recit', 'Alafasy_128kbps'); await p.selectOption('#rep', '2'); await p.selectOption('#sourate', '112'); await p.click('#play'); await p.waitForTimeout(14000); console.log('112 enchaînement', await p.textContent('#etat')); await p.click('#play');
  await p.locator('#v4 .w').last().click(); await p.waitForTimeout(300); await p.locator('.tiles button[data-m]:not([data-m=""])').last().click(); console.log(await p.innerText('#un'));
  await p.click('#b-leg'); await p.waitForTimeout(200); await p.screenshot({ path: '/tmp/b2.png' }); await p.click('#leg [data-x]');
  await p.click('#v1 [data-do=lu]'); await p.click('#b-prog'); console.log(await p.innerText('#progc')); await p.click('#prog [data-x]');
  await p.reload(); await p.waitForSelector('.v'); console.log('repris', await p.textContent('#nom'), await p.getAttribute('#v1 [data-do=lu]', 'aria-pressed'));
  const t = Date.now(); await p.selectOption('#sourate', '2'); await p.waitForSelector('#v286'); console.log('sourate 2 ms', Date.now() - t);
  console.log('erreurs', errs); await b.close();
})();
