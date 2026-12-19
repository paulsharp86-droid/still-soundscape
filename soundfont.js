/* STILL — focused, native Web Audio SF2 sample player.
 * Handles the four bank-zero instruments in the bundled uncompressed mono SF2.
 * Program and instrument zones, root-key overrides, pitch correction and loop
 * metadata are read from the actual font. STILL controls the volume envelopes.
 * Not a full General MIDI synthesizer: no MIDI sequencing, SF3, or arbitrary
 * SF2 modulation matrix. No remote dependencies.
 */
(()=>{
'use strict';
const PROGRAMS={piano:0,steel:25,violin:40,harp:46};
const NAME='TimGM6mb.sf2';
let rawPromise=null;
function parse(arrayBuffer){
 const v=new DataView(arrayBuffer);
 const str=(p,n)=>String.fromCharCode(...new Uint8Array(arrayBuffer,p,n));
 const u16=p=>v.getUint16(p,true),s16=p=>v.getInt16(p,true),u32=p=>v.getUint32(p,true);
 function chunks(start,end){
   const records={};
   for(let p=start;p+8<=end;){
     const name=str(p,4),len=u32(p+4),offset=p+8;
     if(offset+len>end)throw Error('Truncated SoundFont chunk: '+name);
     if(name==='LIST'&&len>=4)records[str(offset,4)]={offset:offset+4,length:len-4};
     else records[name]={offset,length:len};
     p=offset+len+(len&1);
   }
   return records;
 }
 if(v.byteLength<12||str(0,4)!=='RIFF'||str(8,4)!=='sfbk')throw Error('Expected an uncompressed SF2 SoundFont');
 const mainEnd=8+u32(4);
 if(mainEnd>v.byteLength)throw Error('Incomplete SoundFont');
 const top=chunks(12,mainEnd);
 if(!top.pdta||!top.sdta)throw Error('Missing SoundFont sample or preset table');
 const pd=chunks(top.pdta.offset,top.pdta.offset+top.pdta.length);
 const sd=chunks(top.sdta.offset,top.sdta.offset+top.sdta.length);
 if(!sd.smpl||sd.smpl.length%2)throw Error('Missing 16-bit SF2 sample data');
 const smpl=sd.smpl.offset,frames=sd.smpl.length/2;
 const rows=(key,size,read)=>{
   const c=pd[key];
   if(!c||c.length%size)throw Error('Invalid SoundFont table: '+key);
   return Array.from({length:c.length/size},(_,i)=>read(c.offset+i*size));
 };
 const ph=rows('phdr',38,p=>({program:u16(p+20),bank:u16(p+22),bag:u16(p+24)}));
 const pb=rows('pbag',4,p=>u16(p));
 const pg=rows('pgen',4,p=>[u16(p),u16(p+2)]);
 const ins=rows('inst',22,p=>u16(p+20));
 const ib=rows('ibag',4,p=>u16(p));
 const ig=rows('igen',4,p=>[u16(p),u16(p+2)]);
 const sh=rows('shdr',46,p=>({start:u32(p+20),end:u32(p+24),loopStart:u32(p+28),
   loopEnd:u32(p+32),rate:u32(p+36),root:v.getUint8(p+40),correction:v.getInt8(p+41),type:u16(p+44)}));
 const signed=n=>n>=32768?n-65536:n;
 function collect(bags,gens,first,last,link){
   if(first<0||last>=bags.length||first>last)throw Error('Invalid SoundFont zone index');
   let global=new Map(),result=[];
   for(let i=first;i<last;i++){
     const z=new Map(gens.slice(bags[i],bags[i+1]));
     if(!z.has(link)){global=new Map([...global,...z]);continue;}
     result.push(new Map([...global,...z]));
   }
   return result;
 }
 const val=(z,k,def=0)=>z.has(k)?signed(z.get(k)):def;
 const range=z=>{const n=z.get(43)??0x7f00;return [n&255,n>>>8];};
 const presets={};
 for(const [kind,program] of Object.entries(PROGRAMS)){
   const p=ph.findIndex((h,i)=>i<ph.length-1&&h.program===program&&h.bank===0);
   if(p<0)throw Error('SoundFont missing '+kind+' (GM '+program+')');
   const result=[];
   for(const pz of collect(pb,pg,ph[p].bag,ph[p+1].bag,41)){
     const ix=pz.get(41);
     if(ix>=ins.length-1)throw Error('Invalid SoundFont instrument');
     for(const iz of collect(ib,ig,ins[ix],ins[ix+1],53)){
       const id=iz.get(53),h=sh[id];
       if(!h||id>=sh.length-1)throw Error('Invalid SoundFont sample');
       if(h.type!==1)throw Error('This build uses mono SF2 samples');
       const pr=range(pz),ir=range(iz),lo=Math.max(pr[0],ir[0]),hi=Math.min(pr[1],ir[1]);
       if(lo>hi)continue;
       const start=h.start+val(iz,0)+32768*val(iz,4),end=h.end+val(iz,1)+32768*val(iz,12);
       const ls=h.loopStart+val(iz,2)+32768*val(iz,45),le=h.loopEnd+val(iz,3)+32768*val(iz,50);
       if(start<0||end>frames||start>=ls||ls+4>=le||le>end||h.rate<8000||h.rate>96000)
         throw Error('Invalid or non-sustaining SF2 sample for '+kind);
       if(!(val(iz,54)&1))throw Error('Missing sustain loop for '+kind);
       const root=val(iz,58,h.root),tune=val(iz,51)*100+val(pz,51)*100+val(iz,52)+val(pz,52)+h.correction;
       result.push({kind,id,lo,hi,start,end,ls,le,rate:h.rate,root,tune,scaleTune:val(iz,56,100)});
     }
   }
   if(!result.length)throw Error('No playable samples for '+kind);
   // Every piano, guitar, violin and harp note needed by STILL, including octave
   // harmonies and the lead's 5-semitone guard band, must have a sample.
   for(let n=45;n<=101;n++)if(!result.some(z=>n>=z.lo&&n<=z.hi))throw Error('Missing '+kind+' sample at MIDI '+n);
   presets[kind]=result;
 }
 return {presets,pcm:(start,len)=>{
   const out=new Float32Array(len);
   for(let i=0;i<len;i++)out[i]=s16(smpl+2*(start+i))/32768;
   return out;
 }};
}
async function load(url='./'+NAME){
 if(!rawPromise)rawPromise=fetch(url).then(r=>{
   if(!r.ok)throw Error('Could not load '+NAME+' (HTTP '+r.status+')');
   return r.arrayBuffer();
 }).then(parse).catch(error=>{rawPromise=null;throw error;});
 return rawPromise;
}
function metrics(a,start=0,end=a.length){
 let peak=0,energy=0;
 for(let i=start;i<end;i++){const x=a[i];peak=Math.max(peak,Math.abs(x));energy+=x*x;}
 return {peak,rms:Math.sqrt(energy/Math.max(1,end-start))};
}
function bank(ctx,parsed){
 const cache=new Map();
 function buffers(z){
   const key=[z.id,z.start,z.end,z.ls,z.le,z.rate].join(':');
   if(cache.has(key))return cache.get(key);
   const a=parsed.pcm(z.start,z.end-z.start),ls=z.ls-z.start,le=z.le-z.start,loop=a.subarray(ls,le);
   const body=metrics(a),sustain=metrics(loop);
   if(!body.peak||!sustain.rms)throw Error('Silent SoundFont sample');
   // Match quiet instruments without changing the source file. Melody keeps the
   // recorded attack and a restrained audible sustain floor. Chords use the
   // font's steady loop region as a soft, continuous orchestral-style bed.
   const sustainTarget=.20,startGain=.80/body.peak,loopGain=Math.min(sustainTarget/sustain.rms,.92/sustain.peak);
   const rampStart=Math.max(0,ls-Math.min(Math.round(z.rate*.09),Math.ceil(ls*.40)));
   const shaped=new Float32Array(a.length);
   for(let i=0;i<a.length;i++){
     const x=Math.max(0,Math.min(1,(i-rampStart)/Math.max(1,ls-rampStart)));
     const blend=x*x*(3-2*x);
     shaped[i]=a[i]*(startGain+(loopGain-startGain)*blend);
   }
   const peak=metrics(shaped).peak,adjust=peak>.94?.94/peak:1;
   for(let i=0;i<shaped.length;i++)shaped[i]*=adjust;
   const melody=ctx.createBuffer(1,shaped.length,z.rate);
   melody.getChannelData(0).set(shaped);
   const pad=ctx.createBuffer(1,loop.length,z.rate),padGain=Math.min(.36/sustain.rms,.92/sustain.peak);
   const d=pad.getChannelData(0);
   for(let i=0;i<loop.length;i++)d[i]=loop[i]*padGain;
   const result={melody,pad,ls:ls/z.rate,le:le/z.rate};
   cache.set(key,result);return result;
 }
 // Prepare all needed regions up front, before scheduling any chords.
 for(const zones of Object.values(parsed.presets))for(const z of zones)if(z.hi>=45&&z.lo<=101)buffers(z);
 return {
   source(kind,pitch,pad=false){
     const z=parsed.presets[kind]?.find(x=>pitch>=x.lo&&pitch<=x.hi);
     if(!z)throw Error('No SoundFont region for '+kind+' MIDI '+pitch);
     const b=buffers(z),source=ctx.createBufferSource();
     source.buffer=pad?b.pad:b.melody;source.loop=true;
     source.loopStart=pad?0:b.ls;source.loopEnd=pad?b.pad.duration:b.le;
     source.playbackRate.value=Math.pow(2,((pitch-z.root)*z.scaleTune+z.tune)/1200);
     return source;
   },
   sampleCount:cache.size
 };
}
window.STILLSoundFont={load,bank,parse};
})();
