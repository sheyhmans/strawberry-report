// The cache contains only the app shell, never reports or API requests.
const prefix = 'lab-strawberry-pos-';
const cacheName = prefix + '2026-12-27-ab2';
const shell = ['index.html','manifest.webmanifest','berry-192.png','berry-512.png','catalog.html','shift.html','history.html','products.webp','regular.woff','bold.woff'];
const path = name => new URL(name, self.registration.scope).href;

self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell.map(name =>
        new Request(path(name), {cache:'reload'})))));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys
        .filter(key => key.startsWith(prefix) && key !== cacheName)
        .map(key => caches.delete(key)))));
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    const target = url.origin + url.pathname;
    const file = target === self.registration.scope ? 'index.html' : shell.find(name => path(name) === target);
    if (!file) return;
    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        if (request.mode === 'navigate') {
            try {
                const response = await fetch(request);
                if (response.ok) return response;
            } catch {}
        }
        return await cache.match(path(file)) || fetch(request);
    })());
});
