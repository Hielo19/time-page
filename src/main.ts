import './style.css';
import { offsetMinutes, snapshot, solarTimes, startClock } from './clock';
import type { ClockSnapshot } from './clock';
import { CAPITALS, CITIES, TZ_TO_ISO, cityByIso, cityKey, guessRegionFromLanguage } from './data/cities';
import type { City } from './data/cities';
import type { MiniGlobeHandle, WorldGlobe } from './globe';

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

const delay = (ms: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, ms));

/* ── 本地时区与当前显示城市 ───────────────────────────── */

const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const isoFromTz = TZ_TO_ISO[localTz];
const isoFromLang = guessRegionFromLanguage();
const localCity: City | undefined =
  (isoFromTz ? cityByIso(isoFromTz) : undefined) ?? (isoFromLang ? cityByIso(isoFromLang) : undefined);

function readCityFromUrl(): City | undefined {
  const raw = new URLSearchParams(window.location.search).get('city');
  if (!raw) return undefined;
  const key = raw.trim().toLowerCase();
  const byKey = CITIES.find((city) => cityKey(city).toLowerCase() === key);
  if (byKey) return byKey;
  return CAPITALS.find((city) => city.iso2.toLowerCase() === key);
}

let currentCity: City | undefined = readCityFromUrl() ?? localCity;
let focusOpen = false;

/** 当前显示城市的时区；没有城市时退回本地时区。 */
function activeTz(): string {
  return currentCity?.tz ?? localTz;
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
  const solar = solarTimes(city.lat, city.lng, city.tz);
  dom.tileTip.replaceChildren();
  const name = document.createElement('span');
  name.className = 'tile-tip__name';
  name.textContent = `${city.country} · ${city.capital}`;
  const meta = document.createElement('span');
  meta.className = 'tile-tip__meta';
  meta.textContent = solar
    ? `日出 ${formatMinutes(solar.sunrise)} · 日落 ${formatMinutes(solar.sunset)}`
    : '—';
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

function formatMinutes(minutes: number): string {
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** hero 副标题里的日出日落（当前显示城市）。 */
function solarText(city: City | undefined): string {
  if (!city) return '';
  const solar = solarTimes(city.lat, city.lng, city.tz);
  if (!solar) return '';
  return ` · 日出 ${formatMinutes(solar.sunrise)} · 日落 ${formatMinutes(solar.sunset)}`;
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

    const hour = Number(snap.hhmm.slice(0, 2));
    const isDay = hour >= 6 && hour < 18;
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
      const label = snap.day > current.day ? '明日' : snap.day < current.day ? '昨日' : '';
      cross.textContent = label;
      cross.hidden = label === '';
    }
  });
}

/* ── 页面渲染 ─────────────────────────────────────────── */

function heroLabel(): string {
  if (!currentCity) return '本地时间';
  if (localCity && currentCity.iso2 === localCity.iso2) return `本地时间 · ${currentCity.country}`;
  return `${currentCity.country} · ${currentCity.capital}时间`;
}

function render(): void {
  snapCache.clear();
  const snap = snapFor(activeTz());

  dom.heroTime.textContent = snap.hhmm;
  dom.heroSeconds.textContent = `:${snap.seconds}`;
  dom.heroDate.textContent = `${snap.date} ${snap.weekday}`;
  dom.heroLabel.textContent = heroLabel();
  dom.heroMeta.textContent = `${snap.tz} · ${snap.offset}${solarText(currentCity)}`;

  updateTiles();

  if (focusOpen) renderFocus();
  globe?.refreshTime();
}

/** 把当前城市写进地址栏（?city=jp），方便刷新保持与分享；本地时区不带参数。 */
function syncUrl(city: City | undefined): void {
  const url = new URL(window.location.href);
  if (!city || (localCity && city.iso2 === localCity.iso2)) {
    url.searchParams.delete('city');
  } else {
    url.searchParams.set('city', cityKey(city).toLowerCase());
  }
  window.history.replaceState(null, '', url);
}

function setCurrentCity(city: City | undefined): void {
  currentCity = city;
  syncUrl(city);
  dom.backLocal.hidden = !(localCity && currentCity && currentCity.iso2 !== localCity.iso2);
  const hasTile = city
    ? dom.citiesGrid.querySelector(`.city-tile[data-key="${cityKey(city)}"]`)
    : null;
  if (city && !hasTile) {
    renderCityTiles(pickRandomCities(city));
  } else {
    highlightCurrentTile();
  }
  render();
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
  dom.focus.hidden = false;
  renderFocus();
  requestAnimationFrame(() => dom.focus.classList.add('is-open'));
  document.body.classList.add('is-focus');
}

function exitFocus(): void {
  if (!focusOpen) return;
  focusOpen = false;
  dom.focus.classList.remove('is-open');
  document.body.classList.remove('is-focus');
  window.setTimeout(() => {
    if (!focusOpen) dom.focus.hidden = true;
  }, 380);
}

/* ── 地球模态 ─────────────────────────────────────────── */

let globe: WorldGlobe | null = null;
let globeOpen = false;
let globeLoading = false;
let busy = false;
/** 地球内点选国家后的切页定时器，防止连续点击叠加 */
let pickTimer = 0;
let miniGlobeHandle: MiniGlobeHandle | null = null;

