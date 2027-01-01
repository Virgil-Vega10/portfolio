import { defineConfig } from 'astro/config';

// The books site, read.virgilv.com. It shares the components and styles of the portfolio.
export default defineConfig({
  srcDir: './read/src',
  publicDir: './read/public',
  outDir: './dist-read',
  cacheDir: './node_modules/.astro-read',
  site: process.env.SITE_URL || 'http://localhost:4322',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
});
