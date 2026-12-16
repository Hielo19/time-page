/**
 * 线框地球：直接用 three.js 渲染，自带拖拽/缩放，不依赖 globe.gl / OrbitControls。
 *
 * - 浅灰素球（遮挡背面）+ 经纬网 + 深灰国家边界线
 * - 自转绕南北极轴（globeGroup.rotation.y）
 * - 主地球支持拖拽旋转、滚轮缩放、点击国家拾取、镜头飞行
 * - mini 地球只自转
 */
import { pointInPolygon, unwrapRing } from './geography';
import * as THREE from 'three';
import { snapshot } from './clock';
import { citiesByIso, mapCity } from './data/cities';
import type { City } from './data/cities';
import type { LocalRegion } from './local';

export type FlightPoint = City | LocalRegion;

interface CountryFeature {
  type: 'Feature';
  id?: string | number;
  properties: {
    name?: string;
  };
  geometry: unknown;
}

interface Region {
  feature: CountryFeature;
  city?: City;
  polygons: number[][][][];
}

interface EarthData {
  regions: Region[];
  borders: THREE.BufferGeometry;
  textures: Map<string, THREE.CanvasTexture>;
}

export interface GlobeElements {
  stage: HTMLElement;
  card: HTMLElement;
  cardCountry: HTMLElement;
  cardCapital: HTMLElement;
  cardTime: HTMLElement;
  cardMeta: HTMLElement;
  cardNote: HTMLElement;
  list: HTMLElement;
  hint: HTMLElement;
}

/* ── 常量 ─────────────────────────────────────────────── */

const R = 100;
const GRATICULE_RADIUS = R + 0.6;
const COUNTRY_LINE_RADIUS = R + 0.9;
const MIN_DISTANCE = R * 1.6;
const MAX_DISTANCE = R * 9;
const DEFAULT_LAT = 20;
const DEFAULT_LNG = 100;
const DEFAULT_RADIUS = R * 3.2;

interface GlobePalette {
  sphere: number;
  graticule: number;
  country: number;
  arc: number;
  local: number;
  target: number;
  /** 球体贴图的海洋和两种陆地颜色 */
  ocean: string;
  land: string;
  landAlt: string;
}

/** 按当前页面主题（html[data-theme]）取地球配色。 */
function palette(): GlobePalette {
  const dark = document.documentElement.dataset.theme === 'dark';
  return dark
    ? {
        sphere: 0x23272d,
        graticule: 0x343940,
        country: 0xe6e6e6,
        arc: 0xf0f0f0,
        local: 0x9a9a9a,
        target: 0xffffff,
        ocean: '#12151a',
        land: '#272c33',
        landAlt: '#2c3138',
      }
    : {
        sphere: 0xededed,
        graticule: 0xc9c9c9,
        country: 0x1f1f1f,
        arc: 0x0b0b0b,
        local: 0x9a9a9a,
        target: 0x0b0b0b,
        ocean: '#dfe4e8',
        land: '#ffffff',
        landAlt: '#fafbfc',
      };
}

/** 提取多边形，保留内环。 */
function polygonsOf(feature: CountryFeature): number[][][][] {
  const geometry = feature.geometry as { type?: string; coordinates?: unknown } | null;
  if (!geometry || !geometry.coordinates) return [];
  if (geometry.type === 'Polygon') return [geometry.coordinates as number[][][]];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates as number[][][][];
  return [];
}

const EARTH_TEXTURE_WIDTH = 2048;
const EARTH_TEXTURE_HEIGHT = 1024;

