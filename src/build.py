import base64,os,json
R='/home/user/app/';r=lambda p:open(R+p,encoding='utf8').read()
font=base64.b64encode(open('/home/user/app/build/amiri-quran.woff2','rb').read()).decode()
# Police du Complexe Roi Fahd : fichier d'origine, non modifié (sa licence l'interdit)
hafs=base64.b64encode(open(R+'build/UthmanicHafs1Ver18.woff2','rb').read()).decode()
nb=lambda t:t.replace('« ','«\u00a0').replace(' »','\u00a0»')
js=nb('\n'.join(r('src/'+f) for f in('core.js','lang.js','guide.js','explain.js','fin.js','wasl.js','aff.js','cours.js','app.js')))
js=js.replace('//%%NUIT%%',nb(r('src/tahajjud.js')));
# Débuts des 604 pages et des 240 quarts de ḥizb, en numéro de verset depuis le début du Coran (0 = 1:1)
_b=[0]
for _s in json.load(open(R+'build/quran.json'))['s']: _b.append(_b[-1]+len(_s[4]))
_i=lambda s,a:_b[s-1]+a-1
js=js.replace('%%PAGES%%',','.join(str(_i(*map(int,json.load(open(R+f'build/pages/{p}.json'))[0][0].split(':')))) for p in range(1,605))).replace('%%QUARTS%%',','.join(str(_i(*x)) for x in json.load(open(R+'build/quarts.json'))))
gen=json.loads(r('src/cours.gen.json'));js=js.replace('%%NB%%',gen['NB']).replace('%%PC%%',gen['PC'])
data='\n'.join(f'<script type="application/octet-stream" id="d-{f[:-4]}">{r("build/"+f)}</script>' for f in sorted(os.listdir(R+'build')) if f.endswith('.b64'))
gl='Traduction mot à mot : <a href="https://github.com/DrUsamaN/CoranMot">Dr Usama Nonnenmacher</a>, reprise sans modification. Phonétique : Quran.com.'
h=r('src/page.html')
for k,v in(('FONT',font),('HAFS',hafs),('ICONE',base64.b64encode(open(R+'icone/favicon.svg','rb').read()).decode()),('GLOSSRC',gl),('DATA',data),('JS',js)): h=h.replace('%%'+k+'%%',v)
import datetime,zoneinfo
VER=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Paris')).strftime('%d/%m/%Y à %Hh%M')
h=h.replace('%%VERSION%%',VER)
os.makedirs(R+'dist',exist_ok=True);open(R+'dist/version.txt','w',encoding='utf8').write(VER);open(R+'dist/lecture-du-coran.html','w',encoding='utf8').write(h);print(len(h.encode())/1e6,'Mo')

# Version publiée dans Claude (dossier site/) : audio livré avec la page
A={'Husary_64kbps':'husary','Alafasy_128kbps':'alafasy','Minshawy_Murattal_128kbps':'minshawi','Abdul_Basit_Murattal_64kbps':'abdulbasit'}
if all(os.path.exists(R+f'site/opus/{d}.json') for d in A.values()):
  import re
  au={k:{'d':{'husary':'h','alafasy':'f','minshawi':'m','abdulbasit':'b'}[d],'t':json.load(open(R+f'site/opus/{d}.json')),'f':json.load(open(R+f'site/opus/{d}.pack.json'))} for k,d in A.items()}
  g=re.sub(r'<script type="application/octet-stream" id="d-t_([^"]+)">.*?</script>\n?',lambda m:m[0] if m[1] in A else '',h,flags=re.S)
  assert g.count('<script>\n')==1
  g=g.replace('<script>\n','<script>const AUDIO='+json.dumps(au,separators=(',',':'))+';</script>\n<script>\n')
  g=g.replace('<title>Lecture du Coran</title>','<title>Lecture du Coran</title>\n<meta name="claude:search" content="Application de lecture du Coran en français : texte arabe avec couleurs et noms des règles de tajwid, traduction mot à mot, récitation audio verset par verset et mot par mot. On touche un mot, une lettre ou une harakat pour voir sa prononciation et son rôle grammatical. Mushaf interactif, apprentissage du tajwid.">')
  open(R+'site/index.html','w',encoding='utf8').write(g);print('site',len(g.encode())/1e6,'Mo')
