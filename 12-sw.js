const CACHE='khalwa-v1';
const CORE=['./','index.html','manifest.json','bible.json','Amiri-Regular.ttf','Amiri-Bold.ttf','icon-192.png','icon-512.png','content-index.json'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(CORE);
    try{
      const r=await fetch('content-index.json');
      const idx=await r.json();
      await c.addAll(idx.books.map(b=>'content-'+b+'.json'));
    }catch(err){}
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  // network-first for the app shell and the content index, so updates land
  const netFirst=/index\.html$|content-index\.json$|\/$/.test(url.pathname);
  if(netFirst){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
  }else{
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;})));
  }
});
