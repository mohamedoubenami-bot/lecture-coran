// Mise à jour automatique : une page ancienne se recharge une seule fois, jamais pendant une lecture
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(), H = fs.readFileSync('/home/user/app/dist/lecture-du-coran.html', 'utf8'), V = fs.readFileSync('/home/user/app/dist/version.txt', 'utf8'); let v = V, vues = [];
 const c = await b.newContext(); await c.route('https://essai.github.io/**', r => { const u = r.request().url(); if (u.includes('version.txt')) return r.fulfill({ body: v }); if (r.request().resourceType() === 'document') { vues.push(u); return r.fulfill({ body: H, contentType: 'text/html' }); } r.fulfill({ status: 404, body: '' }); });
 const p = await c.newPage(), e = []; p.on('pageerror', x => e.push(x.message)); const ok = (n, x) => console.log(x === true ? 'ok ' : 'NON', n, x === true ? '' : x);
 await p.goto('https://essai.github.io/lecture-coran/'); await p.waitForTimeout(3000); ok('à jour : pas de rechargement', vues.length === 1);
 v = 'nouvelle'; await p.click('[data-onglet=nuit]'); await p.locator('.nd .btn').first().click(); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(500); ok('pas pendant la lecture', vues.length === 1);
 await p.click('[data-q=quit]'); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(1500); ok('ancienne : un seul rechargement', vues.length === 2 && vues[1].endsWith('?v=nouvelle') || vues);
 ok('version visible', (await p.textContent('.src')).includes('Version du ' + V)); ok('aucune erreur', !e.length || e); await b.close(); })();
