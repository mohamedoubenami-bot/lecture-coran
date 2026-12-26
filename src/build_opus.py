"""Regroupe les versets en fichiers légers (MP4/Opus) + table des positions, pour la version publiée dans Claude."""
import sys,subprocess,os,json,concurrent.futures as c
r,out,br=sys.argv[1:4];src=f'/tmp/au/{r}/';D=f'/home/user/app/site/opus/{out}/';os.makedirs(D,exist_ok=True)
R=24000;fs=sorted(f for f in os.listdir(src) if f.endswith('.mp3'));by={};only=set(map(int,sys.argv[5].split(','))) if len(sys.argv)>5 else None
for f in fs:
  if only and int(f[:3]) not in only: continue
  by.setdefault(int(f[:3]),[]).append(f)
def surah(s):
  T=[];buf=b'';k=0
  def flush():
    nonlocal buf,k
    if buf:
      subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(R),'-ac','1','-i','-','-c:a','libopus','-b:a',br+'k','-frame_duration','60','-movflags','+faststart','-threads','1',f'{D}{s:03}-{k}.mp4'],input=buf,check=True);k+=1;buf=b''
  for f in by[s]:
    p=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',src+f,'-f','s16le','-ar',str(R),'-ac','1','-'],capture_output=True).stdout
    assert len(p)>R*0.3,f
    T.append([k,round(len(buf)/2/R,3),round(len(p)/2/R,3)]);buf+=p+b'\0'*(int(R*.2)*2)
    if len(buf)/2/R>420: flush()
  flush();return s,T
with c.ThreadPoolExecutor(int(sys.argv[4]) if len(sys.argv)>4 else 4) as p: J=dict(p.map(surah,sorted(by)))
json.dump(J,open(f'/home/user/app/site/opus/{out}.json','w'),separators=(',',':'))
print(r,sum(len(x) for x in J.values()),'versets',len(os.listdir(D)),'fichiers',sum(os.path.getsize(D+f) for f in os.listdir(D))/1e6,'Mo')
