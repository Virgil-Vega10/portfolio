import { defineConfig } from 'astro/config';

// Staging sets SITE_URL and BASE_PATH in its workflow. Locally and in
// production the site lives at the root of its domain.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
});
