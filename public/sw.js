/* 时序 CHRONO Service Worker：预缓存全部构建产物，离线可用。
 * 兼容部署在子路径（如 GitHub Pages 项目页 /time-page/）的情形：
 * 所有缓存 key 都基于 sw.js 所在目录解析。 */
const CACHE = 'time-page-v3';
const SCOPE = new URL('./', self.location.href);
const resolve = (path) => new URL(String(path).replace(/^\/+/, ''), SCOPE).href;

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
  const urls = [SCOPE.href, resolve('index.html')];
  try {
    const response = await fetch(resolve('sw-manifest.json'), { cache: 'no-store' });
    if (response.ok) {
      const list = await response.json();
      if (Array.isArray(list)) {
        for (const item of list) urls.push(resolve(item));
      }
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
  const indexUrl = resolve('index.html');
  try {
    // no-store：绕开 HTTP 缓存，保证每次都能拿到最新 HTML
    const fresh = await fetch(request, { cache: 'no-store' });
    if (fresh.ok) cache.put(indexUrl, fresh.clone());
    return fresh;
  } catch {
    return (await cache.match(indexUrl)) || (await cache.match(SCOPE.href)) || Response.error();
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
