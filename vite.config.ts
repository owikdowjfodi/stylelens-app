import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) return 'react';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          if (
            id.includes('src/data/catalog/framing') ||
            id.includes('src/data/catalog/camera_move') ||
            id.includes('src/data/catalog/cinema_edit')
          ) {
            return 'catalog-cinema';
          }
          if (
            id.includes('src/data/catalog/web_') ||
            id.includes('src/data/catalog/typography')
          ) {
            return 'catalog-web';
          }
          if (id.includes('src/data/catalog/')) return 'catalog-optics';
        },
      },
    },
  },
});
