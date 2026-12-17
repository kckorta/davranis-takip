// Uygulama kabuğu önbelleği: site telefonda anında açılır. Veri (API) hiçbir zaman önbelleğe alınmaz.
const V = "dt-v1";
const KABUK = ["./", "index.html", "config.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;                       // API çağrıları (POST) olduğu gibi gider
  if (u.origin !== location.origin && !u.host.includes("fonts.g")) return;
  // Önce önbellek, arkada güncelle (stale-while-revalidate)
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(r);
    const net = fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
