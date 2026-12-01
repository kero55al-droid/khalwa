const CACHE='khalwa-v78';
const CORE=['./','index.html','manifest.json','23-icon-192.png','8-icon-512.png','content-index.json','content-19b.json','content-19c.json','content-23b.json','content-24b.json','content-26b.json','topics.json','harmony.json','journeys.json','3-biblegz-1','11-biblegz-2','5-biblegz-3','16-biblegz-4part-00','18-biblegz-4q-00','21-biblegz-4q-01'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})));
    try{
      const r=await fetch('content-index.json','topics.json','harmony.json','journeys.json');
      const idx=await r.json();
      await c.addAll(idx.books.map(b=>new Request('content-'+b+'.json',{cache:'no-cache'})));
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
  if(e.request.method!=='GET')return;
  // Google Fonts (css + font files): cache-first, cached forever once fetched
  if(url.origin==='https://fonts.googleapis.com'||url.origin==='https://fonts.gstatic.com'){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;})));
    return;
  }
  if(url.origin!==location.origin)return;
  // network-first for the app shell and the content index, so updates land
  const netFirst=/index\.html$|content-index\.json$|(christ|characters\d*)\.json$|\/$/.test(url.pathname);
  if(netFirst){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
  }else{
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));return r;})));
  }
});
