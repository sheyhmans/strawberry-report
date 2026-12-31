// Strawberry Flow. The cache contains only public application files.
const version = 'strawberry-pos-flow-c37cbf01a35f';
const shell = ['index.html','manifest.webmanifest','flow-192.png','flow-512.png'];
const path = f => new URL(f,self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(version);
    const files = await Promise.all(shell.map(f=>fetch(path(f), {cache:'reload'})));
    if(files.some(r=>!r.ok)) throw Error('Missing application files');
    if(!(await files[0].clone().text()).includes('const key = \'strawberry.flow.v4\';')) throw Error('Waiting for Flow deployment');
    await Promise.all(files.map((r,i)=>cache.put(path(shell[i]),r)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    const keys = await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('strawberry-pos-')&&k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url), target=url.origin+url.pathname;
  const file=target===self.registration.scope?'index.html':shell.find(f=>target===path(f));
  if(!file)return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    if(req.mode==='navigate'){
      try {
        const response=await fetch(req,{cache:'no-cache'});
        if(response.ok && (await response.clone().text()).includes('const key = \'strawberry.flow.v4\';'))return response;
      }catch{}
    }
    return (await cache.match(path(file))) || fetch(req);
  })());
});
