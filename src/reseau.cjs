// Pour les contrôles : même navigateur, avec les réponses de Quran.com rejouées depuis la copie de référence (build/source.json).
// src/api_test.py vérifie que cette copie est identique à ce que le service envoie réellement.
const { chromium } = require('/opt/node22/lib/node_modules/playwright'), V = JSON.parse(require('fs').readFileSync('/home/user/app/build/source.json')).versets;
const rep = (s, a) => ({ verse_key: `${s}:${a}`, text_qpc_hafs: V[s - 1][a - 1] });
const etat = { coupe: false, change: null, appels: 0 };
async function brancher(c) { await c.route('https://api.quran.com/**', r => { etat.appels++; if (etat.coupe) return r.abort(); const q = new URL(r.request().url()).searchParams, n = +q.get('chapter_number'), k = q.get('verse_key');
  let v = n ? V[n - 1].map((_, i) => rep(n, i + 1)) : [rep(...k.split(':').map(Number))]; if (etat.change) v = etat.change(v); r.fulfill({ json: { verses: v }, headers: { 'access-control-allow-origin': '*' } }); }); return c; }
exports.etat = etat;
exports.chromium = { launch: async o => { const b = await chromium.launch(o), np = b.newPage.bind(b), nc = b.newContext.bind(b); b.newPage = async x => brancher(await np(x)); b.newContext = async x => brancher(await nc(x)); return b; } };
