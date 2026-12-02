/* 时间页 Service Worker：预缓存全部构建产物，离线可用。 */
const CACHE = 'time-page-v3';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(precache());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

async function precache() {
  const cache = await caches.open(CACHE);
  let urls = ['/', '/index.html'];
  try {
    const response = await fetch('/sw-manifest.json', { cache: 'no-store' });
    if (response.ok) {
      const list = await response.json();
      if (Array.isArray(list)) urls = urls.concat(list);
    }
  } catch {
    /* manifest 不存在时只缓存首页 */
  }

  const unique = [...new Set(urls)];
  await Promise.all(
    unique.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (response.ok) await cache.put(url, response);
      } catch {
        /* 单个资源失败不影响整体安装 */
      }
    }),
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigationHandler(request));
    return;
  }

  event.respondWith(assetHandler(request));
});

async function navigationHandler(request) {
  const cache = await caches.open(CACHE);
  try {
    // no-store：绕开 HTTP 缓存，保证每次都能拿到最新 HTML
    const fresh = await fetch(request, { cache: 'no-store' });
    if (fresh.ok) cache.put('/index.html', fresh.clone());
    return fresh;
  } catch {
    return (await cache.match('/index.html')) || (await cache.match('/')) || Response.error();
  }
}

async function assetHandler(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const fresh = await fetch(request);
    if (fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch {
    return cached || Response.error();
  }
}
