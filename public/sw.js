const cacheName = "mmg-visitor-v1";
const shell = ["/offline.html", "/offline.js", "/brand/icon-192.png"];
self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(shell.map(path=>new Request(path,{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith("mmg-visitor-") && name !== cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (shell.includes(url.pathname) && !url.search) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(request) || fetch(request)));
    return;
  }
  if (request.mode !== "navigate" || !/^\/(hi|en)(\/|$)/.test(url.pathname) ||
      /^\/(hi|en)\/admin(\/|$)/.test(url.pathname)) return;
  event.respondWith(fetch(request).catch(async () => {
    const page = await (await caches.open(cacheName)).match("/offline.html");
    return page || Response.error();
  }));
});

self.addEventListener("push", event => {
  if (!event.data) return;
  const payload = event.data.json();
  const lang = payload.lang === "en" ? "en" : "hi";
  event.waitUntil(self.registration.showNotification(lang==="hi"?"कल के कार्यक्रम":"Tomorrow at the Ashram",{
    body: String(payload.body).slice(0,220), icon:"/brand/icon-192.png",
    tag:"mmg-events-"+payload.day, data:{lang}
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const lang = event.notification.data?.lang === "en" ? "en" : "hi";
  event.waitUntil(self.clients.openWindow("/"+lang+"/events"));
});
