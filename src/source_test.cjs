// Règle de Mohamed (27/12) : rien n'est calculé par l'appli. Sur les 77 429 mots, compare ce que l'appli montre aux sources téléchargées :
// tajwid (balises de Quran.com, relues ici indépendamment de tajwid_pose.py), phonétique, étiquettes de grammaire.
const { chromium } = require('/home/user/app/src/reseau.cjs'), fs = require('fs'), R = '/home/user/app/';
const T = JSON.parse(fs.readFileSync(R + 'build/tajwid_source.json')), Q = JSON.parse(fs.readFileSync(R + 'build/quran.json'));
if (process.argv[2] === 'faute') { T['112:1'][2][0] = T['112:1'][2][0].replace(/<[^>]+>/g, ''); T['112:2'][1][2] += 'x'; Q.s[0][4][0][4][0][3] = 0; } // vérifie que le test voit une faute
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  const h = fs.readFileSync(R + 'dist/lecture-du-coran.html', 'utf8'), m = '// --- Événements ---'; if (!h.includes(m)) throw 'repère absent';
  fs.writeFileSync('/tmp/source_test.html', h.replace(m, 'window.__t = { verse, S, REGLE, RULES, segsDe, colorOf, wordsHTML, sourate };' + m));
  await p.goto('file:///tmp/source_test.html'); await p.waitForSelector('.vv');
  const inv = await p.evaluate(() => [__t.REGLE, Object.fromEntries(Object.entries(__t.RULES).map(([k, r]) => [k, r[1]]))]), ko = {}, mal = (k, x) => (ko[k] ||= []).push(x); let n = 0, balises = 0, seg = 0;
  if (Object.keys(inv[0]).length !== 18 || Object.values(inv[0]).some(r => !(r in inv[1])) || Object.keys(inv[1]).length !== 18) mal('règle sans source', Object.keys(inv[1]));
  const NU = /[^\u0621-\u064A\u0671\u066E]|\u0640/g, nu = x => x.replace(NU, '').replace(/[ىٮ]/g, 'ي');
  for (let s = 1; s <= 114; s++) {
    const app = await p.evaluate(async s => (await __t.sourate(s), __t.S[s - 1][4].map((d, a) => { const v = __t.verse(s, a + 1), D = new DOMParser().parseFromString(__t.wordsHTML(s, a + 1), 'text/html');
      return { ph: [...D.querySelectorAll('.ph')].map(e => e.textContent), L: v.L.map(l => [l.w, l.r, v.aff.t[l.w].slice(l.i, l.j)]), G: v.aff.t.map((_, k) => __t.segsDe(v, k).map(x => [x.name, x.d.join('|')])) }; })), s);
    app.forEach((v, a) => { const r = `${s}:${a + 1}`, W = T[r], entier = !!Q.s[s - 1][4][a][6];
      const app1 = k => { const o = []; for (const [w, rs, t] of v.L) if (k < 0 || w === k) for (const x of rs) o.push(x + ' ' + nu(t)); return o.sort().join(','); };
      const src1 = ws => { const o = []; for (const w of ws) { const pile = []; w.replace(/<rule class=custom[\w-]*>(.*?)<\/rule>/g, '$1').replace(/<rule class="?([\w-]+)"?>|<\/rule>|([^<])/g, (_, c, x) => { if (c) pile.push([c, '']); else if (x) { if (pile.length) pile.at(-1)[1] += x; } else { const [c, t] = pile.pop(); balises++; o.push([inv[0][c], nu(t)]); } }); } return o; };
      const compare = (ws, k, nom) => { // même nombre de lettres marquées par règle, et mêmes lettres
        const S = {}, A = {}; for (const [c, t] of src1(ws)) S[c] = (S[c] || '') + t, S[c + '#'] = 1; for (const [w, rs, t] of v.L) if (k < 0 || w === k) for (const x of rs) A[x] = (A[x] || '') + nu(t), A[x + '#'] = 1;
        for (const c of new Set([...Object.keys(S), ...Object.keys(A)])) { if (c.endsWith('#')) { if (S[c] !== A[c] && nom !== '17:7:12') /* petit wâw marqué par la source, non écrit dans ce mushaf */ mal('règle ' + c, nom); } else if (S[c] && [...S[c]].sort().join() !== [...(A[c] || '')].sort().join()) mal('lettres ' + c, nom + ' ' + S[c] + ' / ' + A[c]); } };
      if (entier) compare(W.map(w => w[0]), -1, r); else W.forEach((w, k) => compare([w[0]], k, r + ':' + (k + 1)));
      W.forEach((w, k) => { n++; if (v.ph[k] !== w[2]) mal('phonétique', r + ':' + (k + 1) + ' ' + v.ph[k] + ' / ' + w[2]);
        const d = Q.s[s - 1][4][a][4][k]; if (v.G[k].length !== d.length / 2) mal('grammaire', r); v.G[k].forEach(([nom, x], i) => { seg++; const t = Q.t[d[2 * i + 1]].split('|'), dit = nom + '|' + x;
          for (const [e, f] of [['PERF', 'accompli'], ['PASS', 'voix passive'], ['NOM', 'cas sujet'], ['ACC', 'cas direct'], ['GEN', 'cas indirect'], ['INDEF', 'indéfini'], ['PRON', 'Pronom'], ['MOOD:SUBJ', 'subjonctif'], ['MOOD:JUS', 'apocopé']]) if (t[0] === 'N' && ['NOM', 'ACC', 'GEN', 'INDEF', 'PRON'].includes(e) || t[0] === 'V' && ['PERF', 'PASS', 'MOOD:SUBJ', 'MOOD:JUS'].includes(e)) if (t.includes(e) !== (e === 'PERF' ? /à l’accompli/ : e === 'PRON' ? /^Pronom (rattaché|personnel)/ : new RegExp(f)).test(dit) && !(t.includes('PRON') && e !== 'PRON')) mal('étiquette ' + e, r + ':' + (k + 1) + ' ' + t.join('|') + ' > ' + dit); }); }); });
  }
  console.log(n, 'mots,', balises, 'balises,', seg, 'morceaux de grammaire', err); for (const k in ko) console.log('NON', k, ko[k].length, ko[k].slice(0, 6));
  await b.close(); if (Object.keys(ko).length || err.length || n !== 77429) process.exit(1); console.log('ok : tajwid, phonétique et grammaire identiques aux sources');
})();
