/**
 * 准备静态资源：把国家边界（TopoJSON）转成 GeoJSON。
 * 只在开发/构建前运行一次，产物落在 public/data/ 下。
 *
 * 用法：node scripts/prepare-data.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, '..', 'public');

const TOPO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
const RETRIES = 3;

async function download(url) {
  for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === RETRIES) throw err;
      console.warn(`重试 ${attempt}/${RETRIES - 1}：${url}（${err.message}）`);
    }
  }
  throw new Error('unreachable');
}

async function main() {
  await mkdir(join(publicDir, 'data'), { recursive: true });

  const topo = await download(TOPO_URL);
  const geo = feature(topo, topo.objects.countries);
  await writeFile(join(publicDir, 'data', 'countries.geojson'), JSON.stringify(geo));
  console.log(`countries.geojson：${geo.features.length} 个国家`);
}

main().catch((err) => {
  console.error('资源准备失败：', err);
  process.exitCode = 1;
});
