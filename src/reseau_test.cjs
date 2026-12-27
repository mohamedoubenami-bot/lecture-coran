// Le texte du Coran n'est pas dans la page ; il est reçu à l'ouverture ; sans connexion ou en cas d'écart, rien n'est inventé.
const { chromium, etat } = require('/home/user/app/src/reseau.cjs'), fs = require('fs'), zlib = require('zlib'), R = '/home/user/app/', U = 'file://' + R + 'dist/lecture-du-coran.html';
const V = JSON.parse(fs.readFileSync(R + 'build/source.json')).versets; let ko = 0; const ok = (t, v) => { if (v !== true) ko++; console.log(v === true ? 'ok ' : 'NON', t, v === true ? '' : JSON.stringify(v)); };
const tx = () => { const e = document.querySelector('#v1 p[lang=ar]').cloneNode(true); e.querySelectorAll('small').forEach(x => x.remove()); return e.textContent; };
(async () => {
  // 1. aucun passage du Coran (3 mots de suite, sans tenir compte des voyelles) dans le fichier ni dans ses données compressées
  const h = fs.readFileSync(R + 'dist/lecture-du-coran.html', 'utf8'), nu = t => t.replace(/[^\u0621-\u064A\u0671\s]|\u0640/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/\s+/g, ' ').trim(), donnees = [...h.matchAll(/id="d-[^"]*">([^<]+)</g)].map(m => zlib.gunzipSync(Buffer.from(m[1].trim(), 'base64')).toString()).join('\n');
  const G = new Set(); V.flat().forEach(v => { const w = nu(v).split(' '); for (let i = 0; i + 2 < w.length; i++) G.add(w.slice(i, i + 3).join(' ')); }); const vus = new Set();
  for (const [r] of (h + donnees).matchAll(/[\u0621-\u06ED](?:[\u0621-\u06ED\u00a0 ]|\\n)*/g)) { const w = nu(r).split(' '); for (let i = 0; i + 2 < w.length; i++) if (G.has(w.slice(i, i + 3).join(' '))) vus.add(w.slice(i, i + 3).join(' ')); }
  ok('aucun passage du Coran dans la page', vus.size === 0 || [...vus].slice(0, 5));
  const b = await chromium.launch(), err = [], page = async () => { const c = await b.newContext(), p = await c.newPage(); p.on('pageerror', e => err.push(e.stack.slice(0, 500))); return p; };
  // 2. sans connexion, puis reprise
  etat.coupe = true; let p = await page(); await p.goto(U); await p.waitForSelector('.att button'); ok('sans connexion : message, aucun verset', await p.evaluate(() => !document.querySelector('.vv') && /connexion/.test(document.querySelector('.att').textContent)));
  await p.click('[data-onglet=nuit]'); await p.click('[data-n=go]'); await p.waitForSelector('#nuit h2'); ok('tahajjud sans connexion : message', /Pas de connexion/.test(await p.textContent('#nuit')));
  etat.coupe = false; await p.click('#nuit .nz button'); await p.waitForSelector('#nz .mo'); ok('tahajjud : « Réessayer » charge le texte', true); await p.click('#nuit [data-q=quit]'); await p.click('[data-onglet=lire]'); await p.click('.att button'); await p.waitForSelector('.vv'); ok('lecture : « Réessayer » charge le texte', await p.evaluate(tx) === V[0][0]);
  // 3. une seule demande par sourate
  const n = etat.appels; await p.selectOption('#sourate', '114'); await p.waitForSelector('#v6 .vv'); await p.selectOption('#sourate', '1'); await p.selectOption('#sourate', '114'); ok('une demande par sourate ouverte', etat.appels - n === 1 || etat.appels - n);
  // 4. le service change un verset : texte reçu montré tel quel, sans couleurs ni découpe
  const A = V[111][0], B = A.replace('قُلۡ', 'قُلْ'); etat.change = v => v.map(x => x.verse_key === '112:1' ? { ...x, text_qpc_hafs: B } : x); p = await page(); await p.goto(U); await p.waitForSelector('.vv'); await p.selectOption('#sourate', '112'); await p.waitForSelector('#v4');
  ok('texte reçu différent : montré tel quel, sans découpe', A !== B && await p.evaluate(tx) === B && await p.evaluate(() => !document.querySelector('#v1 .w') && !!document.querySelector('#v2 .w'))); etat.change = null;
  // 5. si l'affichage altérait un mot, le contrôle de la page le verrait et montrerait le texte reçu
  const m = "${esc(w)}</span><small class=\"ph\""; if (h.split(m).length !== 2) throw Error('repère'); fs.writeFileSync('/tmp/altere.html', h.replace(m, "${esc(w.replace('حَ', 'خَ'))}</span><small class=\"ph\"")); p = await page(); await p.goto('file:///tmp/altere.html'); await p.waitForSelector('#v1');
  ok('affichage altéré exprès : la page le détecte et montre le texte reçu', await p.evaluate(() => [...document.querySelectorAll('.v p[lang=ar]')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('small').forEach(x => x.remove()); return c.textContent; }).join('|')) === V[0].join('|') && await p.evaluate(() => document.querySelectorAll('.v p.ar:not(.vv)').length) > 0);
  ok('aucune erreur', err.length === 0 || err); await b.close(); process.exit(ko ? 1 : 0);
})().catch(e => { console.log('NON', String(e).slice(0, 500)); process.exit(1); });
