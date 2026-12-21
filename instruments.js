/* VSCO 2 CE harp, solo violin and string sections, plus Meta nylon- and steel-string
   guitars. SFZ-derived pitch maps, 24 kHz independently decoded sample clips.
   Source licenses: VSCO-LICENSE.txt, Meta-nylon-LICENSE.txt, Meta-steel-LICENSE.txt. */
(()=>{
'use strict';
let packPromise=null;
const prepared=new Map();
const ranges={harp:[45,101],violin:[64,96],steel:[45,84],nylon:[45,84],strings:[45,67]};
const names={harp:'Harp',violin:'Solo violin',steel:'Steel-string guitar',nylon:'Nylon-string guitar',strings:'String ensemble'};
async function load(){
 if(!packPromise)packPromise=Promise.all([fetch('./sample-map.json'),fetch('./instrument-samples.bin')]).then(async ([m,b])=>{
  if(!m.ok||!b.ok)throw Error('Could not load sampled instruments');
  return {mapping:await m.json(),bytes:await b.arrayBuffer()};
 }).catch(e=>{packPromise=null;throw e;});
 return packPromise;
}
function rms(buffer,a,b){
 let sum=0,n=0;
 for(let c=0;c<buffer.numberOfChannels;c++){const d=buffer.getChannelData(c);for(let i=Math.max(0,a);i<Math.min(b,d.length);i++){sum+=d[i]*d[i];n++;}}
 return Math.sqrt(sum/Math.max(1,n));
}
function prepare(buffer,r){
 const sr=buffer.sampleRate,N=buffer.length;
 const early=rms(buffer,Math.round((r.bow?.8:.03)*sr),Math.round((r.bow?2.6:.45)*sr));
 // Bowed samples use the stable middle of the note. Plucked samples retain
 // their real transient before a quiet sustain loop; even short high strings
 // are usable without repeatedly retriggering the attack.
 const fade=Math.round((r.bow?.19:.09)*sr),span=Math.round((r.bow?1.45:.7)*sr);
 let end=Math.min(N-Math.round(.07*sr),Math.round((r.bow?4.75:6.2)*sr));
 const minEnd=Math.round((r.bow?2.4:.65)*sr);
 while(end>minEnd&&rms(buffer,end-Math.round(.2*sr),end)<early*(r.bow?.25:.065))end-=Math.round(.1*sr);
 const base=Math.max(Math.round((r.bow?.65:.16)*sr),end-span);
 if(base+2*fade>=end)throw Error('Recording too short: '+r.name);
 const scale=Math.min((r.bow?.17:r.layer===2?.215:.19)/Math.max(.00001,r.rms),.94/Math.max(.00001,r.peak));
 const makeup=r.bow?1:Math.min(12,Math.max(1,early*.15/Math.max(1e-8,rms(buffer,base,end))));
 const boostStart=Math.max(0,base-Math.round(.22*sr)),blend=end-fade;
 let peak=0;
 for(let c=0;c<buffer.numberOfChannels;c++){
  const a=buffer.getChannelData(c);
  for(let i=0;i<N;i++){
   const x=Math.max(0,Math.min(1,(i-boostStart)/Math.max(1,base-boostStart)));
   a[i]*=scale*(1+(makeup-1)*x*x*(3-2*x));
  }
  for(let i=0;i<fade;i++){const x=i/Math.max(1,fade-1),w=x*x*(3-2*x);a[blend+i]=a[blend+i]*(1-w)+a[base+i]*w;}
  for(let i=0;i<end;i++)peak=Math.max(peak,Math.abs(a[i]));
 }
 if(peak>.98)for(let c=0;c<buffer.numberOfChannels;c++){const a=buffer.getChannelData(c);for(let i=0;i<N;i++)a[i]*=.98/peak;}
 return {buffer,loopStart:(base+fade)/sr,loopEnd:end/sr};
}
async function prepareKind(ctx,kind,progress){
 const {mapping,bytes}=await load(),regions=mapping.regions.filter(r=>r.kind===kind);
 const [lo,hi]=ranges[kind];
 for(let pitch=lo;pitch<=hi;pitch++)for(const layer of kind==='steel'?[1,2]:kind==='nylon'?[1]:[undefined])if(regions.filter(r=>pitch>=r.lo&&pitch<=r.hi&&r.layer===layer).length!==1)throw Error('Missing '+names[kind]+' pitch '+pitch);
 const Decoder=window.OfflineAudioContext||window.webkitOfflineAudioContext,decoder=Decoder?new Decoder(2,1,mapping.sampleRate):ctx;
 const samples=new Map();let done=0;
 for(const r of regions){
   if(r.length<=0||r.offset<0||r.offset+r.length>bytes.byteLength)throw Error('Truncated sample pack');
   let b;
   try{b=await decoder.decodeAudioData(bytes.slice(r.offset,r.offset+r.length));}
   catch(e){
    // A live mobile context sometimes rejects concurrent/offline decoding.
    // Retry a fresh offline decoder, then the active context.
    try{if(!Decoder)throw e;b=await new Decoder(2,1,mapping.sampleRate).decodeAudioData(bytes.slice(r.offset,r.offset+r.length));}
    catch{b=await ctx.decodeAudioData(bytes.slice(r.offset,r.offset+r.length));}
   }
   if(b.duration<1||b.numberOfChannels!==r.channels)throw Error('Invalid sample '+r.name);
   let natural=null;
   if(kind==='harp'){
    natural=ctx.createBuffer(b.numberOfChannels,b.length,b.sampleRate);
    const gain=Math.min(.19/Math.max(.00001,r.rms),.94/Math.max(.00001,r.peak));
    const fade=Math.min(b.length,Math.round(.16*b.sampleRate));
    for(let c=0;c<b.numberOfChannels;c++){
     const raw=b.getChannelData(c),dest=natural.getChannelData(c);
     for(let j=0;j<b.length;j++)dest[j]=raw[j]*gain*Math.min(1,(b.length-1-j)/Math.max(1,fade));
    }
   }
   samples.set(r.name,{...prepare(b,r),natural});progress(++done,regions.length);
   await new Promise(resolve=>setTimeout(resolve,0));
 }
 return {regions,samples};
}
async function bank(ctx,kind,progress=()=>{}){
 if(!ranges[kind])throw Error('Unknown instrument '+kind);
 if(!prepared.has(kind))prepared.set(kind,prepareKind(ctx,kind,progress).catch(e=>{prepared.delete(kind);throw e;}));
 const {regions,samples}=await prepared.get(kind);
 return {source(pitch,layer=null,natural=false){
  const chosen=kind==='steel'?(layer===2?2:1):kind==='nylon'?1:undefined;
  const r=regions.find(x=>pitch>=x.lo&&pitch<=x.hi&&x.layer===chosen);
  if(!r)throw Error('Missing '+names[kind]+' note '+pitch);
  const b=samples.get(r.name),s=ctx.createBufferSource();
  s.buffer=natural&&b.natural?b.natural:b.buffer;s.loop=!(natural&&b.natural);if(s.loop){s.loopStart=b.loopStart;s.loopEnd=b.loopEnd;}
  s.playbackRate.value=2**(((pitch-r.root)*100+r.tune)/1200);
  return s;
 },sampleCount:samples.size};
}
window.STILLInstruments={bank,load,names,release:kind=>prepared.delete(kind)};
})();
