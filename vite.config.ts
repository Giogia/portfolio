import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const SPA_ROUTE_OVERRIDES = new Set([
  '/portfolio/design-system',
  '/portfolio/design-system/',
  '/design-system',
  '/design-system/',
  '/portfolio/tiles',
  '/portfolio/tiles/',
  '/tiles',
  '/tiles/',
]);

function spaDesignSystemFallback(): Plugin {
  return {
    name: 'spa-design-system-fallback',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const httpReq = req as {
          url?: string;
          method?: string;
          headers?: { accept?: string };
        };
        const pathname = (httpReq.url ?? '').split('?')[0];
        if (
          httpReq.method === 'GET' &&
          SPA_ROUTE_OVERRIDES.has(pathname) &&
          httpReq.headers?.accept?.includes('text/html')
        ) {
          httpReq.url = '/portfolio/index.html';
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: '/portfolio/',
  plugins: [spaDesignSystemFallback(), react()],
  server: {
    port: 8080,
    strictPort: true,
  },
  preview: {
    port: 8080,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (
            id.includes('/src/components/bricks/icons/') ||
            id.includes('/src/components/bricks/brickDescriptions.ts')
          ) {
            return 'brick-icons';
          }
        },
      },
    },
  },
});
