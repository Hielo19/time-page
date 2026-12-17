import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { transformWithEsbuild } from 'vite';
import * as cities from '../src/data/cities.ts';
import * as clock from '../src/clock.ts';

const localModule = {};
const localCode = await transformWithEsbuild(
  readFileSync(new URL('../src/local.ts', import.meta.url), 'utf8'), 'local.ts', { format: 'cjs' },
);
vm.runInNewContext(localCode.code, {
  module: localModule, require: name => ({ './clock': clock, './data/cities': cities })[name],
});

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

function page({ tz = 'America/Los_Angeles', query = '', load, reduced = false,
  languages = ['zh-CN'], geolocation, permissions, regionForCoordinates } = {}) {
  let now = Date.parse('2026-12-16T11:59:59Z');
  let tick;
  const nodes = {};
  const timers = new Map();
  const get = id => nodes[id] ??= element();
  const document = {
    ...element(),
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
  const flights = [];
  let pick;
  class WorldGlobe {
    constructor(_, onPick) { pick = onPick; }
    async open({ from, target }, signal) {
      await load;
      if (signal.aborted) return;
      calls.push('opened');
      if (target) this.flyTo(target, from);
    }
    flyTo(target, from) { flights.push({ from, target }); }
    close() { calls.push('closed'); }
    zoomIn() { calls.push('zoom'); }
    refreshTime() {}
  }
  const modules = {
    './data/cities': cities, './clock': { ...clock, startClock: render => { tick = render; render(); }, snapshot: tz => clock.snapshot(tz, new Date(now)) },
    './local': localModule.exports,
    './style.css': {}, './globe': { WorldGlobe, regionForCoordinates, createMiniGlobe: () => ({ pause() {}, resume() {} }) },
  };
  vm.runInNewContext(code, {
    Date: class extends Date { constructor(value = now) { super(value); } static now() { return now; } },
    navigator: { languages, geolocation, permissions },
    document, window, URL, URLSearchParams, AbortController, __APP_VERSION__: 'test',
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: tz }) }), Locale: Intl.Locale },
    requestAnimationFrame() {}, require: name => modules[name], console,
  });
  return {
    get, calls, window, flights, pick: city => pick(city),
    setZone(zone) { tz = zone; },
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

test('没有城市数据也能从分享链接飞回 UTC', async () => {
  const app = page({ tz: 'UTC', query: '?city=jp' });
  app.click('back-local');
  await flush();
  assert.equal(app.flights[0]?.target.tz, 'UTC');
  assert.match(app.window.location.href, /city=jp/);
  app.advance(1900);
  app.advance(790);
  assert.deepEqual(app.calls, ['opened', 'zoom', 'closed']);
  assert.match(app.get('hero-label').textContent, /中国/);
  assert.match(app.get('hero-meta').textContent, /^UTC/);
});

test('固定偏移时区首次选城、回到本地、再次选城共享同一个本地端点', async () => {
  const app = page({ tz: 'Etc/GMT-8' });
  async function search(name) {
    app.key('/');
    const input = app.get('search-input');
    input.value = name;
    input.emit('input');
    input.emit('keydown', { key: 'Enter' });
    await flush();
  }
  const finish = () => { for (const ms of [1900, 790, 460]) app.advance(ms); };
  await search('东京');
  const home = app.flights[0]?.from;
  assert.equal(home?.tz, 'Etc/GMT-8');
  assert.equal(home.lng, cities.cityByIso('CN').lng);
  assert.equal(home.lat, cities.cityByIso('CN').lat);
  assert.equal(app.flights[0].target.capital, '东京');
  finish();
  app.click('back-local');
  await flush();
  assert.equal(app.flights[1].from.capital, '东京');
  assert.deepEqual(app.flights[1].target, home);
  finish();
  assert.equal(app.window.location.href, 'https://example.org/');
  assert.equal(app.get('hero-label').textContent, '本地时间 · 中国');
  assert.match(app.get('hero-meta').textContent, /Etc\/GMT-8 · UTC\+8/);
  await search('纽约');
  assert.deepEqual(app.flights[2].from, home);
  assert.equal(app.flights[2].target.capital, '纽约');
  finish();
  assert.match(app.window.location.href, /city=us-new-york/);
});

test('没有代表城市时在地球上点选地区也要先飞行', async () => {
  const app = page({ tz: 'Etc/GMT-8' });
  app.click('globe-trigger');
  await flush();
  app.pick(cities.cityByIso('JP'));
  assert.equal(app.flights[0]?.from?.tz, 'Etc/GMT-8');
  assert.equal(app.window.location.href, 'https://example.org/');
  app.advance(1700);
  assert.match(app.window.location.href, /city=jp/);
});

test('本地链接、重复选城和地球点选均不会产生一次多余的返程', async () => {
  for (const [tz, key, name] of [
    ['Asia/Shanghai', 'cn', '北京'],
    ['Etc/GMT-8', 'cn', '北京'],
    ['Asia/Tokyo', 'jp', '东京'],
  ]) {
    const app = page({ tz, query: `?city=${key}&lang=zh#clock` });
    assert.equal(app.get('back-local').hidden, true);
    assert.equal(app.window.location.href, 'https://example.org/?lang=zh#clock');
    app.key('/');
    const input = app.get('search-input');
    input.value = name;
    input.emit('input');
    input.emit('keydown', { key: 'Enter' });
    app.click('back-local');
    await flush();
    assert.deepEqual(app.calls, []);
    app.click('globe-trigger');
    await flush();
    app.pick(cities.cityByIso(key));
    assert.deepEqual(app.calls, ['opened', 'closed']);
    assert.equal(app.get('back-local').hidden, true);
    assert.equal(app.window.location.href, 'https://example.org/?lang=zh#clock');
  }
});

test('从外地选回中国后直接恢复本地，再选同一时差的新加坡仍能返回', async () => {
  const app = page({ tz: 'Etc/GMT-8', query: '?city=jp' });
  app.click('globe-trigger');
  await flush();
  app.pick(cities.cityByIso('CN'));
  assert.equal(app.flights[0].target.tz, 'Etc/GMT-8');
  app.advance(1700);
  assert.equal(app.get('back-local').hidden, true);
  assert.equal(app.window.location.href, 'https://example.org/');
  app.click('globe-trigger');
  await flush();
  app.pick(cities.cityByIso('SG'));
  app.advance(1700);
  assert.equal(app.get('back-local').hidden, false);
  assert.match(app.window.location.href, /city=sg/);
});

test('同国可单独选择的城市仍然保留切换，系统地区变为当前城市后隐藏返程', () => {
  const app = page({ tz: 'America/Los_Angeles', query: '?city=us-new-york' });
  assert.equal(app.get('back-local').hidden, false);
  app.setZone('America/New_York');
  app.window.emit('focus');
  assert.equal(app.get('back-local').hidden, true);
  assert.equal(app.window.location.href, 'https://example.org/');
});

test('本地时间按系统时区自动确认，标签显示「本地时间 · 国家」', () => {
  for (const [tz, lang, expected] of [
    ['Asia/Tokyo', 'zh-CN', '本地时间 · 日本'],
    ['America/Los_Angeles', 'zh-CN', '本地时间 · 美国'],
    ['Asia/Urumqi', 'en-US', '本地时间 · 中国'],
    ['Etc/GMT-8', 'zh-CN', '本地时间 · 中国'],
    ['Etc/GMT-8', 'zh-Hant-TW', '本地时间 · 中国台湾'],
    ['Etc/GMT-8', 'en-SG', '本地时间 · 新加坡'],
    ['Etc/GMT-8', 'en-AU', '本地时间 · 澳大利亚'],
  ]) {
    const app = page({ tz, languages: [lang] });
    assert.equal(app.get('hero-label').textContent, expected);
    assert.ok(app.get('hero-meta').textContent.includes(tz));
    assert.match(app.get('hero-meta').textContent, /UTC[+-]\d{1,2} · 日出/);
    assert.equal(app.get('back-local').hidden, true);
  }
  const unknown = page({ tz: 'Etc/GMT-8', languages: ['en-US'] });
  assert.match(unknown.get('hero-meta').textContent, /UTC\+8 · 日出/);
  assert.doesNotMatch(unknown.get('hero-meta').textContent, /代表城市|推断/);
});

test('启动和聚焦不再自动定位，本地时间只由系统时区决定', async () => {
  let attempts = 0;
  const app = page({
    tz: 'Etc/GMT-8',
    geolocation: { getCurrentPosition() { attempts += 1; } },
    permissions: { query: async () => ({ state: 'granted' }) },
  });
  await flush();
  app.window.emit('focus');
  await flush();
  assert.equal(attempts, 0);
  assert.equal(app.get('hero-label').textContent, '本地时间 · 中国');
});

test('连续切换城市后，回到本地按点击时的系统地区飞行', async () => {
  const app = page({ tz: 'Asia/Shanghai', query: '?city=jp&lang=zh' });
  app.key('/');
  const input = app.get('search-input');
  input.value = '纽约';
  input.emit('input');
  input.emit('keydown', { key: 'Enter' });
  await flush();
  for (const ms of [1900, 790, 460]) app.advance(ms);
  assert.match(app.get('hero-label').textContent, /纽约/);
  app.setZone('Australia/Perth');
  app.click('back-local');
  await flush();
  assert.equal(app.flights.at(-1).from.capital, '纽约');
  assert.equal(app.flights.at(-1).target.capital, '珀斯');
  for (const ms of [1900, 790, 460]) app.advance(ms);
  assert.equal(app.get('hero-label').textContent, '本地时间 · 澳大利亚');
  assert.match(app.get('hero-meta').textContent, /^Australia\/Perth · UTC\+8/);
  assert.equal(app.window.location.href, 'https://example.org/?lang=zh');
  assert.equal(app.get('back-local').hidden, true);
});

test('重新聚焦和跨分钟时同步系统时区，不改变正在浏览的城市', () => {
  const app = page();
  app.setZone('Asia/Tokyo');
  app.window.emit('focus');
  assert.match(app.get('hero-label').textContent, /日本/);
  app.setZone('Europe/Paris');
  app.tick(60000);
  assert.match(app.get('hero-label').textContent, /法国/);
  const away = page({ query: '?city=jp', reduced: true });
  away.setZone('Europe/Paris');
  away.window.emit('focus');
  assert.match(away.get('hero-label').textContent, /东京/);
  away.click('back-local');
  assert.match(away.get('hero-label').textContent, /法国/);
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

test('淡出期间可以立即点击回到本地，旧弹窗不会拦截点击或关闭新动画', async () => {
  const app = page({ tz: 'Etc/GMT-8' });
  app.click('globe-trigger');
  await flush();
  app.pick(cities.cityByIso('JP'));
  app.advance(1700);
  assert.equal(app.get('globe-modal').inert, true);
  assert.equal(app.get('back-local').hidden, false);
  app.click('back-local');
  await flush();
  app.advance(460);
  assert.equal(app.get('globe-modal').hidden, false);
  assert.equal(app.get('globe-modal').inert, false);
  assert.equal(app.flights.at(-1).target.country, '中国');
  app.advance(1900);
  app.advance(790);
  assert.equal(app.get('hero-label').textContent, '本地时间 · 中国');
});

test('正常完成飞行时只切换一次', async () => {
  const app = page({ query: '?city=jp' });
  app.click('back-local');
  await flush();
  for (const delay of [1900, 790, 460]) app.advance(delay);
  assert.deepEqual(app.calls, ['opened', 'zoom', 'closed']);
  assert.equal(app.get('globe-modal').hidden, true);
  assert.equal(app.window.location.href, 'https://example.org/');
});
