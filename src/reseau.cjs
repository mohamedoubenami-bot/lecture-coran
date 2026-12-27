// Pour les contrôles : même navigateur, avec les réponses de Quran.com rejouées depuis la copie de référence (build/source.json).
// src/api_test.py vérifie que cette copie est identique à ce que le service envoie réellement.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), V = JSON.parse(require('fs').readFileSync('/home/user/app/build/source.json')).versets;
const rep = (s, a) => ({ verse_key: `${s}:${a}`, text_qpc_hafs: V[s - 1][a - 1] });
// etat.mots : false = les mots coloriés n'arrivent pas (on contrôle alors le texte seul) ; true = ils sont rejoués depuis build/mots_v4.json et build/v4
const etat = { coupe: false, change: null, appels: 0, mots: false, demandes: 0, polices: 0, changeMots: null }; let MV; const mots = k => (MV ||= JSON.parse(require('fs').readFileSync('/home/user/app/build/mots_v4.json')))[k].map(([code_v2, v2_page, text_qpc_hafs, char_type_name]) => ({ code_v2, v2_page, text_qpc_hafs, char_type_name }));
const LIBRE = { 'access-control-allow-origin': '*' };
async function brancher(c) {
  await c.route('https://verses.quran.foundation/**', r => { etat.polices++; if (etat.coupe || !etat.mots) return r.abort(); r.fulfill({ path: '/home/user/app/build/v4/' + r.request().url().split('/').pop(), headers: { ...LIBRE, 'content-type': 'font/woff2' } }); });
  await c.route('https://api.quran.com/**', r => { if (!/by_(chapter|key)/.test(r.request().url())) etat.appels++; if (etat.coupe) return r.abort(); const w = r.request().url().match(/verses\/by_(chapter|key)\/([\d:]+)/), q = new URL(r.request().url()).searchParams;
  if (w) { if (!etat.mots) return r.abort(); etat.demandes++; const vs = k => ({ verse_key: k, words: (etat.changeMots || (x => x))(mots(k), k) }), g = +q.get('page'); return r.fulfill({ json: w[1] === 'key' ? { verse: vs(w[2]) } : { verses: V[w[2] - 1].map((_, i) => i + 1).slice(50 * g - 50, 50 * g).map(a => vs(w[2] + ':' + a)) }, headers: LIBRE }); }
  const n = +q.get('chapter_number'), k = q.get('verse_key');
  let v = n ? V[n - 1].map((_, i) => rep(n, i + 1)) : [rep(...k.split(':').map(Number))]; if (etat.change) v = etat.change(v); r.fulfill({ json: { verses: v }, headers: { 'access-control-allow-origin': '*' } }); }); return c; }
exports.etat = etat;
exports.chromium = { launch: async o => { const b = await chromium.launch(o), np = b.newPage.bind(b), nc = b.newContext.bind(b); b.newPage = async x => brancher(await np(x)); b.newContext = async x => brancher(await nc(x)); return b; } };
