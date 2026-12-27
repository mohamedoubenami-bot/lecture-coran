"""Texte affiché : édition « QPC Hafs » du Complexe Roi Fahd (build/qpc_hafs.json, api.quran.com), recopiée telle quelle.
Chaque verset de quran.json reçoit : [5] le texte complet de la source, numéro compris ; [6] pour les 7 versets où les mots
ne sont pas séparés comme dans la traduction mot à mot, les positions [début, fin] de chaque mot dans ce texte."""
import json,gzip,base64,re
R='/home/user/app/build/'
src={v['verse_key']:v['text_qpc_hafs'] for v in json.load(open(R+'qpc_hafs.json'))['verses']}
q=json.load(open(R+'quran.json'));q.pop('b',None);assert len(src)==6236
# rang du mot (0…) : 'colle' = réunir avec le mot suivant de la source ; n = couper après n caractères
EX={'2:181':(2,'colle'),'8:6':(3,'colle'),'13:37':(7,'colle'),'37:130':(2,'colle'),'15:7':(0,'مَا'),'27:20':(3,'لِيَ'),'36:22':(0,'لِيَ')}
for i,s in enumerate(q['s']):
  for j,v in enumerate(s[4]):
    k=f'{i+1}:{j+1}';t=src[k];del v[5:];v.append(t)
    x=t[:re.search('[ \u00a0][٠-٩]+$',t).start()];n=len(v[0].split(' '))
    if k in EX:
      p=[];a=0
      for w in x.split(' '): p.append([a,a+len(w)]);a+=len(w)+1
      z,o=EX[k]
      if o=='colle': p[z:z+2]=[[p[z][0],p[z+1][1]]]
      else: c=p[z][1]-len(o);assert x[c:p[z][1]]==o;p[z:z+1]=[[p[z][0],c],[c,p[z][1]]]
      v.append(p);assert len(p)==n,k
    else: assert len(x.split(' '))==n,k
b=json.dumps(q,ensure_ascii=False,separators=(',',':'))
open(R+'quran.json','w').write(b);open(R+'quran.b64','w').write(base64.b64encode(gzip.compress(b.encode(),9,mtime=0)).decode())
json.dump({'source':'Complexe Roi Fahd, QPC Hafs, https://api.quran.com/api/v4/quran/verses/qpc_hafs','versets':[[src[f'{i+1}:{j+1}'] for j in range(len(s[4]))] for i,s in enumerate(q['s'])]},open(R+'source.json','w'),ensure_ascii=False)
