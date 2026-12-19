/**
 * `@mapconductor/astro-sdk/integration`: add to astro.config.
 *
 * ```js
 * import mapconductor from '@mapconductor/astro-sdk/integration';
 * export default defineConfig({ integrations: [mapconductor()] });
 * ```
 *
 * Serves js-sdk-core's tile service worker at /tile-sw.js. Without it, what is
 * drawn as tiles (many markers, polylines, circles) is silently not drawn.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

const SW_PATH = '/tile-sw.js';

function tileServiceWorkerFile(): string {
  const require = createRequire(import.meta.url);
  return join(dirname(require.resolve('@mapconductor/js-sdk-core')), 'tile-sw.js');
}

export default function mapconductor(): AstroIntegration {
  return {
    name: '@mapconductor/astro-sdk',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(SW_PATH, async (_req, res) => {
          res.setHeader('Content-Type', 'text/javascript');
          res.end(await readFile(tileServiceWorkerFile()));
        });
      },
      'astro:build:done': async ({ dir }) => {
        await writeFile(join(fileURLToPath(dir), SW_PATH.slice(1)), await readFile(tileServiceWorkerFile()));
      },
    },
  };
}