/** 绘制等距圆柱投影的球体贴图：只画海洋底色与大陆填充，国界交给 3D 线，保持锐利。 */
function earthTexture(data: EarthData): THREE.CanvasTexture {
  const colors = palette();
  const cached = data.textures.get(colors.ocean);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = EARTH_TEXTURE_WIDTH;
  canvas.height = EARTH_TEXTURE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = colors.ocean;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    data.regions.forEach(({ polygons }, index) => {
      ctx.fillStyle = index % 2 === 0 ? colors.land : colors.landAlt;
      for (const polygon of polygons) {
        // 贴图覆盖经度 [-90, 270]，在接缝处绘制相邻副本。
        let west = Infinity;
        let east = -Infinity;
        for (const [lng] of polygon[0] ?? []) {
          west = Math.min(west, lng);
          east = Math.max(east, lng);
        }
        for (let shift = Math.ceil((-90 - east) / 360); shift <= (270 - west) / 360; shift++) {
          ctx.beginPath();
          for (const ring of polygon) {
            ring.forEach(([lng, lat], i) => {
              const x = ((lng + 90) / 360 + shift) * canvas.width;
              const y = ((90 - lat) / 180) * canvas.height;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
            ctx.closePath();
          }
          ctx.fill('evenodd');
        }
      }
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  data.textures.set(colors.ocean, texture);
  return texture;
}

/* ── 数学 / 坐标 ──────────────────────────────────────── */

function dirFromLatLng(lat: number, lng: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((90 - lng) * Math.PI) / 180;
  return new THREE.Vector3(
    Math.sin(phi) * Math.cos(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.sin(theta),
  ).normalize();
}

function cartesian(lat: number, lng: number, radius: number): THREE.Vector3 {
  return dirFromLatLng(lat, lng).multiplyScalar(radius);
}

function latLngFromPoint(point: THREE.Vector3): { lat: number; lng: number } {
  const v = point.clone().normalize();
  const lat = 90 - (Math.acos(THREE.MathUtils.clamp(v.y, -1, 1)) * 180) / Math.PI;
  const theta = Math.atan2(v.z, v.x);
  const lng = ((((90 - (theta * 180) / Math.PI + 180) % 360) + 360) % 360) - 180;
  return { lat, lng };
}

function shortestDeltaLng(from: number, to: number): number {
  // 用取模保证任意经度差（包括自转累积多圈后的值）都走最短路径
  return ((((to - from) % 360) + 540) % 360) - 180;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function slerpDirection(a: THREE.Vector3, b: THREE.Vector3, t: number): THREE.Vector3 {
  const angle = a.angleTo(b);
  if (angle < 1e-5) return a.clone();
  const sin = Math.sin(angle);
  const w1 = Math.sin((1 - t) * angle) / sin;
  const w2 = Math.sin(t * angle) / sin;
  return new THREE.Vector3(a.x * w1 + b.x * w2, a.y * w1 + b.y * w2, a.z * w1 + b.z * w2).normalize();
}

/* ── 几何构建 ─────────────────────────────────────────── */

function buildGraticule(radius: number): Float32Array {
  const points: number[] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3): void => {
    points.push(a.x, a.y, a.z, b.x, b.y, b.z);
  };
  for (let lat = -60; lat <= 60; lat += 15) {
    for (let lng = -180; lng < 180; lng += 4) {
      push(cartesian(lat, lng, radius), cartesian(lat, lng + 4, radius));
    }
  }
  for (let lng = -180; lng < 180; lng += 15) {
    for (let lat = -88; lat < 88; lat += 4) {
      push(cartesian(lat, lng, radius), cartesian(lat + 4, lng, radius));
    }
  }
  return new Float32Array(points);
}

function buildCountryLines(features: CountryFeature[], radius: number): Float32Array {
  const points: number[] = [];


  const addRing = (ring: number[][]): void => {
    for (let i = 0; i < ring.length - 1; i += 1) {
      const a = ring[i];
      const b = ring[i + 1];
      if (!a || !b) continue;
      const lng1 = a[0] ?? 0;
      const lat1 = a[1] ?? 0;
      const lng2 = b[0] ?? 0;
      const lat2 = b[1] ?? 0;
      let deltaLng = lng2 - lng1;
      if (deltaLng > 180) deltaLng -= 360;
      if (deltaLng < -180) deltaLng += 360;
      // 仅细分长边，保证弦线留在球面外侧。
      const steps = Math.max(1, Math.ceil(Math.hypot(deltaLng, lat2 - lat1) / 4));
      for (let step = 0; step < steps; step += 1) {
        const t1 = step / steps;
        const t2 = (step + 1) / steps;
        const p1 = cartesian(lat1 + (lat2 - lat1) * t1, lng1 + deltaLng * t1, radius);
        const p2 = cartesian(lat1 + (lat2 - lat1) * t2, lng1 + deltaLng * t2, radius);
        points.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
      }
    }
  };

  for (const feature of features) {
    for (const polygon of polygonsOf(feature)) {
      for (const ring of polygon) {
        addRing(ring);
      }
    }
  }
  return new Float32Array(points);
}

/* ── 渲染视图 ─────────────────────────────────────────── */

interface FlyState {
  startTime: number;
  fromLat: number;
  fromLng: number;
  fromR: number;
  toLat: number;
  toLng: number;
  toR: number;
  duration: number;
}

interface MarkerSpec {
  lat: number;
  lng: number;
  kind: 'local' | 'target';
  radius?: number;
}

interface ViewOptions {
  interactive: boolean;
  autoRotate: boolean;
  rotateSpeed: number;
  onInteract?: () => void;
  onPick?: (lat: number, lng: number) => void;
}

class GlobeView {
  readonly camera: THREE.PerspectiveCamera;
  readonly group = new THREE.Group();
  private readonly scene = new THREE.Scene();
  private readonly renderer: THREE.WebGLRenderer;
  private readonly sphere: THREE.Mesh;
  private readonly container: HTMLElement;
  private readonly options: ViewOptions;
  private readonly markers = new THREE.Group();
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly resizeObserver: ResizeObserver;

  private countryLines: THREE.LineSegments | null = null;
  private data: EarthData | null = null;
  private arcLine: THREE.Line | null = null;
  private arcStartTime = 0;
  private arcTotal = 0;
  private readonly graticuleMaterial: THREE.LineBasicMaterial;
  private lastMarkers: MarkerSpec[] = [];
  private fly: FlyState | null = null;
  private autoRotate: boolean;
  private lastTime = 0;
  private lastRender = 0;
  private raf = 0;

  private cameraLat = DEFAULT_LAT;
  private cameraLng = DEFAULT_LNG;
  private cameraRadius = DEFAULT_RADIUS;
  private targetLat = DEFAULT_LAT;
  private targetLng = DEFAULT_LNG;
  private targetRadius = DEFAULT_RADIUS;

  private drag: { pointerId: number; x: number; y: number } | null = null;
  private resumeTimer = 0;
  private downX = 0;
  private downY = 0;

  constructor(container: HTMLElement, options: ViewOptions) {
    this.container = container;
    this.options = options;
    this.autoRotate = options.autoRotate;

    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 1, 4000);
    this.applyCamera();

    this.scene.add(this.group);
    this.group.add(this.markers);

    const colors = palette();
    this.sphere = new THREE.Mesh(
      new THREE.SphereGeometry(R, 96, 64),
      new THREE.MeshBasicMaterial({ color: colors.sphere }),
    );
    this.group.add(this.sphere);

    this.graticuleMaterial = new THREE.LineBasicMaterial({ color: colors.graticule, transparent: true, opacity: 0.85 });
    const graticuleGeometry = new THREE.BufferGeometry();
    graticuleGeometry.setAttribute('position', new THREE.BufferAttribute(buildGraticule(GRATICULE_RADIUS), 3));
    const graticule = new THREE.LineSegments(graticuleGeometry, this.graticuleMaterial);
    this.group.add(graticule);

    if (options.interactive) {
      const canvas = this.renderer.domElement;
      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointerdown', this.onPointerDown);
      canvas.addEventListener('wheel', this.onWheel, { passive: false });
    }

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);

    if (!options.interactive) this.start();
  }

  setAutoRotate(value: boolean): void {
    this.autoRotate = value;
  }

  /** 页面主题切换后刷新地球配色。 */
  applyTheme(): void {
    const colors = palette();
    if (this.data) {
      this.setEarthTexture(this.data);
    } else {
      (this.sphere.material as THREE.MeshBasicMaterial).color.setHex(colors.sphere);
    }
    this.graticuleMaterial.color.setHex(colors.graticule);
    if (this.countryLines) (this.countryLines.material as THREE.LineBasicMaterial).color.setHex(colors.country);
    if (this.arcLine) (this.arcLine.material as THREE.LineBasicMaterial).color.setHex(colors.arc);
    if (this.lastMarkers.length > 0) this.setMarkers(this.lastMarkers);
  }

  setEarth(data: EarthData): void {
    this.data = data;
    this.setEarthTexture(data);
    this.countryLines = new THREE.LineSegments(
      data.borders,
      new THREE.LineBasicMaterial({ color: palette().country, transparent: true, opacity: 0.8 }),
    );
    this.group.add(this.countryLines);
  }

  private setEarthTexture(data: EarthData): void {
    const material = this.sphere.material as THREE.MeshBasicMaterial;
    material.map = earthTexture(data);
    material.color.setHex(0xffffff);
    material.needsUpdate = true;
  }

  setMarkers(specs: MarkerSpec[]): void {
    this.lastMarkers = specs;
    this.disposeMarkers();
    const colors = palette();
    for (const spec of specs) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(spec.radius ?? 2.6, 16, 12),
        new THREE.MeshBasicMaterial({ color: spec.kind === 'local' ? colors.local : colors.target }),
      );
      mesh.position.copy(cartesian(spec.lat, spec.lng, R * 1.012));
      this.markers.add(mesh);
    }
  }

  clearMarkers(): void {
    this.lastMarkers = [];
    this.disposeMarkers();
  }

  /** 释放标记点的几何与材质，避免频繁切换城市时累积 GPU 对象。 */
  private disposeMarkers(): void {
    for (const child of this.markers.children) {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        const material = child.material;
        if (Array.isArray(material)) {
          for (const item of material) item.dispose();
        } else {
          material.dispose();
        }
      }
    }
    this.markers.clear();
  }

  /** 从 from 到 to 画一条大圆弧线，并逐段绘制出来。 */
  setArc(from: FlightPoint, to: FlightPoint): void {
    this.clearArc();
    const a = dirFromLatLng(from.lat, from.lng);
    const b = dirFromLatLng(to.lat, to.lng);
    const segments = 160;
    const lift = 0.22;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const dir = slerpDirection(a, b, t);
      const radius = R * (1 + lift * Math.sin(Math.PI * t));
      points.push(dir.multiplyScalar(radius));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    geometry.setDrawRange(0, 0);
    this.arcLine = new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({ color: palette().arc, transparent: true, opacity: 0.9 }),
    );
    this.group.add(this.arcLine);
    this.arcTotal = points.length;
    this.arcStartTime = performance.now();
  }

  clearArc(): void {
    if (this.arcLine) {
      this.group.remove(this.arcLine);
      this.arcLine.geometry.dispose();
      (this.arcLine.material as THREE.Material).dispose();
      this.arcLine = null;
    }
    this.arcStartTime = 0;
    this.arcTotal = 0;
  }

  /**
   * 相机移动到某个「局部经纬度」上方；duration 为 0 时瞬移。
   * 地球自转会让 group.rotation.y 不为 0，而相机位置是相对世界坐标的，
   * 所以要把局部经度换算成世界经度，否则镜头会偏移。
   */
  lookAtLatLng(lat: number, lng: number, altitude: number, duration: number): void {
    const worldLng = lng + THREE.MathUtils.radToDeg(this.group.rotation.y);
    const radius = R * (1 + altitude);
    this.targetLat = lat;
    this.targetLng = worldLng;
    this.targetRadius = radius;
    if (duration <= 0) {
      this.cameraLat = lat;
      this.cameraLng = worldLng;
      this.cameraRadius = radius;
      this.applyCamera();
      return;
    }
    this.fly = {
      startTime: performance.now(),
      fromLat: this.cameraLat,
      fromLng: this.cameraLng,
      fromR: this.cameraRadius,
      toLat: lat,
      toLng: worldLng,
      toR: radius,
      duration,
    };
  }

  /** 保持当前方向，拉近到给定 altitude（cameraLat/Lng 已是世界坐标，不需要再换算）。 */
  zoomTo(altitude: number, duration: number): void {
    const radius = R * (1 + altitude);
    this.targetLat = this.cameraLat;
    this.targetLng = this.cameraLng;
    this.targetRadius = radius;
    if (duration <= 0) {
      this.cameraRadius = radius;
      this.applyCamera();
      return;
    }
    this.fly = {
      startTime: performance.now(),
      fromLat: this.cameraLat,
      fromLng: this.cameraLng,
      fromR: this.cameraRadius,
      toLat: this.cameraLat,
      toLng: this.cameraLng,
      toR: radius,
      duration,
    };
  }

  start(): void {
    if (this.raf) return;
    this.resize();
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** 关闭时复位交互状态，避免上一次未完成的镜头飞行锁住拖拽。 */
  reset(): void {
    this.fly = null;
    this.releaseDrag();
    window.clearTimeout(this.resumeTimer);
    this.autoRotate = this.options.autoRotate;
    this.targetLat = this.cameraLat;
    this.targetLng = this.cameraLng;
    this.targetRadius = this.cameraRadius;
    this.clearArc();
    this.clearMarkers();
  }

  private resize(): void {
    const width = this.container.clientWidth || 1;
    const height = this.container.clientHeight || 1;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private applyCamera(): void {
    this.camera.position.copy(cartesian(this.cameraLat, this.cameraLng, this.cameraRadius));
    this.camera.lookAt(0, 0, 0);
  }

  private tick = (now: number): void => {
    this.raf = requestAnimationFrame(this.tick);
    if (!this.options.interactive && now - this.lastRender < 1000 / 30 - 1) return;
    this.lastRender = now;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.autoRotate && !this.fly && !this.drag) {
      this.group.rotation.y += dt * this.options.rotateSpeed;
    }

    if (this.fly) this.advanceFly(now);

    // 相机平滑跟随目标，拖拽更跟手、不生硬
    if (!this.fly) {
      const alpha = 0.3;
      this.cameraLat += (this.targetLat - this.cameraLat) * alpha;
      this.cameraLng += (this.targetLng - this.cameraLng) * alpha;
      this.cameraRadius += (this.targetRadius - this.cameraRadius) * alpha;
      this.applyCamera();
    }

    if (this.arcLine) {
      // 同样用绝对时间戳，低帧率时弧线也不会画得太慢
      const progress = Math.min(1, (now - this.arcStartTime) / 1200);
      const drawn = Math.max(2, Math.floor(this.arcTotal * easeInOutCubic(progress)));
      this.arcLine.geometry.setDrawRange(0, drawn);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private advanceFly(now: number): void {
    const fly = this.fly;
    if (!fly) return;
    // 用绝对时间戳计算进度，避免低帧率时动画被拖慢甚至卡住
    const t = Math.min(1, (now - fly.startTime) / fly.duration);
    const eased = easeInOutCubic(t);
    this.cameraLat = fly.fromLat + (fly.toLat - fly.fromLat) * eased;
    this.cameraLng = fly.fromLng + shortestDeltaLng(fly.fromLng, fly.toLng) * eased;
    this.cameraRadius = fly.fromR + (fly.toR - fly.fromR) * eased;
    this.applyCamera();
    if (t >= 1) {
      this.fly = null;
      this.targetLat = this.cameraLat;
      this.targetLng = this.cameraLng;
      this.targetRadius = this.cameraRadius;
    }
  }

  private interruptFlight(): void {
    this.options.onInteract?.();
    if (this.fly) {
      this.targetLat = this.cameraLat;
      this.targetLng = this.cameraLng;
      this.targetRadius = this.cameraRadius;
      this.fly = null;
    }
    this.clearArc();
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (this.drag || !this.raf || event.button !== 0) return;
    window.clearTimeout(this.resumeTimer);
    this.interruptFlight();
    this.downX = event.clientX;
    this.downY = event.clientY;
    this.drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    // 在 window 上监听移动，避免拖出画布后丢失事件
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  };

  private onPointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (drag?.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (dx === 0 && dy === 0) return;

    const scale = 0.24 * (this.targetRadius / (R * 2));
    this.targetLng -= dx * scale;
    this.targetLat = THREE.MathUtils.clamp(this.targetLat + dy * scale, -85, 85);
    this.autoRotate = false;
  };

  private releaseDrag(): void {
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.drag = null;
  }

  private onPointerUp = (event: PointerEvent): void => {
    if (this.drag?.pointerId !== event.pointerId) return;
    this.releaseDrag();
    this.resumeTimer = window.setTimeout(() => {
      if (this.options.autoRotate && !this.drag && !this.fly) this.autoRotate = true;
    }, 3000);
    const moved = Math.hypot(event.clientX - this.downX, event.clientY - this.downY);
    if (event.type === 'pointercancel' || moved > 6) return;
    if (!this.options.interactive || !this.options.onPick) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObject(this.sphere);
    const hit = hits[0];
    if (!hit) return;

    this.group.updateMatrixWorld();
    const local = this.group.worldToLocal(hit.point.clone());
    const { lat, lng } = latLngFromPoint(local);
    this.options.onPick(lat, lng);
  };

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    if (!this.raf) return;
    this.interruptFlight();
    const factor = Math.exp(event.deltaY * 0.0012);
    this.targetRadius = THREE.MathUtils.clamp(this.targetRadius * factor, MIN_DISTANCE, MAX_DISTANCE);
  };
}

/* ── 数据加载 ─────────────────────────────────────────── */

let countriesPromise: Promise<EarthData> | null = null;

function loadCountries(): Promise<EarthData> {
  countriesPromise ??= fetch(`${import.meta.env.BASE_URL}data/countries.geojson`)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<{ features: CountryFeature[] }>;
    })
    .then(({ features }) => {
      const regions = features.map(feature => {
        const city = mapCity(feature.id, feature.properties.name);
        return { feature, city, polygons: polygonsOf(feature).map(polygon => polygon.map(unwrapRing)) };
      });
      const borders = new THREE.BufferGeometry();
      borders.setAttribute('position', new THREE.BufferAttribute(buildCountryLines(features, COUNTRY_LINE_RADIUS), 3));
      return { regions, borders, textures: new Map<string, THREE.CanvasTexture>() };
    })
    .catch((error: unknown) => {
      // 失败后清空缓存，允许下次打开地球时重试
      countriesPromise = null;
      throw error;
    });
  return countriesPromise;
}

