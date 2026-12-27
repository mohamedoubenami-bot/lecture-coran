"""Grammaire : chaque morceau de mot est découpé dans le mot de la source, pas repris d'un autre fichier."""
import json,re,gzip,base64
P='/home/user/app/build/quran.json';q=json.load(open(P));st=lambda z:re.sub('[\u06d6-\u06db\u06de\u06e9\u00a0 ]','',z);n=0;ko=[]
for i,s in enumerate(q['s']):
  for j,v in enumerate(s[4]):
    for x,w in zip(v[4],v[0].split(' ')):
      b=st(w);f=x[0::2]
      if ''.join(f)==b: continue
      o=[];k=0
      for m in f:
        d=k
        for c in m.replace(' ',''):
          while k<len(b) and b[k]!=c and b[k] in '\u06ed\u06e2\u06dc': k+=1
          if k>=len(b) or b[k]!=c: ko.append((i+1,j+1,f,b));break
          k+=1
        while k<len(b) and b[k] in '\u06ed\u06e2\u06dc': k+=1
        o.append(b[d:k])
      if ko and ko[-1][:2]==(i+1,j+1) and ''.join(o)!=b: continue
      x[0::2]=o;n+=1
print('repris de la source',n,'à voir',ko)
bad=[(i+1,j+1) for i,s in enumerate(q['s']) for j,v in enumerate(s[4]) for x,w in zip(v[4],v[0].split(' ')) if ''.join(x[0::2])!=st(w)];print('encore différents',bad)
json.dump(q,open(P,'w'),ensure_ascii=False);open(P[:-4]+'b64','w').write(base64.b64encode(gzip.compress(json.dumps(q,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0)).decode())
