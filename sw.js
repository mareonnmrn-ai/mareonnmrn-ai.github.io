var V="gamehub-v4";
var CORE=["./","index.html","manifest.json","icon/icon-192.png","icon/icon-512.png","icon/maskable-512.png"];
var CDN="https://cdnjs.cloudflare.com/ajax/libs/chess.js/0.10.3/chess.min.js";
self.addEventListener("install",function(e){
e.waitUntil(caches.open(V).then(function(c){
return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:"reload"})).catch(function(){})}))
.then(function(){return fetch(CDN,{mode:"no-cors"}).then(function(r){return c.put(CDN,r)}).catch(function(){})})
}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){
e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
var r=e.request;if(r.method!=="GET")return;
if(r.mode==="navigate"){
e.respondWith(caches.match("index.html").then(function(c){
var net=fetch(r).then(function(n){var cp=n.clone();caches.open(V).then(function(k){k.put("index.html",cp)});return n}).catch(function(){return null});
return c||net.then(function(n){return n||caches.match("./")})}));
return}
e.respondWith(caches.match(r).then(function(c){
return c||fetch(r).then(function(n){
if(n&&(n.ok||n.type==="opaque")){var cp=n.clone();caches.open(V).then(function(k){k.put(r,cp)})}
return n})}))});
