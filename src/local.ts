import { citiesByIso, cityByIso, cityForTimeZone, sameCity, TZ_TO_ISO } from './data/cities';
import type { City } from './data/cities';

export interface LocalRegion {
  source: 'zone';
  iso2?: string;
  tz: string;
  country: string;
  capital: string;
  lat: number;
  lng: number;
  city?: City;
}

/** 只有一个选项的地区按地区匹配，同国多城市时按具体城市比较。 */
export function isLocalCity(local: LocalRegion, city: City): boolean {
  if (local.iso2 !== city.iso2) return false;
  if (citiesByIso(city.iso2).length === 1) return true;
  return local.city ? sameCity(local.city, city) : local.tz === city.tz;
}

/** 从浏览器语言标签里读地区代码（zh-Hant-TW → TW），读不到时退回正则。 */
function regionFromLanguages(languages: readonly string[]): string | null {
  for (const lang of languages) {
    let region: string | undefined;
    try {
      region = new Intl.Locale(lang).region;
    } catch {
      /* 非法或旧式标签退回正则 */
    }
    if (region) return region.toUpperCase();
    const match = /^[a-z]{2,3}[-_]([A-Za-z]{2})\b/.exec(lang);
    if (match?.[1]) return match[1].toUpperCase();
  }
  return null;
}

/**
 * 按系统时区自动确认本地：优先取该时区的代表城市（如纽约、珀斯），
 * 没有时退回「时区 → 国家 → 首都」，再不行用浏览器语言的地区兜底。
 * 本地时间始终按系统时区显示（不做定位）。
 */
export function resolveRegion(tz: string, languages: readonly string[], _at: Date): LocalRegion {
  const iso = TZ_TO_ISO[tz] ?? regionFromLanguages(languages);
  const city = cityForTimeZone(tz) ?? (iso ? cityByIso(iso) : undefined);
  if (city) {
    return {
      tz,
      iso2: city.iso2,
      country: city.country,
      capital: city.capital,
      lat: city.lat,
      lng: city.lng,
      city,
      source: 'zone',
    };
  }
  return { tz, country: '', capital: '', lat: 0, lng: 0, source: 'zone' };
}
