// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import svelte from '@astrojs/svelte';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://durrantguitars.com',

  // Pages are static; only /keystatic and its API run on the server.
  adapter: vercel(),

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [
    svelte(),
    react({ include: ['**/keystatic/**'] }),
    markdoc(),
    keystatic(),
  ]
});