function findRegion(regions: Region[], lat: number, lng: number): Region | undefined {
  return regions.find(region => region.polygons.some(polygon => pointInPolygon(lng, lat, polygon)));
}

/** 只查询本地地图，不将设备坐标传给网络服务。 */
export async function regionForCoordinates(lat: number, lng: number): Promise<City | undefined> {
  return findRegion((await loadCountries()).regions, lat, lng)?.city;
}

/* ── 主地球 ───────────────────────────────────────────── */

export class WorldGlobe {
  private readonly view: GlobeView;
  private readonly el: GlobeElements;
  private readonly onPick: (city: City) => void;
  private prepared: Region[] = [];
  private loaded = false;
  private loadPromise: Promise<void> | null = null;
  private lastShown: FlightPoint | null = null;

  constructor(elements: GlobeElements, onPick: (city: City) => void, onInteract: () => void) {
    this.el = elements;
    this.onPick = onPick;
    this.view = new GlobeView(elements.stage, {
      interactive: true,
      onInteract: () => {
        onInteract();
        if (this.lastShown) {
          this.lastShown = null;
          this.el.card.hidden = true;
          this.el.hint.textContent = '拖动旋转 · 点击国家选择时间';
          this.view.clearMarkers();
          this.view.setAutoRotate(true);
        }
      },
      autoRotate: true,
      rotateSpeed: 0.35,
      onPick: (lat, lng) => this.handlePick(lat, lng),
    });
  }

