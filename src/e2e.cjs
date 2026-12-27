// Vérifie tous les mots (explications sans erreur) puis l'audio réel.
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'], proxy: { server: process.env.HTTPS_PROXY } });
  const p = await b.newPage({ viewport: { width: 1280, height: 1300 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file:///home/user/app/dist/lecture-du-coran.html'); await p.waitForSelector('.v');
  // pour chaque signe du premier écran : cliquer là où il est dessiné doit l'ouvrir
  // cliquer au centre de chaque signe dessiné doit l'ouvrir
  const fs = require('fs'), T = await b.newPage({ viewport: { width: 1280, height: 1300 } }); fs.writeFileSync('/tmp/t.html', fs.readFileSync('/home/user/app/dist/lecture-du-coran.html', 'utf8').replace('// --- Événements ---', 'window.__t = { inkMap, verse, hit, S };')); await T.goto('file:///tmp/t.html'); await T.waitForSelector('.v');
  console.log('clics', JSON.stringify(await T.evaluate(async () => { const { inkMap, verse, hit } = __t; await document.fonts.ready; let ok = 0; const ko = []; document.querySelectorAll('.v .w').forEach(w => { const P = w.parentElement, k = +w.dataset.k, v = verse(+P.dataset.s, +P.dataset.a), n = w.firstChild.firstChild, L = v.all.filter(l => l.w === k && !l.cache), fz = parseFloat(getComputedStyle(n.parentElement).fontSize), M = inkMap(n.data, L, fz), r = new Range(); r.selectNodeContents(n); const R = r.getBoundingClientRect(), cv = document.createElement('canvas').getContext('2d'); cv.font = fz + 'px "Hafs"'; const f = cv.measureText('ب'), oy = R.top + (R.height - f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 + f.fontBoundingBoxAscent - M.by, ox = R.right - M.pad - M.w; M.marks.forEach((m, q) => { const px = m.px.filter(i => M.own[i] === q + 1), c = px[px.length >> 1], h = hit(n, n.data, L, ox + c % M.W, oy + (c / M.W | 0)); h && h.l === m.l && h.m === m.m ? ok++ : ko.push(n.data + ' ' + m.m); }); }); return { ok, ko: ko.slice(0, 10), nko: ko.length }; })));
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
