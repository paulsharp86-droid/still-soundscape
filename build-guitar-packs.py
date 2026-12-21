#!/usr/bin/env python3
"""CC0 Meta guitar sample preparation. Usage: python build-guitar-packs.py ../upload ../STILL_Beta_08b
Retains the original CC0 VSCO clips byte-for-byte; replaces the original FSS bank.
Requires ffmpeg and Python 3. Source archives are not modified.
"""
import json,zipfile,re,sys,pathlib,subprocess,array,math
from concurrent.futures import ThreadPoolExecutor
src=pathlib.Path(sys.argv[1]); old=pathlib.Path(sys.argv[2])
base=json.loads((old/'sample-map.json').read_text()); oldbytes=(old/'instrument-samples.bin').read_bytes()
regions=[]; pack=bytearray()
for r in base['regions']:
 if r['kind']=='steel': continue
 b=oldbytes[r['offset']:r['offset']+r['length']]
 r=dict(r,offset=len(pack));pack.extend(b);regions.append(r)
names=['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B']
opens={'LowE':40,'A':45,'D':50,'G':55,'B':59,'HighE':64}
tasks=[]
for kind,archive,layers,high in [('nylon','Still nylon guitar.zip',['01Finger'],83),('steel','Still steel string.zip',['01','02'],84)]:
 with zipfile.ZipFile(src/archive) as z:
  files={}
  for n in z.namelist():
   m=re.search(r'_String(\w+)_Vel(\w+)_([A-G]s?)(\d)_\d+\.wav$',n)
   if m:
    string,layer,note,octave=m.groups()
    p=(int(octave)+1)*12+names.index(note)
    files.setdefault((layer,p),[]).append((string,n))
  for layer in layers:
   for p in range(45,high+1):
    candidates=files[layer,p]
    # First-position preference: use lowest string within first four frets,
    # otherwise the closest open string; stable mapping across layers.
    string,n=min(candidates,key=lambda q:(0 if p-opens[q[0]]<=4 else 1,opens[q[0]] if p-opens[q[0]]<=4 else -opens[q[0]]))
    r=dict(kind=kind,name=pathlib.Path(n).name,lo=p,hi=84 if kind=='nylon' and p==83 else p,root=p,tune=0,bow=False,section=string,layer=int(layer[:2]))
    tasks.append((r,z.read(n)))
  pathlib.Path('Meta-'+kind+'-LICENSE.txt').write_bytes(z.read(next(n for n in z.namelist() if n.endswith('/LICENSE'))))
def process(task):
 r,wav=task
 pcm=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-i','pipe:0','-t','5.0','-ar','24000','-ac','2','-f','f32le','pipe:1'],input=wav,stdout=subprocess.PIPE,check=True).stdout
 a=array.array('f');a.frombytes(pcm);n=len(a)//2
 assert n>=24000,(r['name'],n)
 start,end=int(.03*24000),min(n,int(.45*24000))
 r.update(rms=math.sqrt(sum(x*x for x in a[start*2:end*2])/((end-start)*2)),peak=max(map(abs,a)),seconds=n/24000,channels=2)
 assert r['rms']>1e-6
 b=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','f32le','-ar','24000','-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','96k','-f','mp3','pipe:1'],input=pcm,stdout=subprocess.PIPE,check=True).stdout
 return r,b
with ThreadPoolExecutor(max_workers=4) as pool:
 for i,(r,b) in enumerate(pool.map(process,tasks),1):
  r.update(offset=len(pack),length=len(b));pack.extend(b);regions.append(r)
  if i%20==0:print(i,'/',len(tasks),flush=True)
for kind,lo,hi,layers in [('harp',45,101,[None]),('violin',64,96,[None]),('strings',45,67,[None]),('nylon',45,84,[1]),('steel',45,84,[1,2])]:
 for layer in layers:
  for p in range(lo,hi+1):
   assert sum(r['kind']==kind and r.get('layer')==layer and r['lo']<=p<=r['hi'] for r in regions)==1,(kind,layer,p)
pathlib.Path('instrument-samples.bin').write_bytes(pack)
pathlib.Path('sample-map.json').write_text(json.dumps(dict(sampleRate=24000,regions=regions),separators=(',',':')))
print('Total',len(regions),'samples',len(pack)/1e6,'MB')
