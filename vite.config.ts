import { readdir, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';

const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as { version: string };

/**
 * 构建结束后生成 sw-manifest.json（列出 dist 下的所有文件），
 * 供 Service Worker 在 install 阶段一次性预缓存，保证离线可用。
 */
function serviceWorkerManifest(): Plugin {
  return {
    name: 'service-worker-manifest',
    apply: 'build',
    async closeBundle() {
      const outDir = resolve(process.cwd(), 'dist');
      const files: string[] = [];

      const walk = async (dir: string): Promise<void> => {
        const entries = await readdir(dir, { withFileTypes: true });
        for (const entry of entries) {
          const full = join(dir, entry.name);
          if (entry.isDirectory()) {
            await walk(full);
          } else {
            files.push('/' + relative(outDir, full).replace(/\\/g, '/'));
          }
        }
      };

      await walk(outDir);
      const urls = files.filter((file) => !file.endsWith('sw.js') && !file.endsWith('sw-manifest.json'));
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
  plugins: [serviceWorkerManifest()],
});
