/* Emberlance offline helper: keeps a copy of the game so solo play works without internet. */
const C='emberlance-v1';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(r,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;let u;try{u=new URL(r.url)}catch(x){return}
 const same=u.origin===location.origin,lib=/(^|\.)gstatic\.com$|^cdnjs\.cloudflare\.com$|^fonts\.googleapis\.com$/.test(u.hostname);
 if(!same&&!lib)return;
 if(same&&(r.mode==='navigate'||/\/$|\.html$|config\.js$/.test(u.pathname))){
  /* the game page: always try the internet first so updates show up, fall back to the saved copy */
  e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html')).then(m=>m||caches.match('./'))));return}
 /* libraries, fonts and icons: saved copy first */
 if(same||/firebasejs|ajax\/libs\/firebase|fonts/.test(u.href))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))))});
