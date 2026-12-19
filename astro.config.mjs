import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

export default defineConfig({
  site: 'https://baksuls.com',
  output: 'static',
  integrations: [sitemap({
    // Use the editorial date in the rendered article, never the deployment time.
    serialize(item) {
      const path = new URL(item.url).pathname;
      if (/^\/(en\/)?blog\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(path)) {
        const html = readFileSync(new URL('./dist' + path + 'index.html', import.meta.url), 'utf8');
        const date = html.match(/property="article:modified_time" content="([^"]+)"/)?.[1];
        if (date) item.lastmod = date;
      }
      return item;
    },
    i18n: {
      defaultLocale: 'ko',
      locales: {
        ko: 'ko',
        en: 'en',
      },
    },
  })],
  build: {
    format: 'directory'
  }
});
