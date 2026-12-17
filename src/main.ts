import './style.css';
import { isDaylight, offsetMinutes, snapshot, solarElevation, solarTimes, startClock } from './clock';
import type { ClockSnapshot } from './clock';
import { CAPITALS, CITIES, cityFromSearch, cityKey, cityUrl, sameCity } from './data/cities';
import { isLocalCity, resolveRegion } from './local';
import type { City } from './data/cities';
import type { FlightPoint, MiniGlobeHandle, WorldGlobe } from './globe';

const byId = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`找不到元素 #${id}`);
  return element as T;
};

const dom = {
  heroLabel: byId('hero-label'),
  heroTime: byId('hero-time'),
  heroSeconds: byId('hero-seconds'),
  heroDate: byId('hero-date'),
  heroMeta: byId('hero-meta'),
  citiesGrid: byId('cities-grid'),
  shuffleCities: byId('shuffle-cities'),
  search: byId('search'),
  searchInput: byId<HTMLInputElement>('search-input'),
  searchResults: byId('search-results'),
  backLocal: byId('back-local'),
  themeToggle: byId('theme-toggle'),
  helpToggle: byId('help-toggle'),
  helpPanel: byId('help-panel'),
  appVersion: byId('app-version'),
  tileTip: byId('tile-tip'),
  sunpathCurve: byId('sunpath-curve'),
  sunpathDot: byId('sunpath-dot'),
  sunpathHorizon: byId('sunpath-horizon'),
  sunpathNote: byId('sunpath-note'),
  sunpathCountdown: byId('sunpath-countdown'),
  updateToast: byId('update-toast'),
  updateReload: byId('update-reload'),
  globeTrigger: byId('globe-trigger'),
  miniGlobe: byId('mini-globe'),
  globeModal: byId('globe-modal'),
  globeStage: byId('globe-stage'),
  globeClose: byId('globe-close'),
  globeHint: byId('globe-hint'),
  globeCard: byId('globe-card'),
  globeCardCountry: byId('globe-card-country'),
  globeCardCapital: byId('globe-card-capital'),
  globeCardTime: byId('globe-card-time'),
  globeCardMeta: byId('globe-card-meta'),
  globeCardNote: byId('globe-card-note'),
  globeCardList: byId('globe-card-list'),
  focus: byId('focus'),
  focusTime: byId('focus-time'),
  focusSeconds: byId('focus-seconds'),
  focusDate: byId('focus-date'),
};

/* ── 本地时区与当前显示城市 ───────────────────────────── */

const systemZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const languages = () => navigator.languages?.length ? navigator.languages : [navigator.language];
let local = resolveRegion(systemZone(), languages(), new Date());
let lastOffset = offsetMinutes(local.tz);
let checkedMinute = Math.floor(Date.now() / 60000);

// 只记录离开本地后的选择。本地始终跟随设备地区和时区。
let selectedCity = cityFromSearch(window.location.search);
let focusOpen = false;

function awayCity(city?: City): City | undefined {
  return city && !isLocalCity(local, city) ? city : undefined;
}

function alreadyViewing(destination?: City): boolean {
  if (!selectedCity || !destination) return selectedCity === destination;
  return sameCity(selectedCity, destination);
}

function activePoint(): FlightPoint {
  return selectedCity ?? local;
}

function activeCity(): City | undefined {
  return selectedCity ?? local.city;
}

function activeTz(): string {
  return activePoint().tz;
}

/* ── 时间快照缓存 ─────────────────────────────────────── */

const snapCache = new Map<string, ClockSnapshot>();
function snapFor(tz: string): ClockSnapshot {
  let value = snapCache.get(tz);
  if (!value) {
    value = snapshot(tz);
    snapCache.set(tz, value);
  }
  return value;
}

/* ── 城市方格 + 倾斜悬停 ─────────────────────────────── */

const MAX_TILT = 10;

/** 方格 DOM 与城市数据的对应关系（同国不同城市也靠它区分）。 */
const tileCity = new Map<HTMLElement, City>();

interface EdgeSet {
  top: HTMLElement;
  bottom: HTMLElement;
  left: HTMLElement;
  right: HTMLElement;
}

