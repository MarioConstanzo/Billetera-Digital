/**
 * SERVICE WORKER - BILLETERA DIGITAL PETROVAL
 * Versión de Caché: v1.0.2
 */

const CACHE_NAME = "billetera-petroval-v1.0.2";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./Petroval_logo.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  // Las llamadas al Web App de Google Apps Script nunca se bloquean por caché
  if (event.request.url.includes("script.google.com")) {
    event.respondWith(
      fetch(event.request).catch(() => {
        return new Response(JSON.stringify({
          exito: false,
          offline: true,
          mensaje: "Sin señal de red. Transacción retenida en cola local del dispositivo."
        }), {
          headers: { "Content-Type": "application/json" }
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request);
    })
  );
});
