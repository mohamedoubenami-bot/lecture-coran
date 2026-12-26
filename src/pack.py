"""Réunit les petits fichiers audio en paquets d'environ 5 Mo (moins de fichiers à publier). La page découpe le paquet."""
import os,json,glob
R='/home/user/app/site/';os.makedirs(R+'o',exist_ok=True);[os.remove(f) for f in glob.glob(R+'o/*')]
for d,l in(('husary','h'),('alafasy','f'),('minshawi','m'),('abdulbasit','b')):
  F={};n=0;buf=b''
  def flush():
    global n,buf
    if buf: open(f'{R}o/{l}{n:02}.mp4','wb').write(buf);n+=1;buf=b''
  T=json.load(open(f'{R}opus/{d}.json')) # seules les sourates du tableau sont livrées (limite de 256 Mio par page)
  for f in sorted((x for x in os.listdir(R+'opus/'+d) if str(int(x[:3])) in T),key=lambda x:(int(x[:3]),int(x[4:-4]))):
    b=open(R+f'opus/{d}/{f}','rb').read()
    if len(buf)+len(b)>5.6e6: flush()
    F[f'{int(f[:3])}-{f[4:-4]}']=[n,len(buf),len(b)];buf+=b
  flush();json.dump(F,open(f'{R}opus/{d}.pack.json','w'),separators=(',',':'));print(d,n)
fs=sorted(os.listdir(R+'o'));print(len(fs),sum(os.path.getsize(R+'o/'+f) for f in fs)/1e6)
