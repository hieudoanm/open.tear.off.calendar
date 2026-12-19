const CACHE_NAME = 'open-tear-off-calendar-v2';
const CORE_URLS = [
  './',
  './calendar/',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
];

const scopedUrl = (url) => new URL(url, self.registration.scope).href;

const cacheResponse = async (cache, url) => {
  const request = new Request(scopedUrl(url));
  if (await cache.match(request)) return;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response);
};

const htmlAssetUrls = (html) => {
  const urls = new Set();
  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
    if (match[1].includes('/_next/static/')) {
      urls.add(scopedUrl(match[1]));
    }
  }
  return [...urls];
};

const cssAssetUrls = (css, baseUrl) => {
  const urls = new Set();
  for (const match of css.matchAll(/url\((?:["']?)(.*?)(?:["']?)\)/g)) {
    const value = match[1];
    if (!value || value.startsWith('data:')) continue;
    urls.add(new URL(value, baseUrl).href);
  }
  return [...urls];
};

const primeCache = async () => {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(CORE_URLS.map((url) => cacheResponse(cache, url)));

  const pages = ['./', './calendar/'];
  const assetUrls = new Set();
  for (const page of pages) {
    const request = new Request(scopedUrl(page));
    const response = (await cache.match(request)) ?? (await fetch(request));
    if (!response.ok) continue;
    for (const url of htmlAssetUrls(await response.text())) assetUrls.add(url);
  }

  await Promise.allSettled(
    [...assetUrls].map(async (url) => {
      await cacheResponse(cache, url);
      if (!url.endsWith('.css')) return;
      const cssResponse = await cache.match(new Request(url));
      if (!cssResponse) return;
      const cssUrls = cssAssetUrls(await cssResponse.text(), url);
      await Promise.allSettled(
        cssUrls.map((cssUrl) => cacheResponse(cache, cssUrl))
      );
    })
  );
};

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(primeCache().catch(() => undefined));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached ||
                caches.match(scopedUrl('./calendar/')) ||
                caches.match(scopedUrl('./'))
            )
            .then((fallback) => fallback || Response.error())
        )
    );
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
