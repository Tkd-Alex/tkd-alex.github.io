import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://alessandromaggio.it',
  integrations: [sitemap()],
  // Keep the newline between text and links as a space.
  compressHTML: false,
  markdown: {
    shikiConfig: { theme: 'github-dark-default', wrap: false },
  },
});