  private async load(): Promise<void> {
    if (this.loaded) return;
    this.loadPromise ??= loadCountries().then(data => {
      this.prepared = data.regions;
      this.view.setEarth(data);
      this.loaded = true;
    });
    try {
      await this.loadPromise;
    } catch (error) {
      // 失败后清空，下一次 open 时重新加载
      this.loadPromise = null;
      throw error;
    }
  }

  async open(options: { from: FlightPoint; target?: FlightPoint }, signal: AbortSignal): Promise<void> {
    await this.load();
    if (signal.aborted) return;
    this.view.start();
    this.view.setAutoRotate(true);
    this.el.hint.textContent = '拖动旋转 · 点击国家选择时间';
    const { from } = options;
    if (options.target) {
      this.view.lookAtLatLng(from.lat, from.lng, 2.6, 0);
      this.flyTo(options.target, from);
    } else {
      this.resetView(from);
    }
  }

  flyTo(target: FlightPoint, from: FlightPoint): void {
    this.showCard(target);
    this.el.hint.textContent = 'source' in target
      ? `正在返回 ${target.capital || target.country}`
      : `正飞往 ${target.capital}`;
    const moved = from.lat !== target.lat || from.lng !== target.lng;
    if (moved) this.view.setArc(from, target);
    else this.view.clearArc();

    const markers: MarkerSpec[] = [{ lat: target.lat, lng: target.lng, kind: 'target' }];
    if (moved) markers.unshift({ lat: from.lat, lng: from.lng, kind: 'local' });
    this.view.setMarkers(markers);

    this.view.setAutoRotate(false);
    this.view.lookAtLatLng(target.lat, target.lng, 1.55, 1600);
  }

