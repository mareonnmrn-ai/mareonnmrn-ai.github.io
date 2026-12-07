/* Game Hub - service worker
   Aturan: jangan pernah menyimpan halaman error (404/500) ke cache,
   dan kalau halaman utama gagal dibuka, pakai salinan terakhir yang tersimpan. */
var VER = "gh-v6";
var SHELL = ["./", "./index.html", "./manifest.webmanifest"];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(VER).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return fetch(u, { cache: "reload" }).then(function (r) {
          if (r && r.ok) return c.put(u, r);
        }).catch(function () {});
      }));
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k !== VER; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function shell() {
  return caches.match("./index.html").then(function (r) { return r || caches.match("./"); });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* domain lain (berita, API, XL) tidak disentuh */
  if (req.headers.get("range") || /\.(mp3|m4a|ogg|mp4|webm)$/i.test(url.pathname)) return; /* musik/video: biar browser yang urus */

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var cp = res.clone();
          caches.open(VER).then(function (c) { c.put("./index.html", cp); });
          return res;
        }
        /* 404 / 5xx: pakai salinan tersimpan kalau ada */
        return shell().then(function (s) { return s || res; });
      }).catch(function () {
        return shell().then(function (s) {
          return s || new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='font:16px system-ui;background:#0b1020;color:#fff;text-align:center;padding:40px'><h2>Memerlukan Akses Internet</h2><p>Sambungkan internet lalu buka lagi aplikasinya.</p>", { status: 503, headers: { "Content-Type": "text/html;charset=utf-8" } });
        });
      })
    );
    return;
  }

  /* file statis sendiri (ikon, manifest): tampilkan cepat dari cache, perbarui di belakang layar */
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var cp = res.clone();
          caches.open(VER).then(function (c) { c.put(req, cp); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});

/* ketuk notifikasi alarm: buka / tampilkan aplikasi */
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
      if (l.length && l[0].focus) return l[0].focus();
      return self.clients.openWindow("./#jam");
    })
  );
});
