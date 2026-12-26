# Mise en page du mushaf de Médine (604 pages, 15 lignes) : pour chaque page, [ligne, nombre de mots, …]. Source : api.quran.com (build/pages/).
import json,gzip,base64,collections
R='/home/user/app/build/';out=[]
for p in range(1,605):
  L=collections.OrderedDict()
  for _,l,_ in json.load(open(f'{R}pages/{p}.json')):
    for x in l: L[x]=L.get(x,0)+1
  out.append([z for kv in L.items() for z in kv])
b=base64.b64encode(gzip.compress(json.dumps(out,separators=(',',':')).encode(),9)).decode()
open(R+'mushaf.b64','w').write(b);print(len(b)/1e3,'Ko',sum(sum(x[1::2]) for x in out),'mots')
