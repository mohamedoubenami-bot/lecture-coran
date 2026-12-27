import base64,os,json
R='/home/user/app/';r=lambda p:open(R+p,encoding='utf8').read()
font=base64.b64encode(open('/home/user/app/build/amiri-quran.woff2','rb').read()).decode()
# Police du Complexe Roi Fahd : fichier d'origine, non modifié (sa licence l'interdit)
hafs=base64.b64encode(open(R+'build/UthmanicHafs1Ver18.woff2','rb').read()).decode()
nb=lambda t:t.replace('« ','«\u00a0').replace(' »','\u00a0»')
js=nb('\n'.join(r(f) for f in('src/lettres.js','src/lang.js','build/guide.js','src/aff.js','build/cours.js','src/app.js')))
js=js.replace('//%%NUIT%%',nb(r('src/tahajjud.js')));
# Débuts des 604 pages et des 240 quarts de ḥizb, en numéro de verset depuis le début du Coran (0 = 1:1)
_b=[0]
for _s in json.load(open(R+'build/quran.json'))['s']: _b.append(_b[-1]+len(_s[4]))
_i=lambda s,a:_b[s-1]+a-1
js=js.replace('%%PAGES%%',','.join(str(_i(*map(int,json.load(open(R+f'build/pages/{p}.json'))[0][0].split(':')))) for p in range(1,605))).replace('%%QUARTS%%',','.join(str(_i(*x)) for x in json.load(open(R+'build/quarts.json'))))
data='\n'.join(f'<script type="application/octet-stream" id="d-{f[:-4]}">{r("build/"+f)}</script>' for f in sorted(os.listdir(R+'build')) if f.endswith('.b64') and f!='quran.b64')
gl='Traduction mot à mot : <a href="https://github.com/DrUsamaN/CoranMot">Dr Usama Nonnenmacher</a>, reprise sans modification. Phonétique : Quran.com.'
h=r('src/page.html')
for k,v in(('FONT',font),('HAFS',hafs),('ICONE',base64.b64encode(open(R+'icone/favicon.svg','rb').read()).decode()),('GLOSSRC',gl),('DATA',data),('JS',js)): h=h.replace('%%'+k+'%%',v)
import datetime,zoneinfo
VER=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Paris')).strftime('%d/%m/%Y à %Hh%M')
h=h.replace('%%VERSION%%',VER)
os.makedirs(R+'dist',exist_ok=True);open(R+'dist/version.txt','w',encoding='utf8').write(VER);open(R+'dist/lecture-du-coran.html','w',encoding='utf8').write(h);print(len(h.encode())/1e6,'Mo')

