const CACHE='still-beta-08a';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./soundfont.js','./TimGM6mb.sf2','./SoundFont-Credits.txt','./SoundFont-GPL-2.0.txt','./piano.js','./piano-map.json','./salamander-piano.bin','./Salamander-Credits.txt'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('still-beta-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));
});
