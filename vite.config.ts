import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Everything the app needs to run without internet. The old .woff font is only for ancient browsers. */
const OFFLINE = /\.(html|js|css|woff2|wav|mp3|json|webmanifest)$|^icons\/icon-192\.png$|^(planet|space)\/.*\.webp$/;

/** Writes sw.js, which keeps the finished build on the device. */
function offline(): Plugin {
  let outDir = 'dist';
  return {
    name: 'planet-of-tots-offline',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const files: Record<string, string> = {};
      for (const entry of readdirSync(outDir, { recursive: true }) as string[]) {
        const path = entry.replace(/\\/g, '/');
        if (path === 'sw.js' || !OFFLINE.test(path)) continue;
        files[path] = createHash('sha256').update(readFileSync(join(outDir, entry))).digest('hex').slice(0, 10);
      }
      const worker = readFileSync('scripts/service-worker.js', 'utf8');
      writeFileSync(join(outDir, 'sw.js'), worker.replace('__FILES__', JSON.stringify(files, null, 1)));
    },
  };
}

export default defineConfig({
  plugins: [react(), offline()],
  // Relative asset paths, so the same build works at a domain root and under
  // a sub-path such as GitHub Pages' https://<user>.github.io/<repo>/.
  base: './',
  server: { port: 5173 },
});
