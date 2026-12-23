const CACHE='still-beta-08h';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./instruments.js','./instrument-samples.bin','./sample-map.json','./VSCO-LICENSE.txt','./Meta-nylon-LICENSE.txt','./Meta-steel-LICENSE.txt','./piano.js','./piano-map.json','./salamander-piano.bin','./Salamander-Credits.txt','./Background-Credits.txt','./background-rain.mp3','./background-river.mp3','./background-ocean.mp3','./background-fan.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('still-beta-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
});
