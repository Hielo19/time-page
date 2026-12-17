/** 阶段 1：时区时间格式化 + 整秒对齐的更新循环。 */

export interface ClockSnapshot {
  /** HH:MM */
  hhmm: string;
  /** SS */
  seconds: string;
  /** 2026年12月2日 */
  date: string;
  /** 2026-12-02（用于跨日比较） */
  day: string;
  /** 星期三 */
  weekday: string;
  /** UTC+8 / UTC+5:30 */
  offset: string;
  tz: string;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const offsetCache = new Map<string, Intl.DateTimeFormat>();

function formatParts(tz: string, at: Date): Record<string, string> {
  let formatter = formatterCache.get(tz);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('zh-CN', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatterCache.set(tz, formatter);
  }
  const result: Record<string, string> = {};
  for (const part of formatter.formatToParts(at)) {
    if (part.type !== 'literal') result[part.type] = part.value;
  }
  return result;
}

function offsetLabel(tz: string, at: Date): string {
  let formatter = offsetCache.get(tz);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' });
    offsetCache.set(tz, formatter);
  }
  const name = formatter.formatToParts(at).find((part) => part.type === 'timeZoneName')?.value ?? '';
  // 浏览器可能给出 "GMT+8"、"GMT+05:30" 或 "GMT"
  if (!name.startsWith('GMT')) return name;
  const rest = name.slice(3).trim();
  if (!rest) return 'UTC';
  const match = /^([+-])(\d{1,2})(?::(\d{2}))?$/.exec(rest);
  if (!match) return `UTC${rest}`;
  const [, sign, hour, minute = '00'] = match;
  return minute === '00' ? `UTC${sign}${hour}` : `UTC${sign}${hour}:${minute}`;
}

/** 该时区在给定时刻相对 UTC 的偏移（分钟），用于计算两地时差。 */
export function offsetMinutes(tz: string, at: Date = new Date()): number {
  const parts = formatParts(tz, at);
  const year = Number(parts.year ?? 0);
  const month = Number(parts.month ?? 1);
  const dayOfMonth = Number(parts.day ?? 1);
  const hour = Number(parts.hour ?? 0);
  const minute = Number(parts.minute ?? 0);
  const second = Number(parts.second ?? 0);
  const asUtc = Date.UTC(year, month - 1, dayOfMonth, hour, minute, second);
  return Math.round((asUtc - at.getTime()) / 60000);
}

export function snapshot(tz: string, at: Date = new Date()): ClockSnapshot {
  const parts = formatParts(tz, at);
  const hour = (parts.hour ?? '00').padStart(2, '0');
  const minute = parts.minute ?? '00';
  const second = parts.second ?? '00';
  const year = parts.year ?? '';
  const month = parts.month ?? '';
  const dayOfMonth = parts.day ?? '';
  return {
    hhmm: `${hour}:${minute}`,
    seconds: second,
    date: `${year}年${month}月${dayOfMonth}日`,
    day: `${year}-${month.padStart(2, '0')}-${dayOfMonth.padStart(2, '0')}`,
    weekday: parts.weekday ?? '',
    offset: offsetLabel(tz, at),
    tz,
  };
}

export interface SolarWindow {
  sunrise: number | null;
  sunset: number | null;
  polar?: 'day' | 'night';
}

const DAY_MS = 86_400_000;
const RAD = Math.PI / 180;
const solarCache = new Map<string, { day: string; value: SolarWindow }>();

/** NOAA 近似公式，包含均时差和地平折射修正，未考虑地形与海拔。
 * https://gml.noaa.gov/grad/solcalc/solareqns.PDF */
