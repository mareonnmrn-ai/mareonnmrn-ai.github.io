var V="gamehub-v3";
var CORE=["./","index.html","manifest.json","icons/icon-192.png","icons/icon-512.png"];
var CDN="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js";
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){
return c.addAll(CORE).then(function(){return fetch(CDN,{mode:"no-cors"}).then(function(r){return c.put(CDN,r)}).catch(function(){})})}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;
e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request).then(function(n){var cp=n.clone();caches.open(V).then(function(c){c.put(e.request,cp)});return n}).catch(function(){return caches.match("index.html")})}))});
