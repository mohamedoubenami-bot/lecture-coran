"""Le service Quran.com envoie-t-il exactement le texte de référence, pour les 114 sourates ?"""
import json,urllib.request,concurrent.futures as F
S=json.load(open('/home/user/app/build/source.json'))['versets'] # référence des contrôles
def g(n):
  r=urllib.request.Request(f'https://api.quran.com/api/v4/quran/verses/qpc_hafs?chapter_number={n}',headers={'User-Agent':'Mozilla/5.0'})
  return [v['text_qpc_hafs'] for v in json.load(urllib.request.urlopen(r,timeout=30))['verses']]
with F.ThreadPoolExecutor(8) as p: R=list(p.map(g,range(1,115)))
print(sum(map(len,R)),'versets, différents :',sum(a!=b for x,y in zip(R,S) for a,b in zip(x,y)),[len(a)==len(b) for a,b in zip(R,S)].count(False))
assert all(x==y for x,y in zip(R,S)) and len(R)==len(S)==114
