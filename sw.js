/* Saha Denetimi — servis çalışanı (PWA). Uygulama dosyalarını önbelleğe alır; uygulama ilk açılıştan sonra çevrimdışı açılır.
   Yalnız kendi kökenindeki GET isteklerine bakar; başka adrese istek yapmaz. SURUM, Saha_Denetim.html içindeki SAHA_APP_SURUM ile aynı
   olmalıdır (npm test denetler): sürüm değişince tarayıcı bu dosyayı yeni sayar, yeni önbellek kurulur ve uygulama "Yenile" önerir.
   Kullanıcı verisi (paketler, notlar, fotoğraflar) burada değil, uygulamanın şifreli veritabanında durur; önbellek silinse de kalır. */
"use strict";
const SURUM = "1.3.1";
const ONBELLEK = "saha-denetimi-" + SURUM;
const ZORUNLU = ["Saha_Denetim.html"];
const EK = ["./", "manifest.webmanifest", "ikon-192.png", "ikon-512.png", "ikon-maske-512.png", "ikon-180.png"];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(ONBELLEK);
    await c.addAll(ZORUNLU.map(u => new Request(u, { cache: "reload" })));
    await Promise.all(EK.map(async u => { try{ const y = await fetch(new Request(u, { cache: "reload" })); if(y.ok && !y.redirected) await c.put(u, y); }catch(x){} }));
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for(const ad of await caches.keys()) if(ad.startsWith("saha-denetimi-") && ad !== ONBELLEK) await caches.delete(ad);
    await self.clients.claim();
  })());
});
self.addEventListener("message", e => { if(e.data === "atla") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if(r.method !== "GET" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(ONBELLEK);
    const y = await c.match(r, { ignoreSearch: true });
    if(y) return y;
    try{ return await fetch(r); }
    catch(x){ if(r.mode === "navigate"){ const u = await c.match("Saha_Denetim.html"); if(u) return u; } throw x; }
  })());
});
