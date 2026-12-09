// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://soplalebeche.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Solo crónicas y páginas fijas: fuera etiquetas, categorías y la página de gracias
      filter: (page) =>
        !page.includes('/historias/etiqueta/') &&
        !page.includes('/historias/categoria/') &&
        !page.includes('/gracias'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()]
  }
});
