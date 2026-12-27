# Page web : même fichier, avec les liens d'icônes et la demande de non-référencement dans l'en-tête
h=open('/home/user/app/dist/lecture-du-coran.html',encoding='utf8').read();t='</title>';i=h.index(t)+len(t)
h=h[:i]+'<meta name="robots" content="noindex"><link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">'+h[i:]
open('/home/user/lecture-coran/index.html','w',encoding='utf8').write(h)
