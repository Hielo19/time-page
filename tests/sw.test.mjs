import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const scope = 'https://example.org/time-page/';
const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')
  .replace('__BUILD_HASH__', 'new')
  .replace('/* __PRECACHE_FILES__ */ []', '["index.html", "assets/app.js"]');

function worker(fail = false) {
  const events = {};
  const deleted = [];
  const files = new Set();
  let ready = false;
  const cache = {
    async addAll(requests) {
      if (fail) throw Error('network failure');
      for (const request of requests) files.add(request.url);
    },
    async match(key) { return files.has(key) ? key : undefined; },
  };
  vm.runInNewContext(source, {
    URL, Request,
    self: {
      location: new URL('sw.js', scope), clients: { claim() {} },
      skipWaiting() { ready = true; },
      addEventListener(type, cb) { events[type] = cb; },
    },
    caches: {
      async open() { return cache; },
      async keys() { return ['other-app', 'time-page:/other/:old', 'time-page:/time-page/:old', 'time-page:/time-page/:new']; },
      async delete(key) { deleted.push(key); },
    },
  });
  function dispatch(type, request) {
    let result;
    const capture = value => { result = value; };
    events[type]({ request, waitUntil: capture, respondWith: capture });
    return result;
  }
  return { dispatch, deleted, ready: () => ready };
}

test('新版本仅清理当前路径自己的旧缓存，离线支持城市链接', async () => {
  const sw = worker();
  await sw.dispatch('install');
  assert.ok(sw.ready());
  await sw.dispatch('activate');
  assert.deepEqual(sw.deleted, ['time-page:/time-page/:old']);
  const get = (path, mode = 'navigate') => sw.dispatch('fetch', {
    url: new URL(path, scope).href, method: 'GET', mode,
  });
  assert.equal(await get('?city=jp'), scope + 'index.html');
  assert.equal(await get('assets/app.js', 'cors'), scope + 'assets/app.js');
  assert.equal(get('/other/'), undefined);
  assert.equal(get('unrelated.json', 'cors'), undefined);
});

test('预缓存下载失败不激活残缺版本', async () => {
  const sw = worker(true);
  await assert.rejects(sw.dispatch('install'), /network failure/);
  assert.equal(sw.ready(), false);
  assert.deepEqual(sw.deleted, []);
});
