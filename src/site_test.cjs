// Teste site/ dans une iframe verrouillée comme la page publiée : aucun média externe autorisé.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), http = require('http'), fs = require('fs');
(async () => { const R = '/home/user/app/site/';
  const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<body style="margin:0"><iframe sandbox="allow-scripts allow-same-origin" allow="autoplay" src="/index.html" style="border:0;width:100vw;height:100vh">'); }
    try { const b = fs.readFileSync(R + u); r.setHeader('content-type', u.endsWith('mp4') ? 'audio/mp4' : 'text/html'); r.setHeader('content-security-policy', "default-src 'self' 'unsafe-inline' data: blob:"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(8124);
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 900 } }), e = [];
  p.on('console', m => m.type() === 'error' && e.push(m.text().slice(0, 160))); p.on('pageerror', x => e.push(x.message));
  await p.addInitScript(() => { const A = window.Audio; window.__a = []; window.Audio = function (...x) { const a = new A(...x); __a.push(a); return a; }; });
  await p.goto('http://localhost:8124/'); const f = p.frames()[1]; await f.waitForSelector('.v');
  // niveau sonore réellement produit
  const level = async () => f.evaluate(async () => { const a = __a.find(x => !x.paused); if (!a) return 'rien ne joue'; const c = new AudioContext(), s = c.createMediaElementSource(a), n = c.createAnalyser(); s.connect(n); n.connect(c.destination); await c.resume(); let m = 0; const d = new Float32Array(2048); for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 50)); n.getFloatTimeDomainData(d); m = Math.max(m, ...d.map(Math.abs)); } return +m.toFixed(3); });
  await f.click('#play'); await p.waitForTimeout(1500); console.log('Fatiha : niveau', await level(), '|', await f.textContent('#etat'), '| mot', await f.evaluate(() => document.querySelector('.w.now span')?.textContent));
  await p.waitForTimeout(9000); console.log('enchaînement :', await f.textContent('#etat')); await f.click('#play');
  await f.locator('#v2 .w').nth(2).click(); await f.click('#w1'); await p.waitForTimeout(350); console.log('mot : niveau', await level());
  await p.waitForTimeout(1500); console.log('mot arrêté', await f.evaluate(() => __a[1].paused));
  for (const [r, s] of [['Alafasy_128kbps', '112'], ['Alafasy_128kbps', '18'], ['Husary_64kbps', '2'], ['Abdul_Basit_Murattal_64kbps', '67']]) { await f.selectOption('#recit', r); await f.selectOption('#sourate', s); if (s === '2') { await f.fill('#verset', '255'); await f.press('#verset', 'Enter'); } await f.click('#play'); await p.waitForTimeout(3500); console.log(r, s, await f.textContent('#etat'), '|', await f.textContent('#msg'), '| surligné', await f.evaluate(() => document.querySelector('.w.now span')?.textContent)); await f.click('#play'); }
  await p.screenshot({ path: '/tmp/s1.png' }); console.log('erreurs', e); await b.close(); s.close(); process.exit(0); })();
