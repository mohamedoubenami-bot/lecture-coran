// Méthode visuelle de la leçon 11 (lâm, puis voyelle de la 3e lettre) comparée à la règle grammaticale : 39 exceptions attendues.
const fs=require('fs'),vm=require('vm'),c=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+'/wasl.js','utf8')+';this.f=depart',c);
const {s:S,t:T}=JSON.parse(fs.readFileSync(__dirname+'/../build/quran.json'));let n=0;const ex={},cnt={};
S.forEach((x,s)=>x[4].forEach((d,a)=>d[0].split(' ').forEach((w0,k)=>{const r=c.f(w0,T[d[4][k][1]]);if(!r||!r.v)return;n++;const w=w0.replace(/^۞\s*/,'');
const L=w.match(/[\u0621-\u064a\u0671][\u0654\u0655]?[\u064b-\u065f\u0670\u06d6-\u06ed]*/g);let g;
if(L[1][0]=='ل')g='a';else{const z=L[1].includes('ّ')?L[1]:L[2];g=z.includes('ُ')?'ou':'i'}
const q=g+(L[1][0]=='ل'?' lam':'')+(L[1].includes('ّ')&&L[1][0]!='ل'?' shadda':'');cnt[q]=(cnt[q]||0)+1;
if(g!=r.v)(ex[g+'→'+r.v+' '+r.cas]||={})[w]=((ex[g+'→'+r.v+' '+r.cas]||{})[w]||[]).concat(`${s+1}:${a+1}`)})));
console.log(n,cnt);let t=0;for(const k in ex){console.log(k);for(const w in ex[k]){t+=ex[k][w].length;console.log('  ',w,ex[k][w].length,ex[k][w].slice(0,3).join(' '))}}console.log('exceptions',t);if(t!==39)process.exit(1)
