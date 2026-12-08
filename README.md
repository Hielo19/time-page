# 时间页 · 世界时钟

一个以「时间」为主角的单页 Web 应用。亮色方格纸风格、无圆角；主时钟 + 一排可悬停倾斜的城市方格；
右下角是一块会自转的线框地球。点击城市方格会打开地球、画一条 3D 弧线飞过去、放大地球，
然后回到主页面并把整页切换到那个城市的时区。

技术栈：**Vite + TypeScript + three.js**，无后端，纯静态，支持 PWA 安装与离线。

## 交互

- **主页面**：大号当前时间（默认本地），下方是随机抽取的 8 个国家方格（一行，每秒刷新），每 10 分钟自动换一批，点「换一批」也可手动刷新。
- **悬停方格**：方格浮起并跟着鼠标倾斜——鼠标靠近的一侧下沉、对侧翘起，下沉侧的边缘亮起白色细线。
- **点击城市方格**：打开地球 → 从当前城市画弧线飞向目标 → 地球逐渐放大 → 回到主页面，整页切换为该城市时间。
- **点击右下角地球方格**：打开地球（不自转、可拖拽），点击任意国家 → **直接关闭地球**，整页切换为该国家首都时间；多时区国家（美国、俄罗斯、澳大利亚、加拿大、巴西、墨西哥、印度尼西亚、西班牙、葡萄牙、智利、新西兰）会在卡片里列出该国的全部城市，点哪行切哪行。
- **方格副行**：显示与当前显示城市的时差（`+2h` / `−13h` / `同时`）、当地昼夜（空心方块 = 白天，实心 = 夜晚）与跨日提示（`明日` / `昨日`）。
- **搜索**：按 `/` 打开搜索框，输入国家或首都名，↑/↓ 选择、Enter 确认，走同一条地球弧线动画切换。
- **URL 状态**：当前城市同步到 `?city=jp`，刷新保持、链接可直接分享；本地时区不带参数。
- **回到本地**：切换到其它城市后，页头出现「回到本地」。
- **点击空白**：全屏时钟（只留时间与日期），再点任意处或按 Esc 返回。
- **主题**：页头「暗色 / 亮色」按钮切换（带交叉淡入过渡），选择存 `localStorage`；未手动选择时跟随系统 `prefers-color-scheme`。
- **操作提示**：左下角「?」按钮展开快捷键与操作说明，点击别处或 Esc 收起。
- **搜索**：按 `/` 打开搜索框（带淡入 / 下滑入场动画），输入国家或城市名，↑/↓ 选择、Enter 确认。
- **日出日落**：当前城市显示在 hero 副标题，每个方格悬停时在提示里显示当天日出 / 日落（简化模型，误差约 ±15 分钟）。
- **PWA 更新提示**：新版本 Service Worker 就绪时，页面底部出现「新版本已就绪 · 刷新」。

## 快速开始

```bash
pnpm install
pnpm dev
```

构建与预览：

```bash
pnpm build
pnpm preview
```

产物在 `dist/`，可直接部署到 GitHub Pages / Vercel / Netlify 等静态托管。

## 目录结构

```
time-page/
├── index.html                 # 页面骨架（主时钟 + 城市方格 + 地球模态 + 全屏时钟）
├── src/
│   ├── main.ts                # 状态、渲染、倾斜悬停、动画序列、事件
│   ├── clock.ts               # 时区格式化 + 整秒对齐的更新循环
│   ├── globe.ts               # 线框地球（主地球 + 右下角 mini 地球）
│   ├── style.css              # 亮色方格风格样式
│   └── data/cities.ts         # 国家 / 首都 / 时区 / 坐标 / 时区→国家映射
├── public/
│   ├── data/countries.geojson # 国家边界（由脚本生成）
│   ├── icons/                 # PWA 图标（由脚本生成）
│   ├── manifest.webmanifest   # PWA 清单
│   ├── sw.js                  # Service Worker
│   └── favicon.svg
├── scripts/
│   ├── prepare-data.mjs       # 下载并转换国家边界
│   └── generate-icons.py      # 生成 PWA 图标
└── pnpm-workspace.yaml        # 包管理器设置（见「环境说明」）
```

## 地球的实现

