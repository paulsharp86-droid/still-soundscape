#!/usr/bin/env python3
"""Rebuild STILL's non-piano sample bank from the supplied source archives.
Usage: python build-instrument-pack.py /path/to/Still-sample-archives
Or: python build-instrument-pack.py /path/to/guitar-archive-directory --guitar-only
The second command independently rebuilds the GPL guitar clips/map in the
current directory, without requiring either VSCO archive.
Requires ffmpeg and Python 3. Sources remain unchanged.
FSS guitar recordings and derived clips: GPL-3.0-or-later, with original
FreePats composition exception retained; see Guitar-Credits.txt and source tar.
VSCO clips: CC0, see VSCO-LICENSE.txt.
"""
import sys, zipfile, tarfile, re, pathlib, subprocess, json, array, math, os
from concurrent.futures import ThreadPoolExecutor
src=pathlib.Path(sys.argv[1])
guitar_only='--guitar-only' in sys.argv
guitar=tarfile.open(src/'FSS-SteelStringGuitar-SFZ-20200521.tar.xz')
# Read once, since compressed tar random-access is expensive.
gfiles={m.name.rsplit('/',1)[-1]:guitar.extractfile(m).read() for m in guitar if m.isfile()}
def zfiles(z): return {m.rsplit('/',1)[-1]:z.read(m) for m in z.namelist() if not m.endswith('/')}
if not guitar_only:
 vfiles=zfiles(zipfile.ZipFile(src/'Still samples vsco.zip')); sfiles=zfiles(zipfile.ZipFile(src/'Still string.zip'))
def regions(files, sfz, kind, lo, hi, velocity=50, section=None):
 result=[]
 for part in files[sfz].decode('utf-8-sig').split('<region>')[1:]:
  d=dict(re.findall(r'(\w+)=([^\s<>]+)',part.split('<')[0]))
  if 'sample' not in d: continue
  name=d['sample'].replace('\\','/').rsplit('/',1)[-1]
  if name not in files or not int(d.get('lovel',0))<=velocity<=int(d.get('hivel',127)): continue
  root=int(d.get('pitch_keycenter',d.get('key',0)))
  rlo=max(lo,int(d.get('lokey',root))); rhi=min(hi,int(d.get('hikey',root)))
  if rlo>rhi: continue
  result.append(dict(kind=kind,section=section,name=name,lo=rlo,hi=rhi,root=root,tune=int(d.get('tune',0)),bow=kind in ('strings','violin'),files=files))
 return result
rr=[]
if not guitar_only:
 rr+=regions(vfiles,'Harp.sfz','harp',45,101)
 rr+=regions(vfiles,'SViolinVib.sfz','violin',64,96,50)
rr+=regions(gfiles,'FSS-SteelStringGuitar-20200521.sfz','steel',45,85,50)
if not guitar_only:
 rr+=regions(sfiles,'CelloEnsSusVib-Quiet.sfz','strings',45,54,50,'cello')
 rr+=regions(sfiles,'ViolaEnsSusVib-Quiet.sfz','strings',55,59,50,'viola')
 rr+=regions(sfiles,'ViolinEns-KS.sfz','strings',60,67,50,'violin')
for kind,low,high in [('harp',45,101),('violin',64,96),('steel',45,85),('strings',45,67)]:
 if guitar_only and kind!='steel': continue
 for p in range(low,high+1):
  assert len([r for r in rr if r['kind']==kind and r['lo']<=p<=r['hi']])==1,(kind,p)
def make(r):
 r=r.copy(); wav=r.pop('files')[r['name']]
 channels=1 if r['kind']=='steel' else 2
 p=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-i','pipe:0','-t','5.0' if r['bow'] else '6.5','-ar','24000','-ac',str(channels),'-f','f32le','pipe:1'],input=wav,stdout=subprocess.PIPE,check=True).stdout
 a=array.array('f');a.frombytes(p)
 n=len(a)//channels; assert n>24000,(r['name'],n)
 if r['bow']: start,end=int(.8*24000),min(n,int(2.6*24000))
 else: start,end=int(.03*24000),min(n,int(.45*24000))
 r.update(rms=math.sqrt(sum(x*x for x in a[start*channels:end*channels])/((end-start)*channels)),peak=max(map(abs,a)),seconds=n/24000,channels=channels)
 assert r['rms']>0.00001
 encoded=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','f32le','-ar','24000','-ac',str(channels),'-i','pipe:0','-codec:a','libmp3lame','-b:a','64k' if channels==1 else '96k','-f','mp3','pipe:1'],input=p,stdout=subprocess.PIPE,check=True).stdout
 return r,encoded
out=pathlib.Path('.')
with (out/('guitar-samples.bin' if guitar_only else 'instrument-samples.bin')).open('wb') as f, ThreadPoolExecutor(max_workers=4) as pool:
 for i,(r,b) in enumerate(pool.map(make,rr),1):
  r.update(offset=f.tell(),length=len(b));f.write(b);rr[i-1]=r
  if i%10==0: print(i,len(rr),flush=True)
(out/('guitar-map.json' if guitar_only else 'sample-map.json')).write_text(json.dumps(dict(sampleRate=24000,regions=rr),separators=(',',':')))
if not guitar_only: (out/'VSCO-LICENSE.txt').write_bytes(vfiles['VSCO-2-CE-1.1.0-LICENSE'])
(out/'Guitar-Credits.txt').write_bytes(gfiles['readme.txt']+b'\n\nSTILL changes: selected medium-velocity samples where available, resampled to 24 kHz, excerpted and MP3 encoded. The original composition exception is retained for the modified sound recordings. Original source archive and build-instrument-pack.py accompany this bank.\n')
(out/'Guitar-GPL-3.0.txt').write_bytes(gfiles['gpl.txt'])
print('Complete:',len(rr),'samples',sum(r['seconds']*24000*4*r['channels'] for r in rr)/1e6,'MB decoded')
