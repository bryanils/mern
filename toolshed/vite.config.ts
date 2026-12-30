import { defineConfig } from 'vite';
import ports from '../ports.json' with { type: 'json' };

// `bun dev` shows this page at /toolshed on the one address you open.
export default defineConfig({
  root: 'web',
  base: '/toolshed/',
  server: {
    port: ports.shopPage,
    strictPort: true,
    hmr: { host: 'localhost', clientPort: ports.shopPage },
    proxy: { '/api/': `http://127.0.0.1:${ports.shopApi}` },
  },
});