- 不加载地球贴图、也不依赖 globe.gl：球体、经纬网、国家边界全部用 three.js 直接绘制。
- 球体是浅灰素球（`MeshBasicMaterial`），**陆地只有国家边界线**，海洋只显示经纬网（每 15° 一条）。
- 自转围绕地球的南北极轴（Y 轴），符合地轴方向。
- 点击拾取：射线与球体求交 → 反解经纬度 → 在 GeoJSON 多边形内判断国家。
- 镜头飞行用四元数球面插值 + 缓动；弧线沿大圆抬升，用 `setDrawRange` 逐段画出。
- 主地球与右下角 mini 地球共用同一份国家 GeoJSON（只 fetch 一次）。

## 数据说明

- 增删国家或改首都/时区/坐标：编辑 `src/data/cities.ts` 的 `CAPITALS`。
- 多时区国家的额外城市放在 `EXTRA_CITIES`（美国、俄罗斯、澳大利亚、加拿大、巴西、墨西哥、印尼、西班牙、葡萄牙、智利、新西兰），合并为 `CITIES` 供搜索、方格与城市列表使用。
- 城市方格从全部 `CAPITALS` 中随机抽取 8 个（每次加载随机，当前显示的城市始终保留），每 10 分钟自动轮换一次，也可点「换一批」手动重新抽。
- `TZ_TO_ISO` 把浏览器时区映射到国家；地图上没有时用 `navigator.languages` 的地区兜底。
- 时区一律用 IANA 名称（如 `Asia/Shanghai`），不要写 `UTC+8`，否则夏令时会出错。

## 刷新静态素材

```bash
node scripts/prepare-data.mjs
```

脚本从 jsDelivr 拉取 world-atlas 的国家 TopoJSON 转成 GeoJSON。
PWA 图标用 Pillow 生成：`python scripts/generate-icons.py`。

## 实现要点

- 时间用 `requestAnimationFrame` 按整秒对齐刷新，不用 `setInterval`，避免累积漂移。
- 地球模块 `import()` 懒加载，体积约 550 KB（gzip 约 140 KB）；首屏 JS 约 30 KB，首屏后 900ms 预加载 mini 地球。
- 悬停倾斜用 `perspective + rotateX/rotateY`，白边由 JS 按鼠标所在侧动态点亮（opacity 过渡）。
- 点击与拖拽以 6px 位移阈值区分，避免旋转地球后误触全屏模式。
- 主题通过 `html[data-theme]` + CSS 变量切换，首屏用内联脚本提前定色避免白闪；切换时用 View Transitions 做交叉淡入（浏览器不支持时退回直接切换）；地球与 mini 地球的配色由 `palette()` 随主题刷新。
- 日出日落用太阳赤纬 + 时角公式估算，忽略均时差与地形，误差约 ±15 分钟。
- 无 WebGL 时地球不可用，但页面主体时间信息不受影响。

## PWA

- 构建产物包含 `manifest.webmanifest`、`sw.js` 和 `sw-manifest.json`（构建时由 vite 插件生成资源清单）。
- Service Worker 在 install 阶段预缓存全部产物，离线可完整使用；HTML 用 network-first，静态资源用 cache-first。
- 只在生产构建注册（`import.meta.env.PROD`），开发环境不注册。
- 部署到 HTTPS（或 localhost）后可在浏览器里「安装应用」。

## 已知限制 / 后续可做

- 地球 chunk 约 550 KB（gzip 约 140 KB），主要来自 three.js 核心。
- 日出日落为估算值（忽略均时差与地形），误差约 ±15 分钟。
- 国家数据只覆盖内置首都列表；未收录国家点击后提示到 `cities.ts` 补充。
- 位置来自时区推断，不请求浏览器定位。
- 可继续做：收藏排序、地球地轴倾斜 23.5° 的视觉、深色主题。

## 环境说明

`pnpm-workspace.yaml` 中是本项目对近期 pnpm 的必要配置：

- `allowBuilds.esbuild: false`：pnpm 11 起构建脚本需要在 `allowBuilds` 中显式声明；
  esbuild 的 postinstall 只是校验二进制，运行时由 `@esbuild/win32-x64`（或对应平台包）提供，因此跳过。
- `nodeLinker: hoisted`：Windows 上 pnpm 的 junction 在部分环境无法被 Node 正确解析，改用提升式布局。
- `minimumReleaseAge: 0`：关闭新发布包的使用时长门槛。