  zoomIn(): void {
    this.view.zoomTo(0.9, 800);
  }

  applyTheme(): void {
    this.view.applyTheme();
  }

  close(): void {
    this.lastShown = null;
    this.view.stop();
    this.view.reset();
  }

  refreshTime(): void {
    if (this.el.card.hidden) return;
    if (this.lastShown) {
      const snap = snapshot(this.lastShown.tz);
      this.el.cardTime.textContent = `当地时间 ${snap.hhmm}`;
      this.el.cardMeta.textContent = `${snap.date} ${snap.weekday} · ${snap.offset}`;
    }
    // 多城市列表里的时间也每秒刷新
    if (!this.el.list.hidden) {
      for (const item of this.el.list.querySelectorAll<HTMLElement>('[data-tz]')) {
        const tz = item.dataset.tz;
        const timeEl = item.querySelector<HTMLElement>('.globe-card__item-time');
        if (tz && timeEl) timeEl.textContent = snapshot(tz).hhmm;
      }
    }
  }

  private handlePick(lat: number, lng: number): void {
    if (!this.loaded) return;
    const entry = findRegion(this.prepared, lat, lng);
    if (!entry) return;
    const cities = citiesByIso(entry.city?.iso2);
    if (cities.length > 1) this.showCityList(cities);
    else if (entry.city) this.onPick(entry.city);
    else this.showUnknown(entry.feature.properties.name ?? '未知地区');
  }

