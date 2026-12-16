import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { transformWithEsbuild } from 'vite';
import * as cities from '../src/data/cities.ts';
import * as clock from '../src/clock.ts';

// 运行原入口，替换浏览器、计时器和 WebGL 边界，使用按钮和键盘事件操作页面。
const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const { code } = await transformWithEsbuild(source, 'main.ts', {
  format: 'cjs', supported: { 'dynamic-import': false },
  define: { 'import.meta.env.PROD': 'false', 'import.meta.env.BASE_URL': '"/"' },
});

function element() {
  const listeners = {};
  return {
    dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} },
    addEventListener(type, fn) { listeners[type] = fn; },
    emit(type, event = {}) { listeners[type]({ stopPropagation() {}, preventDefault() {}, ...event }); },
    appendChild() {}, append() {}, replaceChildren() {}, blur() {}, setAttribute() {},
    querySelector: element, querySelectorAll: () => [],
  };
}

function page({ tz = 'America/Los_Angeles', query = '', load, reduced = false } = {}) {
  let now = Date.parse('2026-12-16T11:59:59Z');
  let tick;
  const nodes = {};
  const timers = new Map();
  const get = id => nodes[id] ??= element();
  const document = {
    body: element(), documentElement: element(), getElementById: get,
    createElement: element, createDocumentFragment: element,
    querySelectorAll: () => [], querySelector: element,
  };
  let counter = 0;
  const window = {
    ...element(), location: { search: query, href: 'https://example.org/' + query },
    history: { replaceState(_, __, url) { window.location.href = url.href; } },
    matchMedia: q => ({ matches: reduced && q.includes('reduce'), addEventListener() {} }),
    get localStorage() { throw new Error('storage disabled'); },
    setInterval() {}, clearTimeout(id) { timers.delete(id); },
    setTimeout(fn, ms) { timers.set(++counter, { fn, ms }); return counter; },
  };
  const calls = [];
  class WorldGlobe {
    async open(_, signal) { await load; if (!signal.aborted) calls.push('opened'); }
    close() { calls.push('closed'); }
    zoomIn() { calls.push('zoom'); }
    refreshTime() {}
  }
  const modules = {
    './data/cities': cities, './clock': { ...clock, startClock: render => { tick = render; render(); }, snapshot: tz => clock.snapshot(tz, new Date(now)) },
    './style.css': {}, './globe': { WorldGlobe, createMiniGlobe: () => ({ pause() {}, resume() {} }) },
  };
  vm.runInNewContext(code, {
    Date: class extends Date { static now() { return now; } },
    document, window, URL, URLSearchParams, AbortController, __APP_VERSION__: 'test',
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: tz }) }) },
    requestAnimationFrame() {}, require: name => modules[name], console,
  });
  return {
    get, calls, window,
    tick(ms) { now += ms; tick(); },
    key: key => window.emit('keydown', { key }),
    click: id => get(id).emit('click'),
    advance(ms) {
      for (const [id, timer] of timers) {
        if (timer.ms !== ms) continue;
        timers.delete(id);
        timer.fn();
      }
    },
  };
}

const flush = () => new Promise(resolve => setImmediate(resolve));

test('拒绝存储仍能启动、切换主题和回到系统时区', () => {
  const app = page({ query: '?city=us-honolulu', reduced: true });
  assert.match(app.get('hero-label').textContent, /火奴鲁鲁/);
  assert.equal(app.get('back-local').hidden, false);
  assert.match(app.window.location.href, /city=us-honolulu/);
  app.click('theme-toggle');
  assert.equal(app.get('theme-toggle').dataset.state, 'night');
  app.click('back-local');
  assert.equal(app.window.location.href, 'https://example.org/');
  assert.match(app.get('hero-meta').textContent, /^America\/Los_Angeles/);
  assert.equal(app.get('back-local').hidden, true);
});

test('没有城市数据也可以从分享链接回到 UTC', () => {
  const app = page({ tz: 'UTC', query: '?city=jp' });
  app.click('back-local');
  assert.equal(app.get('hero-label').textContent, '本地时间');
  assert.match(app.get('hero-meta').textContent, /^UTC/);
});

test('搜索结果跨分钟自动刷新，按回车切换到所选城市', () => {
  const app = page({ reduced: true });
  app.key('/');
  const input = app.get('search-input');
  input.value = '东京';
  input.emit('input');
  const time = {};
  app.get('search-results').querySelectorAll = selector => selector === '.search__result-time' ? [time] : [];
  app.tick(1000);
  assert.equal(time.textContent, '21:00');
  input.emit('keydown', { key: 'Enter' });
  assert.match(app.window.location.href, /city=jp/);
  assert.match(app.get('hero-label').textContent, /东京/);
});

for (const phase of ['加载', '飞行', '放大']) {
  test(phase + '中退出再重开，旧操作不会改变城市或关闭新地球', async () => {
    let release;
    const load = new Promise(resolve => { release = resolve; });
    const app = page({ query: '?city=jp', load });
    app.click('back-local');
    await flush();
    if (phase !== '加载') { release(); await flush(); }
    if (phase === '放大') app.advance(1900);
    app.key('Escape');
    app.click('globe-trigger');
    release();
    await flush();
    const before = [...app.calls];
    for (const delay of [460, 1900, 790]) app.advance(delay);
    assert.deepEqual(app.calls, before);
    assert.equal(app.calls.at(-1), 'opened');
    assert.equal(app.get('globe-modal').hidden, false);
    assert.match(app.window.location.href, /city=jp/);
  });
}

test('正常完成飞行时只切换一次', async () => {
  const app = page({ query: '?city=jp' });
  app.click('back-local');
  await flush();
  for (const delay of [1900, 790, 460]) app.advance(delay);
  assert.deepEqual(app.calls, ['opened', 'zoom', 'closed']);
  assert.equal(app.get('globe-modal').hidden, true);
  assert.equal(app.window.location.href, 'https://example.org/');
});
