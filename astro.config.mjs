import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/config.ts';

export default defineConfig({
  site: SITE,
  trailingSlash: 'ignore',
  // One page: its styles travel with it, so the first paint waits for nothing else.
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // Scripts stay files, because the security header allows no inline script.
    build: { assetsInlineLimit: 0 },
  },
});
