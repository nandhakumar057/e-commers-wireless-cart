import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        // Port 5000 is occupied by macOS Control Center on this machine → API runs on 5002 (see server/.env PORT)
        target: 'http://localhost:5002',
        changeOrigin: true,
      },
    },
  },
});
