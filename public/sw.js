// Önce ağdan alır (güncellemeler gelsin), ağ yoksa saklanan kopyayı verir.
const KUTU="mimo-1";
const DOSYALAR=["./", "index.html", "manifest.webmanifest", "simge-192.png", "paketler/tr-A1.json", "paketler/tr-A2.json", "paketler/tr-B1.json", "paketler/tr-B2.json", "paketler/tr-C1.json", "paketler/fr-A1.json", "paketler/fr-A2.json", "paketler/fr-B1.json", "paketler/fr-B2.json", "paketler/fr-C1.json", "paketler/en-A1.json", "paketler/en-A2.json", "paketler/en-B1.json", "paketler/en-B2.json", "paketler/en-C1.json"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(KUTU).then(c=>c.addAll(DOSYALAR)))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(KUTU).then(c=>c.put(e.request,k))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
