"""Prépare les données de l'application (texte, mot à mot, grammaire, minutages)."""
import json,unicodedata,collections,gzip,base64,os
N='/tmp/npm/';OUT='/home/user/app/build/'
J=lambda p:json.load(open(p))
Q=J(N+'qj/package/dist/quran_fr.json')
U=[x['data'].lstrip('\ufeff').strip() for x in J(N+'fa/package/src/data/ayah-editions/quran-uthmani.json')]
W=collections.defaultdict(list)
for pg in J(N+'kw/package/data.json'):
  for ay in pg['ayahs']:
    for w in ay['words'] or []:
      if w and w['char_type_name']=='word': W[tuple(map(int,w['parentAyahVerseKey'].split(':')))].append((w['position'],w['transliteration']['text']or'',w['translation']['text']or''))
M=collections.defaultdict(lambda:collections.defaultdict(list));tags={}
for l in open('/home/user/mustafa0x/quran-morphology/quran-morphology.txt'):
  loc,form,cat,tg=l.rstrip('\n').split('\t');s,a,w,g=map(int,loc.split(':'))
  M[(s,a)][w].append((form,tags.setdefault(cat+'|'+tg,len(tags))))
has=lambda x:any(unicodedata.category(c)=='Lo' for c in x)
# Traduction mot à mot française du Dr Usama Nonnenmacher : reprise sans modification, comme il le demande
import sqlite3
FR={}
for a,b,c,t in sqlite3.connect('file:/home/user/drusaman/coranmot/words.db?mode=ro',uri=True).execute('select sura,ayah,word,fr from allwords'): FR[(a,b,c)]=(t or '').strip()
print('mots sans traduction',sum(1 for t in FR.values() if not t))
data=[];i=0;mis=collections.Counter();exm=[]
for s in Q:
  ays=[]
  for v in s['verses']:
    k=(s['id'],v['id']);t=U[i].split();i+=1
    if k[1]==1 and k[0] not in(1,9): t=t[4:]
    ws=[];pre=''
    for x in t:
      if has(x): ws.append(pre+x);pre=''
      elif x=='۞': pre=x
      else: ws[-1]+=x
    if k==(37,130): ws=ws[:2]+[ws[2]+'\u00a0'+ws[3]]
    w=sorted(W[k]);assert len(w)==len(ws)==len(M[k]),k
    mo=[]
    for n,x in enumerate(ws):
      sg=M[k][n+1];mo.append([y for f,g in sg for y in (f,g)])
      strip=lambda z:''.join(c for c in z if not 0x6D6<=ord(c)<=0x6DB and c not in '۞۩\u00a0 ')
      a,b=''.join(f for f,_ in sg),strip(x)
      a,b=[z.replace('ۢ','').replace('ۭ','') for z in (a,b)]
    if a!=b:
        mis['x']+=1
        if len(exm)<15: exm.append((k,n,a,b))
    ays.append([' '.join(ws),v['translation'],[x[1] for x in w],[FR[k+(x[0],)] for x in w],mo])
  data.append([s['name'],s['transliteration'],s['translation'],1 if s['type']=='meccan' else 0,ays])
print('segments != mot',mis,exm)
juz=J(N+'fa/package/dist/data/juzs.json') if os.path.exists(N+'fa/package/dist/data/juzs.json') else None
def dump(name,o):
  b=json.dumps(o,ensure_ascii=False,separators=(',',':')).encode();z=gzip.compress(b,9,mtime=0)
  open(OUT+name+'.b64','w').write(base64.b64encode(z).decode());print(name,len(b),len(z))
SRC=json.load(open(OUT+'source.json'));D={'b':{k:v for k,v in SRC['basmala'].items() if v!=SRC['versets'][0][0]},'s':data,'t':list(tags),'j':[x['start_ayah_number'] for x in juz]}
dump('quran',D)
json.dump(D,open(OUT+'quran.json','w'),ensure_ascii=False)
def T(f):
  # le fichier d'As-Sudais contient des lignes de journal avant les données
  r=open('/tmp/src/qa/'+f).read();return json.loads(r[r.index('[{"'):])
cnt=[[len(a[2]) for a in s[4]] for s in data]
tot=0
for f in sorted(os.listdir('/tmp/src/qa')):
  if not f.endswith('.json') or f.split('_')[0] in('Mohammad',) or f.startswith('Minshawy_Muj'): continue
  d={(x['surah'],x['ayah']):x.get('segments') for x in T(f)};o=[];miss=0;multi=0
  for si,c in enumerate(cnt):
    so=[]
    for ai,n in enumerate(c):
      st=[0]*(2*n);seg=d.get((si+1,ai+1)) or []
      for a,b,x,y in seg:
        if (si,ai)==(36,129): a,b=min(a,2),min(b,3)
        if b-a>1: multi+=1
        for z in range(a,min(b,n)):
          if st[2*z+1]==0: st[2*z],st[2*z+1]=x//10,y//10
          else: st[2*z+1]=max(st[2*z+1],y//10)
      miss+=sum(1 for z in range(n) if st[2*z+1]==0)
      # différences successives : mieux compressé
      p=0;e=[]
      for q in st: e.append(q-p);p=q
      so.append(e)
    o.append(so)
  print(f,'sans minutage',miss,'groupés',multi);dump('t_'+f[:-5],o)

# puis : python3 src/morceaux.py (morceaux de la grammaire découpés dans le mot source)
