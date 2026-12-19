import { defineConfig } from 'astro/config';
import mapconductor from '@mapconductor/astro-sdk/integration';

export default defineConfig({
  integrations: [mapconductor()],
  // The React / Vue examples' redirects (appRouting / router.ts).
  redirects: {
    '/': '/hello-map/en',
    '/hello-map': '/hello-map/en',
    '/camera-sync': '/camera-sync/en',
    '/maplibre': '/hello-map/en',
  },
});
