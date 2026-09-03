// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import svelte from '@astrojs/svelte';
import mdx from '@astrojs/mdx';
import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://2064.team',

  vite: {
    plugins: [tailwindcss()]
  },

  integrations: [svelte(), mdx()],
  adapter: vercel({
    webAnalytics: { enabled: false }
  })
});
