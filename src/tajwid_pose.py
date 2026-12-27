"""Reporte le marquage de tajwid de Quran.com (build/tajwid_source.json) sur les mots affichés. Aucune règle n'est déduite ici :
chaque balise de la source est placée sur la même lettre du texte affiché, dont l'écriture diffère à peine (appuis, codes des signes).
Sortie build/tajwid.json : pour chaque mot [position, règle, position, règle…]. S'arrête si une seule balise ne trouve pas sa lettre."""
import json,re,gzip,base64,unicodedata,collections,sys
R='/home/user/app/build/'
Q=json.load(open(R+'quran.json'));SRC=json.load(open(R+'tajwid_source.json'))
CLASSES=['ham_wasl','laam_shamsiyah','slnt','madda_normal','madda_permissible','madda_necessary','madda_obligatory_mottasel','madda_obligatory_monfasel','ghunnah','ikhafa','idgham_ghunnah','idgham_shafawi','ikhafa_shafawi','iqlab','idgham_wo_ghunnah','idgham_mutajanisayn','idgham_mutaqaribayn','qalaqah']
FORME='custom-alef-maksora' # dessin du petit alif chez Quran.com, pas une règle
BAL=re.compile(r'<rule class="?([\w-]+)"?>|</rule>')
marque=lambda c:unicodedata.category(c) in('Mn','Cf') or c in'ـۥۦ' or c in' \u00a0'
FAM=['يىئٮےۧ','اأإآٱٰ','وؤۥ','يۦۧ','ءأإؤئٕٔ','ْۡ۟۠','ًٌٍَُِۭٖٗٞٓۢ','هة']
def cout(a,b):
  if a==b: return 0
  if any(a in f and b in f for f in FAM): return .4
  return .9 if marque(a) and marque(b) else 3
saut=lambda c:.5 if marque(c) else 1.4
def lire(t): # texte sans balises, et pour chaque caractère la règle de la balise la plus proche
  o=[];pile=[];spans=[];p=0
  for m in BAL.finditer(t):
    for c in t[p:m.start()]: o.append((c,pile[-1] if pile else None))
    p=m.end()
    if m[1]: pile.append(len(spans));spans.append(m[1])
    else: pile.pop()
  assert not pile,t
  for c in t[p:]: o.append((c,None))
  assert '<' not in ''.join(c for c,_ in o),t
  return o,spans
def aligner(a,b):
  n,m=len(a),len(b);C=[[0]*(m+1) for _ in range(n+1)]
  for i in range(1,n+1): C[i][0]=C[i-1][0]+saut(a[i-1])
  for j in range(1,m+1): C[0][j]=C[0][j-1]+saut(b[j-1])
  for i in range(1,n+1):
    for j in range(1,m+1): C[i][j]=min(C[i-1][j-1]+cout(a[i-1],b[j-1]),C[i-1][j]+saut(a[i-1]),C[i][j-1]+saut(b[j-1]))
  i,j=n,m;P=[None]*n
  while i and j:
    if abs(C[i][j]-C[i-1][j-1]-cout(a[i-1],b[j-1]))<1e-9: i-=1;j-=1;P[i]=j
    elif abs(C[i][j]-C[i-1][j]-saut(a[i-1]))<1e-9: i-=1
    else: j-=1
  return P
def mots(v):
  x=re.sub(r'[ \u00a0][٠-٩]+$','',v[5])
  return [x[i:j] for i,j in v[6]] if len(v)>6 and v[6] else x.split(' ')
arret=lambda c:'\u06d6'<=c<='\u06db' or c=='\u200c' # signes d'arrêt : placés avant ou après le petit wâw selon l'édition, ils ne comptent pas
def poser(src,mot): # (règles posées [(position, règle)…], nombre de balises par règle, balises sans lettre)
  o,spans=lire(src);nb=collections.Counter(x for x in spans if x!=FORME);r=[];perdu=[]
  io=[i for i,(c,_) in enumerate(o) if not arret(c)];im=[i for i,c in enumerate(mot) if not arret(c)]
  P=dict((io[i],im[j]) for i,j in enumerate(aligner([o[i][0] for i in io],[mot[i] for i in im])) if j is not None)
  for z,cl in enumerate(spans):
    if cl==FORME: continue
    # la règle porte sur les lettres de la balise ; s'il n'y a qu'un signe, sur ce signe
    fils=[i for i in io if o[i][1]==z or o[i][1] is not None and spans[o[i][1]]==FORME and o[i][1]==z+1]
    base=[i for i in fils if not marque(o[i][0])] or [i for i in fils if o[i][0]!='ـ']
    if cl not in CLASSES or not base or any(i not in P for i in base): perdu.append(cl);continue
    for i in base:
      if o[i][0]!=mot[P[i]]: ecarts[(o[i][0],mot[P[i]])]+=1
      r.append((P[i],CLASSES.index(cl)))
  return r,nb,perdu
# Seul endroit où la source marque un signe (petit wâw) que le mushaf affiché n'écrit pas
ABSENT={(17,7,12):['madda_normal']}
memo={};out=[];ko=[];vus=collections.Counter();ecarts=collections.Counter()
for s,S in enumerate(Q['s'],1):
  out.append([])
  for a,v in enumerate(S[4],1):
    W=SRC[f'{s}:{a}'];D=mots(v);L=[];assert len(W)==len(D),(s,a)
    if len(v)>6 and v[6]: # versets où la source ne sépare pas les mots au même endroit : on aligne le verset entier
      r,nb,perdu=poser(' '.join(w[0] for w in W),' '.join(D));vus+=nb;ko+=[(s,a,0,c) for c in perdu];p=0
      for d in D: L.append([x for q,c in r if p<=q<p+len(d) for x in(q-p,c)]);p+=len(d)+1
    else:
      for k,(w,mot) in enumerate(zip(W,D),1):
        if (w[0],mot) not in memo: memo[w[0],mot]=poser(w[0],mot)
        r,nb,perdu=memo[w[0],mot];vus+=nb;L.append([x for q in r for x in q])
        if perdu!=ABSENT.get((s,a,k),[]): ko.append((s,a,k,perdu,w[0],mot))
    out[-1].append(L)
print('balises posées',sum(vus.values()),dict(vus));print('lettres de code différent',[(a,b,hex(ord(a)),hex(ord(b)),n) for (a,b),n in ecarts.most_common()])
if ko: print('NON : balises sans lettre',len(ko),ko[:15]);sys.exit(1)
total=sum(len([1 for m in BAL.finditer(w[0]) if m[1] and m[1]!=FORME]) for W in SRC.values() for w in W);assert total==sum(vus.values()),total
b=json.dumps({'c':CLASSES,'v':out,'n':[vus[c] for c in CLASSES]},ensure_ascii=False,separators=(',',':'))
open(R+'tajwid.json','w').write(b);open(R+'tajwid.b64','w').write(base64.b64encode(gzip.compress(b.encode(),9,mtime=0)).decode());print('ok',total,'balises sur',total)
