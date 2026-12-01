// OficioCita: Cache-First para estáticos, Network-First con respaldo para páginas y datos del directorio, Web Push.
const STATIC = "oficiocita-static-v1";
const DATA = "oficiocita-data-v1";
const PRECACHE = ["/", "/explore", "/manifest.json", "/images/icon-192.png", "/images/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== DATA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// La página envía los recursos que cargó antes de que el SW la controlara (bundle JS, fuentes, CSS)
self.addEventListener("message", (event) => {
  if (event.data?.type !== "precache") return;
  const urls = event.data.urls.filter((url) => new URL(url).origin === self.location.origin);
  event.waitUntil(caches.open(STATIC).then((cache) => Promise.all(urls.map((url) => cache.add(url).catch(() => undefined)))));
});

const isDirectory = (url) => /^\/(catalog|api\/v1\/prestadores)(\/|$)/.test(url.pathname);

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = (await cache.match(request, { ignoreVary: true })) ?? (fallbackUrl && (await caches.match(fallbackUrl)));
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(STATIC)).put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    // Datos públicos del directorio en la API: Network-First con respaldo en caché
    if (isDirectory(url)) event.respondWith(networkFirst(request, DATA));
    return;
  }
  // HTML siempre fresco tras cada despliegue; sin red, la página guardada o la portada
  if (request.mode === "navigate") event.respondWith(networkFirst(request, STATIC, "/"));
  else event.respondWith(cacheFirst(request));
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data?.text() };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "OficioCita", {
      body: data.body || "",
      icon: "/images/icon-192.png",
      badge: "/images/icon-192.png",
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // El backend envía "/citas"; en la PWA esa sección es /mis-citas
  const path = event.notification.data?.url === "/citas" ? "/mis-citas" : event.notification.data?.url || "/";
  const target = new URL(path, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url.startsWith(self.location.origin));
      if (open) return open.navigate(target).then((w) => (w ?? open).focus());
      return self.clients.openWindow(target);
    }),
  );
});
