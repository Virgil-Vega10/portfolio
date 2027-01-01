import { defineConfig } from 'astro/config';

// The games site, fun.virgilv.com. It shares the components and styles of the portfolio.
export default defineConfig({
  srcDir: './fun/src',
  publicDir: './fun/public',
  outDir: './dist-fun',
  cacheDir: './node_modules/.astro-fun',
  site: process.env.SITE_URL || 'http://localhost:4323',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
});
