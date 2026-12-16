import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { transformWithEsbuild } from 'vite';
import * as three from 'three';
import * as geography from '../src/geography.ts';
import * as cities from '../src/data/cities.ts';
import * as clock from '../src/clock.ts';

test('大小地球共用地图与边界，换肤复用贴图，同国城市有飞行弧线', async () => {
  const source = readFileSync(new URL('../src/globe.ts', import.meta.url), 'utf8');
  const { code } = await transformWithEsbuild(source, 'globe.ts', {
    format: 'cjs', define: { 'import.meta.env.BASE_URL': '"/"' },
  });
  const geo = JSON.parse(readFileSync(new URL('../public/data/countries.geojson', import.meta.url)));
  const frames = new Map();
  const scenes = new Set();
  let requests = 0;
  let canvasCount = 0;
  let id = 0;
  // 保留真实的 Three.js 几何、材质和相机，仅替换浏览器画布和 GPU 输出。
  class Renderer {
    domElement = { style: {}, addEventListener() {} };
    setSize() {}
    setClearColor() {}
    setPixelRatio() {}
    render(scene, camera) {
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      scenes.add(scene);
    }
  }
  const modules = {
    three: { ...three, WebGLRenderer: Renderer },
    './geography': geography, './data/cities': cities, './clock': clock,
  };
  const dataset = { theme: 'light' };
  const context = { beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fillRect() {}, fill() {} };
  const mod = {};
  vm.runInNewContext(code, {
    module: mod, require: name => modules[name], console, performance,
    window: { devicePixelRatio: 1, removeEventListener() {}, clearTimeout() {} },
    document: {
      documentElement: { dataset },
      createElement() { canvasCount++; return { getContext: () => context }; },
    },
    ResizeObserver: class { observe() {} },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(key) { frames.delete(key); },
    async fetch() { requests++; return { ok: true, json: async () => geo }; },
  });
  const stage = { clientWidth: 1024, clientHeight: 768, appendChild() {} };
  const el = { stage };
  for (const k of ['card', 'cardCountry', 'cardCapital', 'cardTime', 'cardMeta', 'cardNote', 'list', 'hint']) el[k] = {};
  const mini = mod.exports.createMiniGlobe(stage);
  const globe = new mod.exports.WorldGlobe(el, () => {}, () => {});
  await globe.open({
    from: cities.cityFromSearch('?city=us-new-york'),
    target: cities.cityFromSearch('?city=us-honolulu'),
  }, new AbortController().signal);
  const callbacks = [...frames.values()];
  frames.clear();
  for (const callback of callbacks) callback(performance.now() + 1800);
  assert.equal(scenes.size, 2);
  assert.equal(requests, 1);
  assert.equal(canvasCount, 1);
  const groups = [...scenes].map(scene => scene.children[0]);
  const borders = groups.map(group => group.children.filter(item => item.isLineSegments).at(-1).geometry);
  assert.equal(borders[0], borders[1]);
  assert.ok(borders[0].attributes.position.count > 10000);
  assert.ok(borders[0].attributes.position.count < 30000);
  assert.equal(el.cardCapital.textContent, '火奴鲁鲁');
  assert.ok(groups.some(group => group.children.some(item => item.type === 'Line')));
  assert.equal((await mod.exports.regionForCoordinates(39.9042, 116.4074)).iso2, 'CN');
  const local = { ...cities.cityByIso('CN'), source: 'locale', tz: 'Etc/GMT-8' };
  const tokyo = cities.cityByIso('JP');
  const drawFlight = async (from, target) => {
    globe.close();
    await globe.open({ from, target }, new AbortController().signal);
    const next = [...frames.values()];
    frames.clear();
    for (const fn of next) fn(performance.now() + 1800);
    const lines = groups.flatMap(group => group.children.filter(item => item.type === 'Line'));
    assert.equal(lines.length, 1);
    const geometry = lines[0].geometry;
    const points = geometry.attributes.position;
    assert.equal(geometry.drawRange.count, points.count);
    const point = i => new three.Vector3().fromBufferAttribute(points, i);
    assert.ok(point((points.count - 1) / 2).length() > point(0).length());
    return [point(0), point(points.count - 1)];
  };
  const outbound = await drawFlight(local, tokyo);
  assert.ok(outbound[0].distanceTo(outbound[1]) > 1);
  const inbound = await drawFlight(tokyo, local);
  assert.deepEqual(inbound, outbound.slice().reverse());
  assert.equal(el.cardCountry.textContent, '中国');
  assert.equal(el.cardCapital.textContent, '北京');
  assert.match(el.cardMeta.textContent, /UTC\+8/);
  assert.deepEqual(await drawFlight(local, tokyo), outbound);
  for (const theme of ['dark', 'light']) {
    dataset.theme = theme;
    globe.applyTheme();
    mini.applyTheme();
  }
  assert.equal(canvasCount, 2);
  globe.close();
  mini.pause();
  assert.equal(frames.size, 0);
});
