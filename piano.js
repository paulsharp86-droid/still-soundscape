/* Salamander Grand Piano, stereo layers 2–6, retuned SFZ mapping.
   The sample pack contains independently encoded MP3 clips. */
(()=>{
'use strict';
let dataPromise=null,preparedPromise=null;
async function load(){
 if(!dataPromise)dataPromise=Promise.all([fetch('./piano-map.json'),fetch('./salamander-piano.bin')]).then(async ([m,p])=>{
   if(!m.ok||!p.ok)throw Error('Could not load the Salamander piano sample pack');
   return {mapping:await m.json(),bytes:await p.arrayBuffer()};
 }).catch(e=>{dataPromise=null;throw e});
 return dataPromise;
}
function rms(buffer,from,to){
 let sum=0,n=0;
 for(let c=0;c<buffer.numberOfChannels;c++){const a=buffer.getChannelData(c);for(let i=from;i<to;i++){sum+=a[i]*a[i];n++;}}
 return Math.sqrt(sum/Math.max(1,n));
}
function prepare(buffer,scale){
 const sr=buffer.sampleRate,N=buffer.length;
 let end=Math.min(N-Math.round(.18*sr),Math.round(6.2*sr));
 const fade=Math.round(.16*sr),span=Math.round(1.2*sr);
 const early=rms(buffer,Math.round(.03*sr),Math.min(N,Math.round(.45*sr)));
 // Select a quiet but still audible section of the recording, not the silent
 // tail. Crossfade the end into its own earlier sustain; no fresh attack.
 while(end>Math.round(2.2*sr)&&rms(buffer,end-Math.round(.3*sr),end)<early*.055)end-=Math.round(.2*sr);
 const base=Math.max(Math.round(.65*sr),end-span),loopStart=base+fade;
 if(loopStart>=end-fade)throw Error('Piano recording too short for sustained playback');
 const tailRms=rms(buffer,base,end),makeup=Math.min(10,Math.max(1,early*.12/Math.max(1e-8,tailRms)));
 const boostStart=Math.max(0,base-Math.round(.25*sr)),blendStart=end-fade;
 let peak=0;
 for(let c=0;c<buffer.numberOfChannels;c++){
   const a=buffer.getChannelData(c);
   for(let i=0;i<N;i++){
     const x=Math.max(0,Math.min(1,(i-boostStart)/Math.max(1,base-boostStart)));
     a[i]*=scale*(1+(makeup-1)*x*x*(3-2*x));
   }
   for(let i=0;i<fade;i++){
     const x=i/Math.max(1,fade-1),w=x*x*(3-2*x);
     a[blendStart+i]=a[blendStart+i]*(1-w)+a[base+i]*w;
   }
   for(let i=0;i<end;i++)peak=Math.max(peak,Math.abs(a[i]));
 }
 // This safeguard is a static sample calibration, not a playback limiter.
 const guard=peak>.98?.98/peak:1;
 if(guard<1)for(let c=0;c<buffer.numberOfChannels;c++){const a=buffer.getChannelData(c);for(let i=0;i<N;i++)a[i]*=guard;}
 return {buffer,loopStart:loopStart/sr,loopEnd:end/sr};
}
async function prepareBank(ctx,progress){
 const {mapping,bytes}=await load(),regions=mapping.regions;
 if(!Array.isArray(regions)||regions.length!==100)throw Error('Invalid piano map');
 for(let n=45;n<=101;n++)for(let layer=2;layer<=6;layer++)
   if(regions.filter(r=>n>=r.lo&&n<=r.hi&&r.layer===layer).length!==1)throw Error('Missing piano pitch '+n+' layer '+layer);
 // Decode at the stored 24 kHz rate instead of expanding every stereo recording
 // to the device's output rate. The Web Audio source resamples during playback.
 const Decoder=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 const decoder=Decoder?new Decoder(2,1,mapping.sampleRate):ctx;
 const gains=new Map(),loaded=new Map();
 for(const r of regions){
   if(gains.has(r.root))continue;
   const group=regions.filter(x=>x.root===r.root),ref=group.find(x=>x.layer===4);
   gains.set(r.root,Math.min(.22/Math.max(.00001,ref.rms),.95/Math.max(.00001,...group.map(x=>x.peak))));
 }
 let done=0;
 for(let i=0;i<regions.length;i+=4){
   await Promise.all(regions.slice(i,i+4).map(async r=>{
     if(r.offset<0||r.length<=0||r.offset+r.length>bytes.byteLength)throw Error('Truncated piano pack');
     const buffer=await decoder.decodeAudioData(bytes.slice(r.offset,r.offset+r.length));
     if(buffer.numberOfChannels!==2||buffer.duration<2)throw Error('Invalid piano recording '+r.name);
     loaded.set(r.name,prepare(buffer,gains.get(r.root)));
     progress(++done,regions.length);
   }));
 }
 return {regions,loaded};
}
async function bank(ctx,progress=()=>{}){
 // AudioBuffers are reusable across AudioContexts. Resuming a session does
 // not decode 100 recordings again.
 if(!preparedPromise)preparedPromise=prepareBank(ctx,progress).catch(e=>{preparedPromise=null;throw e});
 const {regions,loaded}=await preparedPromise;
 return {
   source(pitch,layer){
     const r=regions.find(x=>pitch>=x.lo&&pitch<=x.hi&&x.layer===layer);
     if(!r)throw Error('Missing piano note '+pitch);
     const b=loaded.get(r.name),source=ctx.createBufferSource();
     source.buffer=b.buffer;source.loop=true;source.loopStart=b.loopStart;source.loopEnd=b.loopEnd;
     source.playbackRate.value=2**(((pitch-r.root)*100+r.tune)/1200);
     return source;
   },
   sampleCount:loaded.size
 };
}
window.STILLPiano={bank,load};
})();
