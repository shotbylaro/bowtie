// Bez internetu se appka otevře z uložené kopie. S internetem se bere vždycky čerstvá.
const KOPIE = "bowtie-v1";
addEventListener("install", e => e.waitUntil(caches.open(KOPIE).then(c => c.addAll(["./", "manifest.webmanifest", "ikona.png", "ikona-192.png", "ikona-512.png"])).then(() => skipWaiting())));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.headers.has("range") || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(KOPIE).then(c => c.put(e.request, k))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
