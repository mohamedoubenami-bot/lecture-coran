"""Couleurs que la police « Tajweed V4 » de Quran.com contient pour chaque mot, lues dans ses 604 fichiers. Rien n'est déduit :
chaque dessin de mot est fait de couches, chaque couche porte une couleur de la palette. Sortie build/couleurs.b64 : par verset,
deux chiffres hexadécimaux par mot (1 gris, 2 deux temps, 4 deux à six temps, 8 quatre ou cinq, 16 six temps, 32 nez, 64 rebond, 128 épais)."""
import json,gzip,base64,collections
from fontTools.ttLib import TTFont
R='/home/user/app/build/'
PAL=[(0,0,0),(165,165,165),(163,165,165),(181,0,0),(255,123,0),(206,158,0),(9,176,0),(63,72,230),(47,173,255),(244,0,0),None,None,None,(0,0,0),(4,0,0),(159,165,165)] # palette claire attendue
BIT={1:1,2:1,15:1,5:2,4:4,9:8,3:16,6:32,8:64,7:128,0:0,13:0,14:0}
M=json.load(open(R+'mots_v4.json'));V=json.load(open(R+'source.json'))['versets'];P={}
for p in range(1,605):
  f=TTFont(R+f'v4/p{p}.woff2');C=f['COLR'];assert C.version==0;q=[(c.red,c.green,c.blue) for c in f['CPAL'].palettes[0]]
  assert len(q)==16 and all(a is None or a==b for a,b in zip(PAL,q)),p
  P[p]={c:[l.colorID for l in C.ColorLayers.get(n,[])] for c,n in f.getBestCmap().items()}
o=[];n=0;tot=collections.Counter()
for s,v in enumerate(V,1):
  L=[]
  for a in range(1,len(v)+1):
    t=''
    for g,p,_,k in M[f'{s}:{a}']:
      if k!='word': continue
      m=0
      for c in g.replace(' ',''):
        ids=P[p][ord(c)];assert ids,(s,a,g)
        for i in ids: m|=BIT[i] # KeyError si une couleur inconnue apparaît
      t+=f'{m:02x}';n+=1;tot[m]+=1
    L.append(t)
  o.append(L)
assert n==77429
open(R+'couleurs.b64','w').write(base64.b64encode(gzip.compress(json.dumps(o,separators=(',',':')).encode(),9,mtime=0)).decode());print('ok',n,'mots')
