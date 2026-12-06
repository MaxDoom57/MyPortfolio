import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://sandaruwanrathnayaka.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      changefreq: 'monthly',
      lastmod: new Date(),
      serialize(item) {
        const url = item.url.replace(/\/$/, '');
        if (url === 'https://sandaruwanrathnayaka.com') item.priority = 1.0;
        else if (/\/(projects|expertise|about|experience|education)$/.test(url)) item.priority = 0.9;
        else item.priority = 0.7;
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: { theme: 'dark-plus' },
  },
  // In `npm run dev`, forward the contact form to the local mailer (server/contact-mailer).
  // In production Nginx does the same (see DEPLOY.md).
  vite: {
    server: {
      proxy: { '/api': 'http://127.0.0.1:8787' },
    },
  },
});
