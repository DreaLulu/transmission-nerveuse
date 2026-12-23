/**
 * Service Worker — Transmission Nerveuse
 * Cache-first pour assets statiques, network-first pour HTML
 * Version : incrémenter pour forcer la mise à jour
 */
const CACHE_NAME = 'transmission-nerveuse-v9';
const STATIC_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/css/styles.css',
    './assets/js/main.js',
    './assets/images/favicon.svg',
    './assets/images/icon-192.svg',
    './assets/images/icon-512.svg'
];

// --- Installation : mise en cache des assets statiques ---
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// --- Activation : nettoyage anciens caches ---
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// --- Stratégie de fetch ---
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Ne gérer que les requêtes same-origin
    if (url.origin !== location.origin) return;

    // HTML : Network-first (pour voir les mises à jour)
    if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
        event.respondWith(networkFirst(request));
        return;
    }

    // Assets statiques (CSS, JS, images, manifest) : Cache-first
    // Détection d'assets indépendante du sous-dossier (ex: /subfolder/assets/...)
    const isAsset = request.destination === 'style' ||
        request.destination === 'script' ||
        request.destination === 'image' ||
        request.destination === 'manifest' ||
        /\/assets\//.test(url.pathname);

    if (isAsset) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // Par défaut : network-first
    event.respondWith(networkFirst(request));
});

// --- Cache-first : sert depuis le cache, met à jour en arrière-plan ---
async function cacheFirst(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    if (cached) {
        // Mise à jour silencieuse en arrière-plan (stale-while-revalidate)
        fetch(request).then((response) => {
            if (response.ok) cache.put(request, response.clone());
        }).catch(() => {}); // Ignorer erreurs réseau
        return cached;
    }

    try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
    } catch (error) {
        // Hors-ligne et pas en cache : page de fallback
        return new Response('Hors-ligne — Contenu non disponible', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
    }
}

// --- Network-first : tente le réseau, fallback cache ---
async function networkFirst(request) {
    const cache = await caches.open(CACHE_NAME);

    try {
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
    } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;

        // Fallback HTML pour navigation
        if (request.mode === 'navigate') {
            const fallback = await cache.match('./index.html');
            if (fallback) return fallback;
        }

        return new Response('Hors-ligne — Contenu non disponible', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
    }
}

// --- Message pour mise à jour manuelle ---
self.addEventListener('message', (event) => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
});