function edgesOf(root: HTMLElement): EdgeSet {
  const query = (name: string): HTMLElement => {
    const edge = root.querySelector<HTMLElement>(`.tilt-edge--${name}`);
    if (!edge) throw new Error(`缺少 tilt-edge: ${name}`);
    return edge;
  };
  return { top: query('top'), bottom: query('bottom'), left: query('left'), right: query('right') };
}

function applyTilt(element: HTMLElement, edges: EdgeSet, px: number, py: number): void {
  // 鼠标所在的一侧下沉，对侧翘起
  const rx = (py - 0.5) * MAX_TILT;
  const ry = (0.5 - px) * MAX_TILT;
  element.style.transform = `perspective(900px) translateY(-4px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

  const strengthX = Math.abs(rx) / MAX_TILT;
  const strengthY = Math.abs(ry) / MAX_TILT;
  edges.top.style.opacity = py < 0.5 ? strengthX.toFixed(2) : '0';
  edges.bottom.style.opacity = py > 0.5 ? strengthX.toFixed(2) : '0';
  edges.left.style.opacity = px < 0.5 ? strengthY.toFixed(2) : '0';
  edges.right.style.opacity = px > 0.5 ? strengthY.toFixed(2) : '0';
}

function resetTilt(element: HTMLElement, edges: EdgeSet): void {
  element.style.transform = '';
  edges.top.style.opacity = '0';
  edges.bottom.style.opacity = '0';
  edges.left.style.opacity = '0';
  edges.right.style.opacity = '0';
}

function positionTileTip(event: PointerEvent): void {
  const gap = 14;
  const rect = dom.tileTip.getBoundingClientRect();
  let left = event.clientX + gap;
  let top = event.clientY + gap;
  if (left + rect.width > window.innerWidth - 8) left = event.clientX - rect.width - gap;
  if (top + rect.height > window.innerHeight - 8) top = event.clientY - rect.height - gap;
  dom.tileTip.style.left = `${Math.max(8, left)}px`;
  dom.tileTip.style.top = `${Math.max(8, top)}px`;
}

function showTileTip(city: City, event: PointerEvent): void {
  dom.tileTip.replaceChildren();
  const name = document.createElement('span');
  name.className = 'tile-tip__name';
  name.textContent = `${city.country} · ${city.capital}`;
  const meta = document.createElement('span');
  meta.className = 'tile-tip__meta';
  meta.textContent = solarText(city);
  dom.tileTip.append(name, meta);
  dom.tileTip.hidden = false;
  positionTileTip(event);
}

function bindTilt(element: HTMLElement, city?: City): void {
  const edges = edgesOf(element);
  const move = (event: PointerEvent): void => {
    const rect = element.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    applyTilt(element, edges, px, py);
    if (city && !dom.tileTip.hidden) positionTileTip(event);
  };
  const enter = (event: PointerEvent): void => {
    if (city) showTileTip(city, event);
  };
  const leave = (): void => {
    resetTilt(element, edges);
    if (city) dom.tileTip.hidden = true;
  };
  element.addEventListener('pointerenter', enter);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerleave', leave);
  element.addEventListener('pointercancel', leave);
}

const EDGES_MARKUP = [
  '<span class="tilt-edge tilt-edge--top"></span>',
  '<span class="tilt-edge tilt-edge--bottom"></span>',
  '<span class="tilt-edge tilt-edge--left"></span>',
  '<span class="tilt-edge tilt-edge--right"></span>',
].join('');

const TILE_COUNT = 8;
/** 城市方格自动轮换间隔：10 分钟 */
const CITY_ROTATE_MS = 10 * 60 * 1000;

/** 从全部内置国家中随机抽 TILE_COUNT 个；当前显示的城市始终保留在列表里。 */
function pickRandomCities(keep?: City): City[] {
  const pool = [...CAPITALS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, TILE_COUNT);
  if (keep && !picked.some((city) => cityKey(city) === cityKey(keep))) {
    picked[TILE_COUNT - 1] = keep;
  }
  return picked;
}

function renderCityTiles(cities: City[]): void {
  dom.tileTip.hidden = true;
  dom.citiesGrid.replaceChildren();
  tileCity.clear();
  const fragment = document.createDocumentFragment();
  for (const city of cities) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'city-tile';
    tile.dataset.key = cityKey(city);
    tile.dataset.interactive = '';
    tile.innerHTML = [
      `<span class="city-tile__name">${city.capital}</span>`,
      `<span class="city-tile__time">--:--</span>`,
      `<span class="city-tile__sub">`,
      `<span class="city-tile__daypart" data-daypart="day"></span>`,
      `<span class="city-tile__delta"></span>`,
      `<span class="city-tile__cross" hidden></span>`,
      `</span>`,
      EDGES_MARKUP,
    ].join('');
    bindTilt(tile, city);
    tile.addEventListener('click', (event) => {
      event.stopPropagation();
      void pickFromHome(city);
    });
    tileCity.set(tile, city);
    fragment.appendChild(tile);
  }
  dom.citiesGrid.appendChild(fragment);
  updateTiles();
  highlightCurrentTile();
}

function highlightCurrentTile(): void {
  const currentCity = activeCity();
  document.querySelectorAll<HTMLElement>('.city-tile').forEach((tile) => {
    tile.classList.toggle('is-current', Boolean(currentCity && tile.dataset.key === cityKey(currentCity)));
  });
}

/** 时差格式：+2h / −13h / +5:30 / 同时 */
function formatDelta(minutes: number): string {
  if (minutes === 0) return '同时';
  const sign = minutes > 0 ? '+' : '−';
  const abs = Math.abs(minutes);
  const hours = Math.floor(abs / 60);
  const rest = abs % 60;
  return rest === 0 ? `${sign}${hours}h` : `${sign}${hours}:${String(rest).padStart(2, '0')}`;
}

function formatMinutes(minutes: number | null): string {
  if (minutes === null) return '—';
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** hero 副标题里的日出日落（当前显示城市）。 */
function solarText(city: FlightPoint): string {
  if (!city.country) return '';
  const solar = solarTimes(city.lat, city.lng, city.tz);
  if (solar.polar) return solar.polar === 'day' ? '极昼' : '极夜';
  return `日出 ${formatMinutes(solar.sunrise)} · 日落 ${formatMinutes(solar.sunset)}`;
}

/** 刷新每个方格的本地时间、昼夜、与当前显示城市的时差、跨日提示。 */
function updateTiles(): void {
  const current = snapFor(activeTz());
  const currentOffset = offsetMinutes(activeTz());
  document.querySelectorAll<HTMLElement>('.city-tile').forEach((tile) => {
    const city = tileCity.get(tile);
    if (!city) return;
    const snap = snapFor(city.tz);

    const timeEl = tile.querySelector<HTMLElement>('.city-tile__time');
    if (timeEl) timeEl.textContent = snap.hhmm;

    const isDay = isDaylight(solarTimes(city.lat, city.lng, city.tz), snap.hhmm);
    const daypart = tile.querySelector<HTMLElement>('.city-tile__daypart');
    if (daypart) {
      daypart.dataset.daypart = isDay ? 'day' : 'night';
      daypart.title = isDay ? '当地白天' : '当地夜晚';
    }

    const delta = tile.querySelector<HTMLElement>('.city-tile__delta');
    if (delta) {
      delta.textContent = formatDelta(offsetMinutes(city.tz) - currentOffset);
    }

    const cross = tile.querySelector<HTMLElement>('.city-tile__cross');
    if (cross) {
      const days = (Date.parse(snap.day) - Date.parse(current.day)) / 86_400_000;
      const label = ['前日', '昨日', '', '明日', '后日'][days + 2] ?? '';
      cross.textContent = label;
      cross.hidden = label === '';
    }
  });
}

/* ── 页面渲染 ─────────────────────────────────────────── */

/* ── 太阳轨迹图 ───────────────────────────────────────── */

const SUNPATH_WIDTH = 320;
const SUNPATH_MID_Y = 68;
const SUNPATH_HALF = 56;

/** 剩余时间格式 h:mm。 */
function formatSpan(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** 用 NOAA 太阳高度角画当天（本地日）的太阳轨迹、当前点与倒计时。 */
function updateSunpath(): void {
  const point = activePoint();
  const snap = snapFor(point.tz);
  const now = new Date();
  const nowMinutes =
    Number(snap.hhmm.slice(0, 2)) * 60 + Number(snap.hhmm.slice(3, 5)) + Number(snap.seconds) / 60;
  const localMidnight = now.getTime() - nowMinutes * 60000;

  const samples: Array<{ t: number; el: number }> = [];
  let maxEl = 0;
  for (let t = 0; t <= 1440; t += 15) {
    const el = solarElevation(point.lat, point.lng, new Date(localMidnight + t * 60000));
    samples.push({ t, el });
    if (Math.abs(el) > maxEl) maxEl = Math.abs(el);
  }
  const range = Math.max(15, Math.ceil(maxEl / 15) * 15);
  const toY = (el: number): number => SUNPATH_MID_Y - (el / range) * SUNPATH_HALF;

  dom.sunpathCurve.setAttribute(
    'd',
    samples
      .map((s, i) => `${i === 0 ? 'M' : 'L'}${((s.t / 1440) * SUNPATH_WIDTH).toFixed(1)} ${toY(s.el).toFixed(1)}`)
      .join(' '),
  );
  dom.sunpathHorizon.setAttribute('y1', String(SUNPATH_MID_Y));
  dom.sunpathHorizon.setAttribute('y2', String(SUNPATH_MID_Y));

  const nowEl = solarElevation(point.lat, point.lng, now);
  dom.sunpathDot.setAttribute('cx', ((nowMinutes / 1440) * SUNPATH_WIDTH).toFixed(1));
  dom.sunpathDot.setAttribute('cy', Math.max(6, toY(nowEl)).toFixed(1));

  const solar = solarTimes(point.lat, point.lng, point.tz);
  let note = '';
  let countdown = '';
  if (solar.polar === 'day') {
    note = '极昼';
  } else if (solar.polar === 'night') {
    note = '极夜';
  } else if (solar.sunrise !== null && solar.sunset !== null) {
    if (nowMinutes < solar.sunrise) {
      note = '距日出';
      countdown = `↑ ${formatSpan(solar.sunrise - nowMinutes)}`;
    } else if (nowMinutes < solar.sunset) {
      note = '距日落';
      countdown = `↓ ${formatSpan(solar.sunset - nowMinutes)}`;
    } else {
      note = '距日出';
      countdown = `↑ ${formatSpan(1440 - nowMinutes + solar.sunrise)}`;
    }
  }
  dom.sunpathNote.textContent = note;
  dom.sunpathCountdown.textContent = countdown;
}
/** 本地显示「本地时间 · 国家」，其他城市显示「国家 · 城市时间」。 */
function heroLabel(point: FlightPoint): string {
  if (selectedCity) return `${point.country} · ${point.capital}时间`;
  return point.country ? `本地时间 · ${point.country}` : '本地时间';
}

function render(): void {
  if (Math.floor(Date.now() / 60000) !== checkedMinute) refreshRegion();
  snapCache.clear();
  const point = activePoint();
  const snap = snapFor(point.tz);

  dom.heroTime.textContent = snap.hhmm;
  dom.heroSeconds.textContent = `:${snap.seconds}`;
  dom.heroDate.textContent = `${snap.date} ${snap.weekday}`;
  dom.heroLabel.textContent = heroLabel(point);
  const solar = solarText(point);
  dom.heroMeta.textContent = `${snap.tz} · ${snap.offset}${solar ? ` · ${solar}` : ''}`;

  updateTiles();
  updateSunpath();

  if (searchOpen && searchMinute !== Math.floor(Date.now() / 60000)) refreshSearchTimes();
  if (focusOpen) renderFocus();
  if (globeOpen) globe?.refreshTime();
}

function syncSelection(): void {
  selectedCity = awayCity(selectedCity);
  const url = cityUrl(window.location.href, selectedCity);
  if (url.href !== window.location.href) window.history.replaceState(null, '', url);
  dom.backLocal.hidden = !selectedCity;
}

function setCurrentCity(selection?: City): void {
  selectedCity = selection;
  if (!selection) refreshRegion();
  syncSelection();
  syncTiles();
  render();
}

function syncTiles(): void {
  const city = activeCity();
  const hasTile = city
    ? dom.citiesGrid.querySelector(`.city-tile[data-key="${cityKey(city)}"]`)
    : null;
  if (city && !hasTile) {
    renderCityTiles(pickRandomCities(city));
  } else {
    highlightCurrentTile();
  }
}

/** 地区变化不会覆盖用户正在查看的城市。返回时总是重新查询设备时区。 */
function refreshRegion(languageChanged = false): void {
  checkedMinute = Math.floor(Date.now() / 60000);
  const tz = systemZone();
  const offset = offsetMinutes(tz);
  if (tz === local.tz && offset === lastOffset && !languageChanged) return;
  lastOffset = offset;
  local = resolveRegion(tz, languages(), new Date());
  syncSelection();
  if (!selectedCity) syncTiles();
}

/* ── 全屏时间 ─────────────────────────────────────────── */

function renderFocus(): void {
  const snap = snapFor(activeTz());
  dom.focusTime.textContent = snap.hhmm;
  dom.focusSeconds.textContent = `:${snap.seconds}`;
  dom.focusDate.textContent = `${snap.date} ${snap.weekday}`;
}

function enterFocus(): void {
  if (focusOpen) return;
  focusOpen = true;
  miniGlobeHandle?.pause();
  dom.focus.hidden = false;
  renderFocus();
  requestAnimationFrame(() => dom.focus.classList.add('is-open'));
  document.body.classList.add('is-focus');
}

function exitFocus(): void {
  if (!focusOpen) return;
  focusOpen = false;
  if (!globeOpen) miniGlobeHandle?.resume();
  dom.focus.classList.remove('is-open');
  document.body.classList.remove('is-focus');
  window.setTimeout(() => {
    if (!focusOpen) dom.focus.hidden = true;
  }, 380);
}

/* ── 地球模态 ─────────────────────────────────────────── */

let globe: WorldGlobe | null = null;
let globeOpen = false;
let session: AbortController | undefined;
let flightTimer = 0;
let hideTimer = 0;
let miniGlobeHandle: MiniGlobeHandle | null = null;

function cancelFlight(): void {
  window.clearTimeout(flightTimer);
  dom.globeModal.classList.remove('is-zooming');
}

async function ensureGlobe(signal: AbortSignal): Promise<WorldGlobe | undefined> {
  if (globe) return globe;
  const mod = await import('./globe');
  if (signal.aborted) return;
  globe = new mod.WorldGlobe(
    {
      stage: dom.globeStage,
      card: dom.globeCard,
      cardCountry: dom.globeCardCountry,
      cardCapital: dom.globeCardCapital,
      cardTime: dom.globeCardTime,
      cardMeta: dom.globeCardMeta,
      cardNote: dom.globeCardNote,
      list: dom.globeCardList,
      hint: dom.globeHint,
    },
    (city) => {
      if (!globeOpen || !globe) return;
      cancelFlight();
      refreshRegion();
      const destination = awayCity(city);
      if (alreadyViewing(destination) || reduceMotion()) {
        finishSelection(destination);
        return;
      }
      globe.flyTo(destination ?? local, activePoint());
      flightTimer = window.setTimeout(() => finishSelection(destination), 1700);
    },
    cancelFlight,
  );
  return globe;
}

function reduceMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function finishSelection(city?: City): void {
  setCurrentCity(city);
  closeGlobe();
}

async function openGlobe(flight?: { selection?: City }): Promise<void> {
  if (globeOpen) return;
  session = new AbortController();
  const { signal } = session;
  globeOpen = true;
  window.clearTimeout(hideTimer);
  dom.globeCard.hidden = true;
  dom.tileTip.hidden = true;
  miniGlobeHandle?.pause();
  document.body.classList.add('is-globe-open');
  dom.globeModal.inert = false;
  dom.globeModal.classList.remove('is-zooming');
  dom.globeModal.hidden = false;
  dom.globeHint.textContent = '正在加载地球…';
  // 强制一次布局，确保从 display:none 切换后过渡动画能正常触发
  void dom.globeModal.offsetHeight;
  dom.globeModal.classList.add('is-open');

  try {
    const instance = await ensureGlobe(signal);
    if (!instance || signal.aborted) return;
    refreshRegion();
    if (flight && alreadyViewing(awayCity(flight.selection))) {
      closeGlobe();
      return;
    }
    await instance.open({ from: activePoint(), target: flight ? flight.selection ?? local : undefined }, signal);
    if (signal.aborted || !flight) return;
    flightTimer = window.setTimeout(() => {
      instance.zoomIn();
      dom.globeModal.classList.add('is-zooming');
      flightTimer = window.setTimeout(() => finishSelection(flight.selection), 790);
    }, 1900);
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    // WebGL 或地图加载失败仍允许选择城市。用户主动退出则保留原城市。
    if (flight) setCurrentCity(flight.selection);
    closeGlobe();
  }
}

function closeGlobe(): void {
  if (!globeOpen) return;
  globeOpen = false;
  session?.abort();
  session = undefined;
  cancelFlight();
  miniGlobeHandle?.resume();
  document.body.classList.remove('is-globe-open');
  // 淡出期间首页已经可见，让“回到本地”等按钮立即响应。
  dom.globeModal.inert = true;
  dom.globeModal.classList.remove('is-open');
  globe?.close();
  hideTimer = window.setTimeout(() => { dom.globeModal.hidden = true; }, 460);
}

async function pickFromHome(city?: City): Promise<void> {
  if (globeOpen) return;
  refreshRegion();
  const selection = awayCity(city);
  if (alreadyViewing(selection)) {
    render();
    return;
  }
  if (reduceMotion()) {
    setCurrentCity(selection);
    return;
  }
  await openGlobe({ selection });
}

/* ── 城市搜索 ─────────────────────────────────────────── */

let searchOpen = false;
let searchMatches: City[] = [];
let searchActive = 0;
let searchMinute = -1;

function refreshSearchTimes(): void {
  searchMinute = Math.floor(Date.now() / 60000);
  dom.searchResults.querySelectorAll<HTMLElement>('.search__result-time').forEach((node, index) => {
    node.textContent = snapFor(searchMatches[index].tz).hhmm;
  });
}

function highlightSearchActive(): void {
  const items = dom.searchResults.querySelectorAll<HTMLElement>('.search__result');
  items.forEach((item, index) => {
    item.classList.toggle('is-active', index === searchActive);
  });
  items[searchActive]?.scrollIntoView({ block: 'nearest' });
}

function renderSearchResults(query: string): void {
  const q = query.trim().toLowerCase();
  searchMatches = q
    ? CITIES.filter(
        (city) => city.country.includes(q) || city.capital.includes(q) || city.iso2.toLowerCase().includes(q),
      )
    : CITIES;
  searchActive = 0;
  snapCache.clear();
  searchMinute = Math.floor(Date.now() / 60000);
  dom.searchResults.replaceChildren();

  if (searchMatches.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'search__empty';
    empty.textContent = '没有匹配的国家或城市';
    dom.searchResults.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const city of searchMatches) {
    const item = document.createElement('li');
    item.className = 'search__result';
    item.dataset.iso = city.iso2;
    item.innerHTML = [
      `<span class="search__result-name">${city.country} · ${city.capital}</span>`,
      `<span class="search__result-time">${snapFor(city.tz).hhmm}</span>`,
    ].join('');
    item.addEventListener('click', () => chooseSearchResult(city));
    fragment.appendChild(item);
  }
  dom.searchResults.appendChild(fragment);
  highlightSearchActive();
}

function chooseSearchResult(city: City): void {
  closeSearch();
  void pickFromHome(city);
}

function openSearch(): void {
  searchOpen = true;
  dom.search.hidden = false;
  dom.searchInput.value = '';
  renderSearchResults('');
  // 强制一次布局，让透明度 / 位移过渡生效
  void dom.search.offsetHeight;
  dom.search.classList.add('is-open');
  requestAnimationFrame(() => dom.searchInput.focus());
}

function closeSearch(): void {
  if (!searchOpen) return;
  searchOpen = false;
  dom.search.classList.remove('is-open');
  dom.searchInput.blur();
  window.setTimeout(() => {
    if (!searchOpen) dom.search.hidden = true;
  }, 240);
}

/* ── 操作提示 ─────────────────────────────────────────── */

let helpOpen = false;

function toggleHelp(open?: boolean): void {
  const next = open ?? !helpOpen;
  if (next === helpOpen) return;
  helpOpen = next;
  dom.helpToggle.setAttribute('aria-expanded', String(helpOpen));
  if (helpOpen) {
    dom.helpPanel.hidden = false;
    void dom.helpPanel.offsetHeight;
    dom.helpPanel.classList.add('is-open');
  } else {
    dom.helpPanel.classList.remove('is-open');
    window.setTimeout(() => {
      if (!helpOpen) dom.helpPanel.hidden = true;
    }, 220);
  }
}

dom.helpToggle.addEventListener('click', (event) => {
  event.stopPropagation();
  toggleHelp();
});

/* ── 事件绑定 ─────────────────────────────────────────── */

const pointerStart = { x: 0, y: 0 };
window.addEventListener('pointerdown', (event) => {
  pointerStart.x = event.clientX;
  pointerStart.y = event.clientY;
});

window.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  if (!target) return;
  if (target.closest('[data-interactive]')) return;
  if (target.closest('#globe-modal, #globe-trigger')) return;

  const dragged = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 6;
  if (dragged) return;

  if (helpOpen) {
    toggleHelp(false);
    return;
  }
  if (focusOpen) {
    exitFocus();
    return;
  }
  if (globeOpen) return;
  enterFocus();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (helpOpen) {
      toggleHelp(false);
      return;
    }
    if (searchOpen) {
      closeSearch();
      return;
    }
    if (globeOpen) {
      closeGlobe();
      return;
    }
    if (focusOpen) exitFocus();
    return;
  }

  if (event.key === '/' && !event.isComposing) {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (globeOpen || focusOpen || searchOpen) return;
    event.preventDefault();
    openSearch();
  }
});

dom.globeTrigger.addEventListener('click', (event) => {
  event.stopPropagation();
  void openGlobe();
});

dom.globeClose.addEventListener('click', (event) => {
  event.stopPropagation();
  closeGlobe();
});

dom.backLocal.addEventListener('click', (event) => {
  event.stopPropagation();
  // 和点城市方格一样，走地球弧线动画回到本地
  void pickFromHome();
});

dom.shuffleCities.addEventListener('click', (event) => {
  event.stopPropagation();
  renderCityTiles(pickRandomCities(activeCity()));
});

dom.searchInput.addEventListener('input', () => {
  renderSearchResults(dom.searchInput.value);
});

dom.searchInput.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    searchActive = Math.min(searchActive + 1, Math.max(searchMatches.length - 1, 0));
    highlightSearchActive();
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    searchActive = Math.max(searchActive - 1, 0);
    highlightSearchActive();
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    const city = searchMatches[searchActive];
    if (city) chooseSearchResult(city);
  }
});

dom.search.addEventListener('click', (event) => {
  if (event.target === dom.search) closeSearch();
});

/* ── 主题 ─────────────────────────────────────────────── */

type Theme = 'light' | 'dark';
const THEME_KEY = 'time-page-theme';

function savedTheme(): Theme | undefined {
  try {
    const theme = window.localStorage.getItem(THEME_KEY);
    if (theme === 'light' || theme === 'dark') return theme;
  } catch { /* 禁用存储时仅在本次访问中保留选择 */ }
  return undefined;
}

let manualTheme = savedTheme();
function resolveTheme(): Theme {
  return manualTheme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

let currentTheme: Theme = resolveTheme();

type TransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function applyTheme(theme: Theme, persist: boolean, animate = true): void {
  const commit = (): void => {
    currentTheme = theme;
    document.documentElement.dataset.theme = theme;
    if (persist) {
      manualTheme = theme;
      try { window.localStorage.setItem(THEME_KEY, theme); } catch { /* 存储不可用 */ }
    }
    dom.themeToggle.dataset.state = theme === 'dark' ? 'night' : 'day';
    dom.themeToggle.setAttribute('aria-label', theme === 'dark' ? '切换到昼' : '切换到夜');
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#16181c' : '#ffffff';
    globe?.applyTheme();
    miniGlobeHandle?.applyTheme();
  };

  const doc = document as TransitionDocument;
  if (animate && !reduceMotion() && typeof doc.startViewTransition === 'function') {
    try {
      const transition = doc.startViewTransition(commit);
      transition.ready.then(() => runThemeWipe(theme === 'dark')).catch(() => undefined);
      return;
    } catch {
      /* 已有过渡进行中时退回直接切换 */
    }
  }
  commit();
}

/**
 * 昼 / 夜切换的斜线擦除：
 * - 昼 → 夜：夜色从左上角出现，斜线「/」，向右侧扫到 66%，弹簧回弹后铺满；
 * - 夜 → 昼：日色从右下角出现，斜线「\」，向左侧扫，节奏相同。
 */
function runThemeWipe(toDark: boolean): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const angle = 30;
  const skew = Math.tan((angle * Math.PI) / 180) * height;
  const span = width + skew * 2;

  const polygon = (progress: number): string => {
    if (toDark) {
      // 覆盖左侧区域：顶边 x + skew、底边 x，左上角先被覆盖
      const x = -skew + progress * span;
      return `polygon(0 0, ${(x + skew).toFixed(1)}px 0, ${x.toFixed(1)}px 100%, 0 100%)`;
    }
    // 覆盖右侧区域：顶边 x、底边 x - skew，右下角先被覆盖
    const x = width + skew - progress * span;
    return `polygon(100% 0, ${x.toFixed(1)}px 0, ${(x - skew).toFixed(1)}px 100%, 100% 100%)`;
  };

  document.documentElement.animate(
    [
      // 扫入
      { clipPath: polygon(0), offset: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      { clipPath: polygon(0.66), offset: 0.44, easing: 'cubic-bezier(0.3, 0.5, 0.55, 1)' },
      // 弹簧式回弹：回落 → 过冲 → 回稳
      { clipPath: polygon(0.485), offset: 0.54, easing: 'ease-in-out' },
      { clipPath: polygon(0.505), offset: 0.62, easing: 'ease-in-out' },
      { clipPath: polygon(0.49), offset: 0.7, easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)' },
      // 铺满
      { clipPath: polygon(1), offset: 1 },
    ],
    {
      duration: 1500,
      fill: 'forwards',
      pseudoElement: '::view-transition-new(root)',
    } as KeyframeAnimationOptions,
  );
}

dom.themeToggle.addEventListener('click', (event) => {
  event.stopPropagation();
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
});

// 用户没有手动选择时，跟随系统明暗
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (!manualTheme) applyTheme(resolveTheme(), false);
});

/* ── 启动 ─────────────────────────────────────────────── */

function initMiniGlobe(): void {
  void import('./globe')
    .then((mod) => {
      miniGlobeHandle = mod.createMiniGlobe(dom.miniGlobe);
      if (globeOpen || focusOpen) miniGlobeHandle.pause();
      window.setTimeout(() => {
        const canvas = dom.miniGlobe.querySelector('canvas');
        if (!canvas || canvas.width === 0 || canvas.height === 0) {
          console.warn('mini globe 画布异常，使用静态兜底球');
          dom.miniGlobe.classList.add('is-fallback');
        }
      }, 2500);
    })
    .catch((error: unknown) => {
      console.error('mini globe 初始化失败', error);
      dom.miniGlobe.classList.add('is-fallback');
    });
}

dom.appVersion.textContent = `v${__APP_VERSION__}`;
syncSelection();
applyTheme(currentTheme, false, false);
renderCityTiles(pickRandomCities(activeCity()));
bindTilt(dom.globeTrigger);
startClock(render);
window.addEventListener('languagechange', () => { refreshRegion(true); render(); });
window.addEventListener('focus', () => { refreshRegion(); render(); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refreshRegion();
    render();
  }
});

// 首屏之后预加载 mini 地球（懒加载 chunk，主地球随后复用）
window.setTimeout(initMiniGlobe, 900);

// 城市方格每十分钟自动换一批（当前显示的城市始终保留）
window.setInterval(() => {
  if (!globeOpen && !focusOpen) {
    renderCityTiles(pickRandomCities(activeCity()));
  }
}, CITY_ROTATE_MS);

// PWA：生产环境注册 Service Worker；检测到新版本时提示刷新
function showUpdateToast(): void {
  dom.updateToast.hidden = false;
}

function setupServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    const service = navigator.serviceWorker;
    let controller = service.controller;
    service.addEventListener('controllerchange', () => {
      if (controller && controller !== service.controller) showUpdateToast();
      controller = service.controller;
    });
    void service.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
      .then(registration => {
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) void registration.update().catch(() => undefined);
        });
      })
      .catch((error: unknown) => {
        console.error('Service Worker 注册失败', error);
      });
  });
}

setupServiceWorker();

dom.updateReload.addEventListener('click', () => {
  window.location.reload();
});
