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
    plugins: [tailwindcss()],
    // Both `lucide-svelte` and `@frc2064/ui` ship raw, uncompiled `.svelte`
    // source (their package.json `exports` point straight at `.svelte`
    // files for consumers to compile). Astro's static build renders pages
    // in a dedicated "prerender" Vite Environment that does not inherit the
    // classic `ssr.noExternal` for that purpose -- only the shared
    // top-level `resolve.noExternal` reaches it. Without this, the built
    // output keeps bare `import ... from 'lucide-svelte'` /
    // `'@frc2064/ui'` specifiers, and plain Node then fails prerendering
    // with `ERR_UNKNOWN_FILE_EXTENSION` trying to load a `.svelte` file
    // directly.
    resolve: {
      noExternal: ['lucide-svelte', '@frc2064/ui']
    }
  },

  integrations: [svelte(), mdx()],
  adapter: vercel({
    webAnalytics: { enabled: false }
  })
});
