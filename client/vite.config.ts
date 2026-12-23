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
  },
});
