// Couleurs de l'écran, tajwid avec et sans CSS Highlights, retour au menu
const { chromium } = require('/opt/node22/lib/node_modules/playwright'); const U = 'file:///home/user/app/dist/lecture-du-coran.html';
(async () => { const b = await chromium.launch(), ok = (n, x) => console.log(x === true ? 'ok ' : 'NON', n, x === true ? '' : JSON.stringify(x));
 for (const sans of [false, true]) { const c = await b.newContext({ viewport: { width: 834, height: 1112 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), e = []; p.on('pageerror', x => e.push(x.message));
  if (sans) await p.addInitScript(() => { delete window.Highlight; delete CSS.highlights; Object.defineProperty(CSS, 'highlights', { value: undefined }); });
  await p.goto(U); await p.waitForSelector('.v'); await p.selectOption('#sourate', '2').catch(() => {}); await p.waitForTimeout(900);
  const bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor); const vus = [];
  for (const t of ['blanc', 'mushaf', 'nuit', 'noir']) { await p.click(`.tc [data-c=${t}]`); await p.waitForTimeout(150); vus.push(await bg()); await p.screenshot({ path: `/tmp/th_${sans ? 's' : 'h'}_${t}.png` }); }
  ok('quatre fonds différents', new Set(vus).size === 4 || vus);
  if (sans) ok('tajwid peint sans Highlights', await p.evaluate(() => [...document.querySelectorAll('.w>span')].filter(x => x.style.backgroundImage).length > 10)); else ok('tajwid peint', await p.evaluate(() => [...CSS.highlights.values()].reduce((n, h) => n + h.size, 0) > 10));
  await p.reload(); await p.waitForSelector('.v'); ok('choix gardé', await bg() === vus[3]);
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(300); ok('bouton Menu en descendant', await p.locator('#haut').isVisible()); await p.screenshot({ path: `/tmp/th_menu.png` }); await p.click('#haut'); await p.waitForTimeout(1200); ok('retour en haut', await p.evaluate(() => scrollY) < 5);
  await p.click('.v .w >> nth=2'); await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/th_${sans ? 's' : 'h'}_fiche.png` }); await p.keyboard.press('Escape');
  await p.click('[data-onglet=nuit]'); await p.locator('.nd .btn').first().click(); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/th_nuit.png' }); await p.click('#nuit [data-q=quit]'); await p.waitForTimeout(500); ok('bouton Menu quitte la lecture', await p.locator('#nuit').isHidden());
  await p.locator('.nd .btn').first().click(); await p.waitForTimeout(700); await p.goBack().catch(() => {}); await p.waitForTimeout(500); ok('retour de la tablette quitte la lecture', await p.locator('#nuit').isHidden() && await p.locator('.np').count() > 0);
  ok('aucune erreur', !e.length || e); await c.close(); } await b.close(); })();
