# 时序 · CHRONO

一个以「时间」为主角的单页应用：亮色方格纸风格、无圆角；主时钟 + 一排可悬停倾斜的城市方格；右下角是一块会自转的线框地球。点击城市方格会打开地球、画一条 3D 弧线飞过去、放大地球，然后回到主页面并把整页切换到那个城市的时区。

**在线体验：[https://hielo19.github.io/time-page/](https://hielo19.github.io/time-page/)** —— 可以直接安装到桌面，断网也能用。

**当前版本：v0.1.1**

## 功能

### 已实现

- **主时钟**：大号当前时间、日期、时区与 UTC 偏移
- **城市方格**：随机抽 8 个城市（每 10 分钟自动轮换，也可点「换一批」），悬停时 3D 倾斜、下沉侧亮起白色边线
- **方格信息**：与当前城市的时差、当地昼夜、跨日提示（明日 / 昨日）
- **线框地球**：国家边界 + 经纬网，可拖拽旋转、滚轮缩放，点击国家选择时间
- **多时区国家**：美国、俄罗斯、澳大利亚、加拿大、巴西、墨西哥、印度尼西亚、西班牙、葡萄牙、智利、新西兰，点击后在卡片里列出全部城市
- **切换动画**：从当前城市画弧线飞到目标城市，地球放大后回到主页并整页切换（「回到本地」也走同一套动画）
- **搜索**：按 `/` 打开，支持国家与城市名
- **URL 状态**：`?city=jp` / `?city=us-honolulu`，刷新保持、可直接分享
- **全屏时钟**：点击空白进入，`Esc` 或再点返回
- **昼 / 夜**：跟随系统，可手动切换，切换时以斜线擦除动画过渡
- **日出日落**：当前城市与方格悬停提示里显示当天日出 / 日落
- **太阳轨迹**：页面右侧用弧线画出当天太阳高度变化、当前太阳位置，以及距日出 / 日落的倒计时（极昼 / 极夜会单独标注）
- **PWA**：可安装、离线可用，新版本就绪时提示刷新
- **操作提示**：左下角「?」查看快捷键与操作说明

### 待开发

- **昼夜图**：在地球上绘制晨昏线，直观看到各地昼夜
- **星图**：星空背景与星座
- 多时区城市列表默认折叠，需要时再展开
- 补充更多国家的城市数据（南美、非洲等）
- 收藏城市与排序
- 12 / 24 小时制切换
- 搜索别名（如「夏威夷 / 檀香山」）
- 地球地轴倾斜 23.5° 的视觉
- 更多主题与桌面小组件

## 交互

- 点方格、搜索或地球选国家：切换城市，带地球弧线动画
- 点击空白：进入全屏时钟，`Esc` 或再点任意处返回
- `/` 搜索，`?` 查看操作提示

## 快速开始

建议使用 Node.js 22.18+ 或 24 和 pnpm 11。测试使用 Node.js 内置测试运行器，模拟浏览器事件、缓存和 WebGL 输出。

```bash
pnpm install
pnpm dev
```

构建与预览：

```bash
pnpm test
pnpm build
pnpm preview
```

产物在 `dist/`，可直接部署到 GitHub Pages / Vercel / Netlify 等静态托管。

## 目录结构

```
time-page/
├── index.html                 # 页面骨架
├── src/
│   ├── main.ts                # 状态、渲染、倾斜悬停、动画序列、事件
│   ├── clock.ts               # 时区格式化、日出日落、整秒循环
│   ├── globe.ts               # 线框地球（主地球 + 右下角 mini 地球）
│   ├── style.css              # 亮色方格风格样式
│   └── data/cities.ts         # 国家 / 城市 / 时区 / 坐标 / 时区映射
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

## 数据说明

- 增删国家或改首都/时区/坐标：编辑 `src/data/cities.ts` 的 `CAPITALS`。
- 多时区国家的额外城市放在 `EXTRA_CITIES`，合并为 `CITIES` 供搜索、方格与城市列表使用。
- 首页和「回到本地」按系统时区自动确认本地：优先取该时区的代表城市（如纽约、珀斯），没有时用「时区 → 国家 → 首都」，仍没有则按浏览器语言的地区兜底。
- 只有一个选项的地区按整个地区判断本地。例如在中国选择北京，或打开 `?city=cn`，都会保留本地状态，不显示「回到本地」。提供多个城市选项的地区仍可分别切换。
- 不做设备定位：页面不会请求定位权限，显示的地区与时间只由系统时区（及浏览器语言兜底）决定。
- 时区一律用 IANA 名称（如 `Asia/Shanghai`），不要写 `UTC+8`，否则夏令时会出错。

## 刷新静态素材

```bash
node scripts/prepare-data.mjs
```

脚本从 jsDelivr 拉取 world-atlas 的国家 TopoJSON 转成 GeoJSON。
PWA 图标用 Pillow 生成：`python scripts/generate-icons.py`。

## 实现要点

- 时间用 `requestAnimationFrame` 按整秒对齐刷新，不用 `setInterval`，避免累积漂移。
- 地球模块和 Three.js 按需加载，大小地球共用边界几何与主题贴图。
- 地球用 three.js 直接绘制（球体 + 经纬网 + 国家边界线），点击拾取用射线与球体求交后反解经纬度。
- 主题通过 `html[data-theme]` + CSS 变量切换，首屏用内联脚本提前定色避免白闪。
- 日出日落根据当地日期及事件发生时的时区，按 [NOAA 太阳位置公式](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) 估算，含均时差和折射修正，未计地形和海拔。
- 地图区域采用代表城市或科考站，坐标和时区参考 [IANA tzdb](https://data.iana.org/time-zones/tzdb/zone.tab)。南极洲显示麦克默多站的时间。

## 环境说明

`pnpm-workspace.yaml` 中是本项目对近期 pnpm 的必要配置：

- `allowBuilds.esbuild: false`：pnpm 11 起构建脚本需要在 `allowBuilds` 中显式声明；esbuild 的 postinstall 只是校验二进制，运行时由 `@esbuild/win32-x64`（或对应平台包）提供，因此跳过。
- `nodeLinker: hoisted`：Windows 上 pnpm 的 junction 在部分环境无法被 Node 正确解析，改用提升式布局。
- `minimumReleaseAge: 0`：关闭新发布包的使用时长门槛。
