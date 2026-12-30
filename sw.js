const CACHE_NAME = "ugd-absensi-jaga-v11";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./bidan.html",
  "./superadmin.html",
  "./karo.html",
  "./perawat.html",
  "./bidkor.html",
  "./rekapan.html",
  "./admin-lisensi.html",
  "https://cdn.tailwindcss.com",
  "https://unpkg.com/html5-qrcode",
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.allSettled(
        PRECACHE_URLS.map(function (url) {
          return cache.add(url);
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  const reqUrl = event.request.url || "";

  if (
    reqUrl.indexOf("firestore.googleapis.com") !== -1 ||
    reqUrl.indexOf("identitytoolkit.googleapis.com") !== -1 ||
    reqUrl.indexOf("securetoken.googleapis.com") !== -1 ||
    reqUrl.indexOf("google.com/macros") !== -1
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request).then(function (networkResponse) {
      if (networkResponse && (networkResponse.status === 200 || networkResponse.type === "opaque")) {
        const cloned = networkResponse.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, cloned);
        });
      }
      return networkResponse;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || new Response("Offline", { status: 503, statusText: "Service Unavailable" });
      });
    })
  );
});
