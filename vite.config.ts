import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

declare const process: { env: Record<string, string | undefined> };
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icons/icon-192.svg', 'icons/icon-512.svg'],
      workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,json}'], navigateFallback: `${base}index.html`, cleanupOutdatedCaches: true, clientsClaim: true, skipWaiting: false },
      manifest: {
        name: 'Sankalp', short_name: 'Sankalp', start_url: base, scope: base, display: 'standalone', orientation: 'portrait-primary',
        background_color: '#F5F0FC', theme_color: '#7654B5', description: 'Sankalp - Be Better Than Yesterday. Personal planning and execution tracking.',
        icons: [{ src: `${base}icons/icon-192.svg`, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' }, { src: `${base}icons/icon-512.svg`, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }]
      }
    })
  ]
});
