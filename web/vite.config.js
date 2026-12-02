import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  define: {
    __ASSET_BUILD_ID__: JSON.stringify(Date.now().toString(36)),
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
  preview: {
    headers: {
      'Cache-Control': 'no-store',
    },
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const norm = id.replace(/\\/g, '/');
          if (norm.includes('node_modules/three/examples/')) return 'three-addons';
          if (norm.includes('node_modules/three/')) return 'three-core';
        },
      },
    },
  },
});
