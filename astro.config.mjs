// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import svelte from '@astrojs/svelte';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

// Pages hidden from the menu (the blog, for now) stay out of the sitemap too
/** @type {{ links: { href: string, isVisible: boolean }[] }} */
const { links } = JSON.parse(readFileSync(new URL('./src/content/navLinks.json', import.meta.url), 'utf8'));
const unlisted = ['/thank-you', '/keystatic', ...links.filter((l) => !l.isVisible).map((l) => l.href)];

// https://astro.build/config
export default defineConfig({
  site: 'https://www.durrantguitars.com',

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
    sitemap({
      filter: (page) => !unlisted.some((path) => `${new URL(page).pathname}/`.startsWith(`${path}/`)),
    }),
  ]
});