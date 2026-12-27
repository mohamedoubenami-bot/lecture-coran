# Télécharge le marquage de tajwid de Quran.com, mot par mot, tel quel : build/tajwid_source.json {"s:a": [mot, ...]}
import json,urllib.request,concurrent.futures as F
def page(s,p):
  u=f"https://api.quran.com/api/v4/verses/by_chapter/{s}?words=true&per_page=50&page={p}&word_fields=text_qpc_hafs,text_uthmani_tajweed"
  for _ in range(5):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read())
    except Exception as e: err=e
  raise err
def sourate(s):
  o={};p=1
  while p:
    d=page(s,p)
    for v in d['verses']: o[v['verse_key']]=[[w['text_uthmani_tajweed'],w['text_qpc_hafs'],w['transliteration']['text']] for w in v['words'] if w['char_type_name']=='word']
    p=d['pagination']['next_page']
  return o
R={}
with F.ThreadPoolExecutor(6) as P:
  for o in P.map(sourate,range(1,115)): R.update(o)
json.dump(R,open('/home/user/app/build/tajwid_source.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(R),'versets',sum(map(len,R.values())),'mots')
