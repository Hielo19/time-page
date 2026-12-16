/* 资源清单和版本由 Vite 注入，每个部署路径独立管理缓存。 */
const SCOPE = new URL('./', self.location.href);
const PREFIX = 'time-page:' + SCOPE.pathname + ':';
const CACHE = PREFIX + '__BUILD_HASH__';
const FILES = /* __PRECACHE_FILES__ */ [];
const INDEX = new URL('index.html', SCOPE);
const ASSETS = new Set(FILES.map(path => new URL(path, SCOPE).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (!ASSETS.has(INDEX.href)) throw new Error('预缓存清单缺少首页');
    const cache = await caches.open(CACHE);
    // 全部成功后才启用，避免离线首页引用未下载的脚本。
    await cache.addAll([...ASSETS].map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  const home = request.mode === 'navigate' && (url.pathname === SCOPE.pathname || url.pathname === INDEX.pathname);
  const key = home ? INDEX.href : url.href;
  if (!ASSETS.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(key)) ?? fetch(request);
  })());
});
