import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'fonts/*.ttf',
        'textures/mc/*.png',
        'sounds/*.ogg',
      ],
      manifest: {
        name: 'HitungFee — Kalkulator Harga Proyek',
        short_name: 'HitungFee',
        description: 'Kalkulator estimasi harga proyek freelance dengan ringkasan penawaran WA & PDF.',
        theme_color: '#242424',
        background_color: '#1A1A1A',
        display: 'standalone',
        lang: 'id',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,ttf,ogg,svg,ico}'],
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'node',
  },
});
