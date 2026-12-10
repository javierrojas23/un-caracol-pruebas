'use strict';

// Caché exclusiva de Un Caracol. Nunca elimina cachés de otros proyectos.
const CACHE_PREFIX = 'un-caracol-pwa-';
const CACHE_NAME = CACHE_PREFIX + 'v5';
const SCOPE_URL = new URL(self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './pwa-register.js',
  './sw.js',
  './tutorial-computador.png',
  './tutorial-movil.jpeg',
  './lapiz-acompanante.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './caracol-oton-al.png'
];


self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_ASSETS.map(path => new URL(path, SCOPE_URL).href));


    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== SCOPE_URL.origin || !url.pathname.startsWith(SCOPE_PATH)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    // Para la navegación se intenta obtener la versión más reciente;
    // si no hay red, se abre la copia guardada.
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const appIndex = new URL('./index.html', SCOPE_URL).href;
          await cache.put(appIndex, response.clone());
        }
        return response;
      } catch (error) {
        return cached ||
          await cache.match(new URL('./index.html', SCOPE_URL).href) ||
          new Response('Un Caracol está sin conexión y no se encontró una copia local.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
      }
    }

    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      return new Response('', { status: 504, statusText: 'Recurso no disponible sin conexión' });
    }
  })());
});
