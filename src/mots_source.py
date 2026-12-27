# Copies de contrôle des mots coloriés (pour les essais seulement, jamais mises en ligne) : build/mots_v4.json et build/v4/pN.woff2
import urllib.request as U, json, os, time, concurrent.futures as F
B='/home/user/app/build/'
def g(u):
  for i in range(5):
    try: return U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read()
    except Exception as e: x=e; time.sleep(1+i)
  raise x
def mots(j):
  s,p=j; return json.loads(g(f'https://api.quran.com/api/v4/verses/by_chapter/{s}?words=true&word_fields=code_v2,text_qpc_hafs,v2_page&per_page=50&page={p}'))['verses']
def police(p):
  f=B+f'v4/p{p}.woff2'
  if not os.path.exists(f):
    d=g(f'https://verses.quran.foundation/fonts/quran/hafs/v4/colrv1/woff2/p{p}.woff2'); assert d[:4]==b'wOF2'; open(f,'wb').write(d)
os.makedirs(B+'v4',exist_ok=True); V=json.load(open(B+'source.json'))['versets']; J=[(s,p) for s,v in enumerate(V,1) for p in range(1,(len(v)+49)//50+1)]
with F.ThreadPoolExecutor(10) as x:
  W={v['verse_key']:[[w['code_v2'],w['v2_page'],w['text_qpc_hafs'],w['char_type_name']] for w in v['words']] for L in x.map(mots,J) for v in L}
  assert len(W)==6236; json.dump(W,open(B+'mots_v4.json','w'),ensure_ascii=False); list(x.map(police,range(1,605)))
print(len(W),'versets,',len(os.listdir(B+'v4')),'polices')
