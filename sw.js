// İnternet varsa her zaman en yeni sürüm açılır (iki telefonda aynı kurallar olsun diye), yoksa kayıtlı kopya.
const CACHE='kader-masasi-1';
const FILES=['./','index.html','style.css','engine.js','bot.js','net.js','art.js','ui.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','fonts/yeseva-one-latin-400-normal.woff2','fonts/yeseva-one-latin-ext-400-normal.woff2','fonts/onest-latin-wght-normal.woff2','fonts/onest-latin-ext-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kader-masasi-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{const old=await c.match(e.request,{ignoreSearch:true});if(old&&/\.(woff2|png)$/.test(u.pathname))return old;
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!u.search)c.put(e.request,r.clone());return r});if(!old)return net;
  return Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>old)}))});