  private resetView(from: FlightPoint): void {
    this.lastShown = null;
    this.el.card.hidden = true;
    this.el.list.hidden = true;
    this.view.clearArc();
    this.view.setMarkers([{ lat: from.lat, lng: from.lng, kind: 'local' }]);
    this.view.lookAtLatLng(from.lat, from.lng, 2.05, 1200);
  }

  private showCard(target: FlightPoint): void {
    this.lastShown = target;
    const snap = snapshot(target.tz);
    this.el.card.hidden = false;
    this.el.list.hidden = true;
    this.el.cardTime.hidden = false;
    this.el.cardMeta.hidden = false;
    this.el.cardCountry.textContent = target.country;
    this.el.cardCapital.textContent = target.capital || target.tz;
    this.el.cardTime.textContent = `当地时间 ${snap.hhmm}`;
    this.el.cardMeta.textContent = `${snap.date} ${snap.weekday} · ${snap.offset}`;
    this.el.cardNote.hidden = !('source' in target && (target.source === 'representative' || target.source === 'locale'));
    if (!this.el.cardNote.hidden) this.el.cardNote.textContent = '按设备时区推断的代表城市';
  }

  /** 多时区国家：卡片里列出全部城市，点行即切换。 */
  private showCityList(cities: City[]): void {
    const first = cities[0];
    if (!first) return;
    this.lastShown = null;
    this.el.card.hidden = false;
    this.el.list.hidden = false;
    this.el.cardTime.hidden = true;
    this.el.cardMeta.hidden = true;
    this.el.cardNote.hidden = true;
    this.el.cardCountry.textContent = first.country;
    this.el.cardCapital.textContent = `${cities.length} 个城市 · 点击选择`;

    this.el.list.replaceChildren();
    const fragment = document.createDocumentFragment();
    for (const city of cities) {
      const item = document.createElement('li');
      item.className = 'globe-card__item';
      item.dataset.tz = city.tz;
      item.innerHTML = [
        `<span class="globe-card__item-name">${city.capital}</span>`,
        `<span class="globe-card__item-time">${snapshot(city.tz).hhmm}</span>`,
      ].join('');
      item.addEventListener('click', () => this.onPick(city));
      fragment.appendChild(item);
    }
    this.el.list.appendChild(fragment);
  }

