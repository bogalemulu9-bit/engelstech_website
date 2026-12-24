import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the website runs on :5173 and forwards /api calls to the Express API on :4000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:4000' },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Warn when any chunk exceeds 500 kB (gzipped target is well below this).
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        // Separate vendor chunks so the browser can cache them independently.
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
