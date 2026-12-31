import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const BUILD_ID = process.env.NODE_ENV === 'production' || process.argv.includes('build')
  ? Date.now().toString(36)
  : 'dev';

function emitPwaVersionManifest(buildId) {
  return {
    name: 'haraya-pwa-version-manifest',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(outDir)) return;
      fs.writeFileSync(
        path.join(outDir, 'version.json'),
        JSON.stringify({ buildId, builtAt: new Date().toISOString() }, null, 2),
        'utf8'
      );
    }
  };
}

export default defineConfig({
  define: {
    __HARAYA_APP_BUILD_ID__: JSON.stringify(BUILD_ID)
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,woff2}'],
        globIgnores: ['version.json'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/version\.json$/],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname === '/version.json' || url.pathname.startsWith('/api/'),
            handler: 'NetworkOnly'
          }
        ]
      }
    }),
    emitPwaVersionManifest(BUILD_ID)
  ],
  server: {
    port: 5173,
    host: true
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js'
  }
});
