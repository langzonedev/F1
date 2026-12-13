const CACHE='pitwall-v1.2.1-touch';
const ASSETS=['./','./index.html','./style.css','./app.js','./sim.js','./ui-state.js','./profiles.js','./icon.svg','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./docs/RESEARCH.md','./docs/PHYSICS.md','./fonts/fonts.css','./fonts/font-0.ttf','./fonts/font-1.ttf','./fonts/font-2.ttf','./fonts/font-3.ttf','./fonts/font-4.ttf','./fonts/font-5.ttf','./fonts/font-6.ttf','./fonts/font-7.ttf'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pitwall-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
// Versioned cache-first app shell keeps a running race on one coherent release.
// A waiting worker activates only from the player's Update available button.
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin||!new URL(event.request.url).pathname.startsWith(new URL('./',self.location).pathname))return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(cached => {
    if (cached) return cached;
    return fetch(event.request).catch(() => event.request.mode === 'navigate'
      ? caches.open(CACHE).then(cache=>cache.match('./index.html'))
      : Response.error());
  }));
});
