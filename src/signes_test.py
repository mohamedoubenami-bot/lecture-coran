"""Repères visuels des leçons 2, 5 et 10, contrôlés sur tout le texte affiché (Complexe Roi Fahd) : le signe écrit suffit pour savoir quoi dire."""
import json,re,collections
B='\u0621-\u063a\u0641-\u064a\u0671';M='\u064b-\u065f\u0670\u06d6-\u06ed\u08f0-\u08f2\u0640'
SUP='\u064b\u064c\u064d';DEC='\u0657\u065e\u0656\u08f0\u08f1\u08f2';VOY='\u064e\u064f\u0650\u0651'
S=json.load(open('/home/user/app/build/source.json'))['versets'];C=collections.Counter();ko=[]
for si,s in enumerate(S):
  for ai,t in enumerate(s):
    W=t.split('\xa0')[0].split(' ');L=[(m[1],m[2],i) for i,w in enumerate(W) for m in re.finditer(f'([{B}])([{M}]*)',w)]
    for i,(b,m,w) in enumerate(L):
      r=f'{si+1}:{ai+1} {W[w]}';tan=any(c in SUP+DEC for c in m);pm=any(c in '\u06e2\u06ed' for c in m)
      j=i+1
      if tan or (pm and any(c in VOY for c in m)):
        while j<len(L) and L[j][2]==w: j+=1
      if j>=len(L): continue
      nb,nm=L[j][:2];sh='\u0651' in nm;sk='\u06e1' in m;nu=not any(c in VOY for c in m)
      if '\u0653' in m and nu: C['lettre isolée']+=1;continue
      g=nb in 'ءأإؤئآهعحغخ'
      if b=='ن' and nu and not tan or tan or pm:
        k='petit mîm' if pm else ('clair' if (sk if not tan else any(c in SUP for c in m)) else 'fond')
        if nb=='ٱ': C['devant ٱ']+=1;continue
        if k=='petit mîm': ok=nb=='ب'
        elif k=='clair': ok=g or (not tan and L[j][2]==w and nb in 'وي') or '\u06dc' in m
        else: ok=(sh and nb in 'لرنم') or (not sh and nb in 'وي' and L[j][2]!=w) or (not sh and nb in 'تثجدذزسشصضطظفقك')
        C['n '+k+(' tanwin' if tan else '')]+=1
        if not ok: ko.append((k,r,W[L[j][2]]))
      if b=='م' and nu and not tan and not pm:
        k='clair' if sk else 'fond';ok=(nb not in 'مب') if sk else ((nb=='م' and sh) or (nb=='ب' and not sh));C['m '+k]+=1
        if not ok: ko.append(('m '+k,r,W[L[j][2]]))
      if b=='ل' and i and L[i-1][0]=='ٱ' and L[i-1][2]==w:
        k='dit' if sk else 'muet' if nu else 'porte une voyelle';C['lâm '+k]+=1
        if (k=='dit' and sh) or (k=='muet' and not sh): ko.append(('lâm '+k,r))
print(dict(C));print('écarts',len(ko),ko[:30]);raise SystemExit(bool(ko))