  private showUnknown(name: string): void {
    this.lastShown = null;
    this.el.card.hidden = false;
    this.el.list.hidden = true;
    this.el.cardTime.hidden = false;
    this.el.cardMeta.hidden = false;
    this.el.cardCountry.textContent = name;
    this.el.cardCapital.textContent = '——';
    this.el.cardTime.textContent = '暂无数据';
    this.el.cardMeta.textContent = '该地区没有内置的时区数据';
    this.el.cardNote.hidden = false;
    this.el.cardNote.textContent = '暂未收录，敬请期待';
  }
}

/* ── mini 地球 ────────────────────────────────────────── */

export interface MiniGlobeHandle {
  applyTheme(): void;
  pause(): void;
  resume(): void;
}

export function createMiniGlobe(container: HTMLElement): MiniGlobeHandle {
  const view = new GlobeView(container, {
    interactive: false,
    autoRotate: true,
    rotateSpeed: 0.8,
  });
  view.lookAtLatLng(DEFAULT_LAT, DEFAULT_LNG, 2.4, 0);

  void loadCountries()
    .then(data => view.setEarth(data))
    .catch((error: unknown) => {
      console.error('mini globe 数据加载失败', error);
    });

  return {
    applyTheme: () => view.applyTheme(),
    pause: () => view.stop(),
    resume: () => view.start(),
  };
}
