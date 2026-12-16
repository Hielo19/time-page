import { offsetMinutes } from './clock';
import { CITIES, citiesByIso, cityByIso, cityForTimeZone, sameCity } from './data/cities';
import type { City } from './data/cities';
import { REGION_ZONES } from './data/zones';

export interface LocalRegion {
  source: 'zone' | 'locale' | 'representative' | 'position';
  iso2?: string;
  tz: string;
  country: string;
  capital: string;
  lat: number;
  lng: number;
  city?: City;
}

/** 只有一个选项的地区按地区匹配，不要求定位在代表城市附近。 */
export function isLocalCity(local: LocalRegion, city: City): boolean {
  if (local.iso2 !== city.iso2) return false;
  if (citiesByIso(city.iso2).length === 1) return true;
  return local.city ? sameCity(local.city, city) : local.tz === city.tz;
}

function regionName(iso: string): string {
  return cityByIso(iso)?.country ?? new Intl.DisplayNames(['zh-CN'], { type: 'region' }).of(iso) ?? iso;
}

function namedRegion(tz: string): LocalRegion | undefined {
  const city = cityForTimeZone(tz);
  if (city) return { ...city, tz, city, source: 'zone' };
  const region = REGION_ZONES[tz];
  if (!region) return undefined;
  const [iso, lat, lng] = region;
  const capital = tz === 'Asia/Urumqi' ? '乌鲁木齐' : tz.split('/').at(-1)!.replaceAll('_', ' ');
  return { tz, lat, lng, iso2: iso, country: regionName(iso), capital, source: 'zone' };
}

// 仅有偏移且设备语言未指定相符地区时，这些地点只代表所在时区。
const preferred: Record<number, string> = {
  0: 'Atlantic/Reykjavik', 60: 'Europe/Paris', 120: 'Africa/Cairo',
  180: 'Europe/Moscow', 240: 'Asia/Dubai', 300: 'Asia/Karachi',
  330: 'Asia/Kolkata', 360: 'Asia/Dhaka', 420: 'Asia/Bangkok',
  480: 'Asia/Shanghai', 540: 'Asia/Tokyo', 600: 'Australia/Brisbane',
  660: 'Pacific/Noumea', 720: 'Pacific/Tarawa', 780: 'Pacific/Apia', 840: 'Pacific/Kiritimati',
};

export function resolveRegion(tz: string, languages: readonly string[], at: Date): LocalRegion {
  const named = namedRegion(tz);
  if (named) return named;

  const offset = offsetMinutes(tz, at);
  const matches = (zone: string): boolean => {
    try { return offsetMinutes(zone, at) === offset; }
    catch { return false; } // 旧版浏览器可能不支持新命名的时区
  };
  for (const language of languages) {
    let iso: string | undefined;
    try { iso = new Intl.Locale(language).region; } catch { continue; }
    if (!iso) continue;
    const city = citiesByIso(iso).find(c => matches(c.tz));
    if (city) return { ...namedRegion(city.tz)!, tz, source: 'locale' };
    const extra = Object.keys(REGION_ZONES).find(zone => REGION_ZONES[zone][0] === iso && matches(zone));
    if (extra) return { ...namedRegion(extra)!, tz, source: 'locale' };
  }

  const candidate = preferred[offset];
  const zone = (candidate && matches(candidate) ? candidate : undefined)
    ?? CITIES.find(c => matches(c.tz))?.tz
    ?? Object.keys(REGION_ZONES).find(matches);
  if (zone) return { ...namedRegion(zone)!, tz, source: 'representative' };
  // UTC−12 没有常住人口的代表城市。保留原时区及日期变更线附近的视角。
  return { tz, country: '国际日期变更线', capital: '', lat: 0.19, lng: -176.48, source: 'representative' };
}

/** 定位只用于本页的地区、地球和日照。时钟总是按系统时区显示。 */
export function regionAtPosition(
  system: LocalRegion, lat: number, lng: number, country: City | undefined,
): LocalRegion {
  const nearby = CITIES.find(city =>
    (!country || city.iso2 === country.iso2) &&
    Math.hypot(city.lat - lat, (city.lng - lng) * Math.cos(lat * Math.PI / 180)) < 0.25
  );
  return {
    tz: system.tz, lat, lng, source: 'position',
    iso2: country?.iso2 ?? nearby?.iso2 ?? system.iso2,
    country: country?.country ?? nearby?.country ?? system.country,
    capital: nearby?.capital ?? '', city: nearby,
  };
}
