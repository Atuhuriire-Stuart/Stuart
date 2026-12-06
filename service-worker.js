const CACHE_NAME = 'stuwave-shell-v7';
const APP_SHELL = [
    '/',
    '/index.html',
    '/style.css',
    '/main.js',
    '/manifest.webmanifest',
    '/favicon.ico',
    '/assets/brand/stuwave-wordmark-blue-on-white.png',
    '/STUART.jpg',
    '/assets/icons/stuwave-icon-192.png',
    '/assets/icons/stuwave-icon-512.png',
    '/assets/icons/apple-touch-icon.png',
    '/assets/images/eco-cycle.png',
    '/assets/images/trailblazer.png',
    '/assets/images/constraworks.png',
    '/assets/images/stuwave-share.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(cacheNames => Promise.all(
                cacheNames
                    .filter(cacheName => cacheName.startsWith('stuwave-shell-') && cacheName !== CACHE_NAME)
                    .map(cacheName => caches.delete(cacheName))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const requestUrl = new URL(request.url);

    if (request.method !== 'GET' || requestUrl.origin !== self.location.origin) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                const offlinePage = await caches.match('/index.html');
                if (offlinePage) {
                    return offlinePage;
                }
                throw new Error('The offline portfolio page is not available in cache.');
            })
        );
        return;
    }

    event.respondWith(
        caches.match(request).then(cachedResponse => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then(response => {
                if (response.ok) {
                    const responseCopy = response.clone();
                    event.waitUntil(
                        caches.open(CACHE_NAME).then(cache => cache.put(request, responseCopy))
                    );
                }
                return response;
            });
        })
    );
});