export function solarTimes(lat: number, lng: number, tz: string, at: Date = new Date()): SolarWindow {
  const day = snapshot(tz, at).day;
  const key = `${tz}/${lat}/${lng}`;
  const cached = solarCache.get(key);
  if (cached?.day === day) return cached.value;

  const midnight = Date.parse(day + 'T00:00:00Z');
  const year = new Date(midnight).getUTCFullYear();
  const first = Date.UTC(year, 0, 1);
  const gamma = 2 * Math.PI * (midnight - first) / (Date.UTC(year + 1, 0, 1) - first);
  const { cos, sin, tan } = Math;
  const correction = 229.18 * (0.000075 + 0.001868 * cos(gamma) - 0.032077 * sin(gamma)
    - 0.014615 * cos(2 * gamma) - 0.040849 * sin(2 * gamma));
  const declination = 0.006918 - 0.399912 * cos(gamma) + 0.070257 * sin(gamma)
    - 0.006758 * cos(2 * gamma) + 0.000907 * sin(2 * gamma)
    - 0.002697 * cos(3 * gamma) + 0.00148 * sin(3 * gamma);
  const angleCos = cos(90.833 * RAD) / (cos(lat * RAD) * cos(declination))
    - tan(lat * RAD) * tan(declination);

  const value: SolarWindow = { sunrise: null, sunset: null };
  if (Math.abs(angleCos) >= 1) {
    value.polar = angleCos < 0 ? 'day' : 'night';
  } else {
    const noon = 720 - 4 * lng - correction;
    const halfDay = 4 * Math.acos(angleCos) / RAD;
    // 直接转到事件发生时的当地时间，跨国际日期变更线或夏令时也按当地日历筛选。
    const localMinutes = (utcMinutes: number): number | null => {
      for (const shift of [0, -1, 1]) {
        const event = new Date(midnight + shift * DAY_MS + Math.round(utcMinutes) * 60000);
        const local = snapshot(tz, event);
        if (local.day === day) return minutesOfDay(local.hhmm);
      }
      return null;
    };
    value.sunrise = localMinutes(noon - halfDay);
    value.sunset = localMinutes(noon + halfDay);
  }
  solarCache.set(key, { day, value });
  return value;
}

function minutesOfDay(hhmm: string): number {
  return Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));
}

export function isDaylight(solar: SolarWindow, hhmm: string): boolean {
  if (solar.polar) return solar.polar === 'day';
  const now = minutesOfDay(hhmm);
  const { sunrise, sunset } = solar;
  if (sunrise === null) return sunset !== null && now < sunset;
  if (sunset === null) return now >= sunrise;
  return sunrise <= sunset ? now >= sunrise && now < sunset : now >= sunrise || now < sunset;
}

/**
 * 每帧检查，只有整秒变化时才回调，避免 setInterval 的累积漂移；
 * 页面不可见时 rAF 自动暂停。返回取消函数。
 */
/** NOAA 近似的太阳高度角（度，地平线以上为正），at 为 UTC 时刻。 */
export function solarElevation(lat: number, lng: number, at: Date): number {
  const year = at.getUTCFullYear();
  const first = Date.UTC(year, 0, 1);
  const next = Date.UTC(year + 1, 0, 1);
  const dayOfYear = (at.getTime() - first) / DAY_MS;
  const daysInYear = (next - first) / DAY_MS;
  const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1 + (at.getUTCHours() - 12) / 24);
  const { cos, sin } = Math;
  const eqtime = 229.18 * (
    0.000075 + 0.001868 * cos(gamma) - 0.032077 * sin(gamma)
    - 0.014615 * cos(2 * gamma) - 0.040849 * sin(2 * gamma)
  );
  const decl = 0.006918 - 0.399912 * cos(gamma) + 0.070257 * sin(gamma)
    - 0.006758 * cos(2 * gamma) + 0.000907 * sin(2 * gamma)
    - 0.002697 * cos(3 * gamma) + 0.00148 * sin(3 * gamma);
  const utcMinutes = at.getUTCHours() * 60 + at.getUTCMinutes() + at.getUTCSeconds() / 60;
  const solarMinutes = utcMinutes + eqtime + 4 * lng;
  const hourAngle = ((solarMinutes / 4 - 180) * Math.PI) / 180;
  const sinElevation = sin(lat * RAD) * sin(decl) + cos(lat * RAD) * cos(decl) * cos(hourAngle);
  return (Math.asin(Math.max(-1, Math.min(1, sinElevation))) * 180) / Math.PI;
}

export function startClock(update: () => void): () => void {
  let lastSecond = Math.floor(Date.now() / 1000);
  let frame = 0;
  const tick = (): void => {
    const second = Math.floor(Date.now() / 1000);
    if (second !== lastSecond) {
      lastSecond = second;
      update();
    }
    frame = requestAnimationFrame(tick);
  };
  update();
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
