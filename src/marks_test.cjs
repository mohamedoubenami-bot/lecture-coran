// Chaque signe doit posséder ses propres pixels : sinon la souris ne pourrait pas le désigner.
const { chromium } = require('/home/user/app/src/reseau.cjs'), fs = require('fs');
(async () => { const b = await chromium.launch(), p = await b.newPage();
 fs.writeFileSync('/tmp/t.html', fs.readFileSync('/home/user/app/dist/lecture-du-coran.html', 'utf8').replace('// --- Événements ---', 'window.__t = { inkMap, verse, S, sourate };'));
 await p.goto('file:///tmp/t.html'); await p.waitForSelector('.v');
 console.log(await p.evaluate(async () => { const { inkMap, verse, S, sourate } = __t, ko = {}, done = new Set(); let n = 0, words = 0; const t0 = Date.now();
  for (let s = 1; s <= 114; s++) await sourate(s); const all = []; S.forEach((x, s) => x[4].forEach((d, a) => affiche(d).t.forEach((w, k) => { if (!done.has(w)) { done.add(w); all.push([s + 1, a + 1, k, w]); } })));
  const rare = /[ۘۙۛۜ۞۩۪ۣ۫۬۠ۨۥۦ]/; const pick = all.filter((x, i) => rare.test(x[3]) || i % 9 === 0);
  for (const [s, a, k, w] of pick) { const v = verse(s, a), M = inkMap(v.aff.t[k], v.all.filter(l => l.w === k && !l.cache), 34); words++; const c = {}; M.own.forEach(o => o && (c[o] = (c[o] || 0) + 1)); M.marks.forEach((m, i) => { n++; const X = m.px.filter(q => M.own[q] === i + 1).map(q => q % M.W), wd = Math.max(...X) - Math.min(...X); if (wd > 34) (ko['large U+' + (m.m || m.l.b).codePointAt().toString(16)] ||= []).push(`${s}:${a} ${w} ${wd}`); if ((c[i + 1] || 0) < 4) (ko['U+' + (m.m || m.l.b).codePointAt().toString(16)] ||= []).push(`${s}:${a} ${w} ${c[i + 1] || 0}`); }); if (Date.now() - t0 > 50000) break; }
  return { mots: words + '/' + pick.length, signes: n, ko: Object.fromEntries(Object.entries(ko).map(([k, v]) => [k, [v.length, ...v.slice(0, 4)]])), ms: Date.now() - t0 }; }));
 await b.close(); })();
