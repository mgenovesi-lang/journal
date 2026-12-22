/* opens the journal without internet; what you write is never kept here but in the device's own storage */
const C='journal-10',F=['./','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('journal-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x})));return}
  if(u.origin!==location.origin)return;
  const key=r.mode==='navigate'?'./':r;
  e.respondWith((async()=>{const old=await caches.match(key);const net=fetch(r).then(async x=>{if(x.ok)await(await caches.open(C)).put(key,x.clone());return x});e.waitUntil(net.catch(()=>{}));
    if(!old)return net;return Promise.race([net.then(x=>x.ok?x:old,()=>old),new Promise(y=>setTimeout(()=>y(old),3000))])})());
});
