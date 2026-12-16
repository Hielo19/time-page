import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as { version: string };

/** 为所有产物（含地图、图标和 worker）生成稳定版本号。 */
function serviceWorkerManifest(): Plugin {
  return {
    name: 'service-worker-manifest',
    apply: 'build',
    async writeBundle(options) {
      const outDir = resolve(options.dir ?? 'dist');
      const files: string[] = [];

      const walk = async (dir: string): Promise<void> => {
        const entries = await readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
          const full = join(dir, entry.name);
          if (entry.isDirectory()) {
            await walk(full);
          } else {
            files.push(relative(outDir, full).replace(/\\/g, '/'));
          }
        }
      };

      await walk(outDir);
      const urls = files.filter(file => file !== 'sw.js' && file !== 'sw-manifest.json').sort();
      const workerPath = join(outDir, 'sw.js');
      const source = await readFile(workerPath, 'utf8');
      const hash = createHash('sha256').update(source);
      const digests = await Promise.all(urls.map(async file =>
        createHash('sha256').update(await readFile(join(outDir, file))).digest('hex')
      ));
      hash.update(JSON.stringify([urls, digests]));
      const worker = source.replace('__BUILD_HASH__', hash.digest('hex').slice(0, 20))
        .replace('/* __PRECACHE_FILES__ */ []', JSON.stringify(urls));
      await writeFile(workerPath, worker);
      await writeFile(join(outDir, 'sw-manifest.json'), JSON.stringify(urls, null, 2));
    },
  };
}

export default defineConfig({
  // GitHub Pages 项目页部署在 /time-page/ 下；本地构建保持根路径
  base: process.env.GITHUB_ACTIONS ? '/time-page/' : '/',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          if (id.endsWith('/three/build/three.module.js')) return 'three-renderer';
        },
      },
    },
  },
  plugins: [serviceWorkerManifest()],
});