async function ensureGlobe(): Promise<WorldGlobe> {
  if (globe) return globe;
  const mod = await import('./globe');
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
      // 在地球上点选国家：先画弧线飞过去，再关闭并整页切换到该国时间
      const from = currentCity ?? null;
      if (globe && from && from.iso2 !== city.iso2) {
        globe.flyTo(city, from);
        window.clearTimeout(pickTimer);
        pickTimer = window.setTimeout(() => {
          pickTimer = 0;
          setCurrentCity(city);
          closeGlobe();
        }, 1700);
      } else {
        setCurrentCity(city);
        closeGlobe();
      }
    },
  );
  return globe;
}

async function openGlobe(options?: { from?: City | null; target?: City }): Promise<void> {
  if (globeOpen || globeLoading) return;
  globeLoading = true;
  globeOpen = true;
  miniGlobeHandle?.pause();
  document.body.classList.add('is-globe-open');
  dom.globeModal.classList.remove('is-zooming');
  dom.globeModal.hidden = false;
  dom.globeHint.textContent = '正在加载地球…';
  // 强制一次布局，确保从 display:none 切换后过渡动画能正常触发
  void dom.globeModal.offsetHeight;
  dom.globeModal.classList.add('is-open');

  try {
    const instance = await ensureGlobe();
    await instance.open(options);
  } catch (error) {
    console.error(error);
    closeGlobe();
  } finally {
    globeLoading = false;
  }
}

function closeGlobe(): void {
  if (!globeOpen) return;
  globeOpen = false;
  miniGlobeHandle?.resume();
  window.clearTimeout(pickTimer);
  pickTimer = 0;
  document.body.classList.remove('is-globe-open');
  dom.globeModal.classList.remove('is-open', 'is-zooming');
  globe?.close();
  window.setTimeout(() => {
    if (!globeOpen) dom.globeModal.hidden = true;
  }, 460);
}

/* ── 从主页面点城市：打开地球 → 弧线 → 放大 → 回到主页面并切换 ── */

async function pickFromHome(city: City): Promise<void> {
  if (busy) return;
  if (currentCity && currentCity.lat === city.lat && currentCity.lng === city.lng) return;
  busy = true;
  try {
    await openGlobe({ from: currentCity ?? null, target: city });
    if (!globeOpen) {
      // 地球没能打开时不做动画，直接切到目标城市
      setCurrentCity(city);
      return;
    }
    await delay(1900);
    globe?.zoomIn();
    dom.globeModal.classList.add('is-zooming');
    await delay(650);
    setCurrentCity(city);
    await delay(140);
    closeGlobe();
  } finally {
    busy = false;
  }
}

/* ── 城市搜索 ─────────────────────────────────────────── */

let searchOpen = false;
let searchMatches: City[] = [];
let searchActive = 0;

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
  dom.searchResults.replaceChildren();

  if (searchMatches.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'search__empty';
    empty.textContent = '没有匹配的国家';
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
  void openGlobe({ from: currentCity ?? null });
});

dom.globeClose.addEventListener('click', (event) => {
  event.stopPropagation();
  closeGlobe();
});

dom.backLocal.addEventListener('click', (event) => {
  event.stopPropagation();
  // 和点城市方格一样，走地球弧线动画回到本地
  if (localCity) void pickFromHome(localCity);
});

dom.shuffleCities.addEventListener('click', (event) => {
  event.stopPropagation();
  renderCityTiles(pickRandomCities(currentCity));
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

function resolveTheme(): Theme {
  const saved = window.localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
    if (persist) window.localStorage.setItem(THEME_KEY, theme);
    dom.themeToggle.dataset.state = theme === 'dark' ? 'night' : 'day';
    dom.themeToggle.setAttribute('aria-label', theme === 'dark' ? '切换到昼' : '切换到夜');
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#16181c' : '#ffffff';
    globe?.applyTheme();
    miniGlobeHandle?.applyTheme();
  };

  const doc = document as TransitionDocument;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (animate && !reduceMotion && typeof doc.startViewTransition === 'function') {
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
  if (!window.localStorage.getItem(THEME_KEY)) applyTheme(resolveTheme(), false);
});

/* ── 启动 ─────────────────────────────────────────────── */

function initMiniGlobe(): void {
  void import('./globe')
    .then((mod) => {
      miniGlobeHandle = mod.createMiniGlobe(dom.miniGlobe);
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
syncUrl(currentCity);
applyTheme(currentTheme, false, false);
renderCityTiles(pickRandomCities(currentCity));
bindTilt(dom.globeTrigger);
dom.backLocal.hidden = !(localCity && currentCity && currentCity.iso2 !== localCity.iso2);
startClock(render);

// 首屏之后预加载 mini 地球（懒加载 chunk，主地球随后复用）
window.setTimeout(initMiniGlobe, 900);

// 城市方格每十分钟自动换一批（当前显示的城市始终保留）
window.setInterval(() => {
  if (!globeOpen && !focusOpen) {
    renderCityTiles(pickRandomCities(currentCity));
  }
}, CITY_ROTATE_MS);

// PWA：生产环境注册 Service Worker；检测到新版本时提示刷新
function showUpdateToast(): void {
  dom.updateToast.hidden = false;
}

function setupServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    void navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then((registration) => {
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateToast();
            }
          });
        });
        if (hadController) {
          navigator.serviceWorker.addEventListener('controllerchange', showUpdateToast);
        }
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
