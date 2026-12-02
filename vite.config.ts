import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/ukelele-learning/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'UkeQuest — Aprende Ukelele',
        short_name: 'UkeQuest',
        description:
          'App interactiva para aprender ukelele soprano: afinador, acordes, rasgueos, punteos y canciones.',
        theme_color: '#D96B27',
        background_color: '#FDFBF7',
        display: 'standalone',
        lang: 'es',
        start_url: '/ukelele-learning/',
        scope: '/ukelele-learning/',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
