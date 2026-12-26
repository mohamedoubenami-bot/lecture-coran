// Teste site/ dans une iframe verrouillée comme la page publiée : aucun média externe autorisé.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), http = require('http'), fs = require('fs');
(async () => { const R = '/home/user/app/site/';
  const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<body style="margin:0"><iframe sandbox="allow-scripts allow-same-origin" allow="autoplay" src="/index.html" style="border:0;width:100vw;height:100vh">'); }
    try { const b = fs.readFileSync(R + u); r.setHeader('content-type', u.endsWith('mp4') ? 'audio/mp4' : 'text/html'); r.setHeader('content-security-policy', "default-src 'self' 'unsafe-inline' data: blob:"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(8125);
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), e = [];
  p.on('console', m => m.type() === 'error' && e.push(m.text().slice(0, 160))); p.on('pageerror', x => e.push(x.message));
  await p.addInitScript(() => { const A = window.Audio; window.__a = []; window.Audio = function (...x) { const a = new A(...x); __a.push(a); return a; }; });
  await p.goto('http://localhost:8125/'); const f = p.frames()[1]; await f.waitForSelector('.v');
  // niveau sonore réellement produit
  const level = async () => f.evaluate(async () => { const a = __a.find(x => !x.paused); if (!a) return 'rien ne joue'; const c = new AudioContext(), s = c.createMediaElementSource(a), n = c.createAnalyser(); s.connect(n); n.connect(c.destination); await c.resume(); let m = 0; const d = new Float32Array(2048); for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 50)); n.getFloatTimeDomainData(d); m = Math.max(m, ...d.map(Math.abs)); } return +m.toFixed(3); });
  for (const o of ['cours', 'sub']) { await f.click(`[data-onglet=${o}]`); await p.waitForTimeout(300); const n = await f.locator('[data-ex]').count(), ko = [];
    for (let i = 0; i < n; i++) { const x = f.locator('[data-ex]').nth(i); await x.click(); let ok = false; for (let t = 0; t < 40 && !ok; t++) { await p.waitForTimeout(40); ok = await f.evaluate(() => !__a[1].paused && __a[1].duration > 1 && !__a[1].muted); } const m = await f.textContent('#pmsg'); if (!ok || m) ko.push(await x.getAttribute('data-ex') + ' ' + m); }
    console.log(o, n, 'exemples écoutés, en échec :', ko); }
  await f.click('[data-ex]'); await p.waitForTimeout(250); console.log('niveau', await level()); await p.waitForTimeout(2500); console.log('arrêté', await f.evaluate(() => __a[1].paused));
  await p.screenshot({ path: '/tmp/s2.png' }); console.log('erreurs', e); await b.close(); s.close(); process.exit(0); })();
