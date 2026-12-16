import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isDaylight, offsetMinutes, snapshot, solarTimes } from '../src/clock.ts';
import { CITIES, cityForTimeZone, cityFromSearch, cityKey, cityUrl, mapCity, sameCity } from '../src/data/cities.ts';
import { pointInPolygon, unwrapRing } from '../src/geography.ts';

const winter = new Date('2026-12-16T12:00:00.999Z');
const summer = new Date('2026-06-21T12:00:00Z');
const { features } = JSON.parse(readFileSync(new URL('../public/data/countries.geojson', import.meta.url)));

test('多时区国家按系统时区匹配代表城市，未知地区不猜测首都', () => {
  for (const [tz, time] of Object.entries({
    'America/Los_Angeles': '04:00', 'Pacific/Honolulu': '02:00', 'Australia/Perth': '20:00',
    'Asia/Vladivostok': '22:00', 'Asia/Kathmandu': '17:45', 'Pacific/Chatham': '01:45',
  })) {
    assert.equal(snapshot(cityForTimeZone(tz).tz, winter).hhmm, time);
  }
  assert.equal(cityForTimeZone('America/New_York').capital, '纽约');
  assert.equal(cityForTimeZone('Asia/Calcutta').tz, 'Asia/Kolkata');
  assert.equal(cityForTimeZone('UTC'), undefined);
  assert.equal(offsetMinutes('America/New_York', winter), -300);
  assert.equal(offsetMinutes('America/New_York', summer), -240);
});

test('每个城市的标识唯一，链接往返保留城市和其他参数', () => {
  const href = 'https://example.org/time-page/?lang=zh#clock';
  const keys = new Set();
  for (const city of CITIES) {
    const url = cityUrl(href, city);
    assert.equal(cityFromSearch(url.search), city);
    assert.equal(cityUrl(url.href).href, href);
    keys.add(cityKey(city).toLowerCase());
    for (const at of [winter, summer]) {
      assert.match(snapshot(city.tz, at).day, /^\d{4}-\d{2}-\d{2}$/);
      const solar = solarTimes(city.lat, city.lng, city.tz, at);
      assert.ok(solar.polar || (solar.sunrise !== null && solar.sunset !== null), city.capital);
    }
  }
  assert.equal(keys.size, CITIES.length);
  assert.equal(sameCity(cityFromSearch('?city=US'), cityFromSearch('?city=us-new-york')), false);
  assert.equal(cityFromSearch('?city=unknown'), undefined);
});

test('纽约夏令时切换前后查询同一天，日出均按事件时间计算', () => {
  const ny = iso => solarTimes(40.7128, -74.006, 'America/New_York', new Date(iso));
  const morning = ny('2026-03-08T06:00Z');
  assert.deepEqual(morning, ny('2026-03-08T16:00Z'));
  assert.ok(Math.abs(morning.sunrise - 440) < 10);
  assert.ok(Math.abs(morning.sunset - 1135) < 10);
  assert.equal(isDaylight(morning, '06:45'), false);
  assert.equal(isDaylight(morning, '18:30'), true);
});

test('跨 UTC 日期、跨午夜和极昼极夜', () => {
  const solar = iso => solarTimes(-43.95, -176.56, 'Pacific/Chatham', new Date(iso));
  assert.deepEqual(solar('2026-12-15T17:00Z'), solar('2026-12-16T04:00Z'));
  const late = { sunrise: 180, sunset: 60 };
  assert.equal(isDaylight(late, '00:30'), true);
  assert.equal(isDaylight(late, '01:00'), false);
  assert.equal(isDaylight(late, '03:00'), true);
  const south = date => solarTimes(-77.83, 166.6, 'Antarctica/McMurdo', date);
  assert.equal(isDaylight(south(winter), '00:00'), true);
  assert.equal(isDaylight(south(summer), '12:00'), false);
});

test('地图所有区域均有可用地点，包括无编号区域', () => {
  for (const feature of features) {
    const city = mapCity(feature.id, feature.properties.name);
    assert.ok(city && CITIES.includes(city), feature.properties.name);
  }
});

test('跨经线、极冠、内环和北美西岸的拾取', () => {
  const regions = features.map(({ properties, geometry }) => ({
    name: properties.name,
    polygons: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
      .map(polygon => polygon.map(unwrapRing)),
  }));
  const hits = (lng, lat) => regions.filter(r => r.polygons.some(p => pointInPolygon(lng, lat, p))).map(r => r.name);
  for (const lng of [-179, -90, 0, 90, 179]) assert.deepEqual(hits(lng, -89), ['Antarctica']);
  assert.deepEqual(hits(-120, 40), ['United States of America']);
  assert.deepEqual(hits(27.5, -29.5), ['Lesotho']);
  const seam = [unwrapRing([[179, 5], [-179, 5], [-179, 7], [179, 7], [179, 5]])];
  assert.equal(pointInPolygon(-179.5, 6, seam), true);
  assert.equal(pointInPolygon(179.5, 6, seam), true);
  assert.equal(pointInPolygon(0, 6, seam), false);
});
