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
  /** 日出（当地钟表时间，分钟，0-1439） */
  sunrise: number;
  /** 日落（当地钟表时间，分钟，0-1439） */
  sunset: number;
}

/**
 * 估算某地当天的日出日落（简化模型，忽略均时差与海拔，误差约 ±10 分钟）。
 * 极昼 / 极夜返回 null。
 */
export function solarTimes(lat: number, lng: number, tz: string, at: Date = new Date()): SolarWindow | null {
  const offset = offsetMinutes(tz, at);
  const year = at.getUTCFullYear();
  const dayStart = Date.UTC(year, at.getUTCMonth(), at.getUTCDate());
  const dayOfYear = Math.floor((dayStart - Date.UTC(year, 0, 1)) / 86_400_000) + 1;

  const declination = 23.44 * (Math.PI / 180) * Math.sin((2 * Math.PI * (dayOfYear - 81)) / 365);
  const latRad = (lat * Math.PI) / 180;
  const cosHourAngle = -Math.tan(latRad) * Math.tan(declination);
  if (cosHourAngle >= 1 || cosHourAngle <= -1) return null;

  const hourAngle = (Math.acos(cosHourAngle) * 180) / Math.PI;
  const solarNoonUtc = 720 - 4 * lng;
  const toLocal = (minutes: number): number => (((minutes + offset) % 1440) + 1440) % 1440;

  return {
    sunrise: toLocal(solarNoonUtc - 4 * hourAngle),
    sunset: toLocal(solarNoonUtc + 4 * hourAngle),
  };
}

/**
 * 每帧检查，只有整秒变化时才回调，避免 setInterval 的累积漂移；
 * 页面不可见时 rAF 自动暂停。返回取消函数。
 */
export function startClock(update: () => void): () => void {
  let lastSecond = -1;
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
