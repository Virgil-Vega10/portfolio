# Portfolio

Static portfolio site: Astro builds it, Tina edits the content, CSS follows BEM and ITCSS.
Use the `bem` and `itcss` skills for markup and styles.

- **Staging:** GitHub Pages, deployed from `main` by `.github/workflows/deploy-staging.yml`. Set to noindex.
- **Production:** cPanel on hosting.com. Not set up yet.
- **This repo is public.** Never commit passwords, tokens, `.env` files or private client work.

## Commands

- `npm run dev`: site only
- `npm run edit`: site plus the Tina editor at http://localhost:4321/admin/index.html
- `npm run build`: output in `dist/`

## Conventions

- Page text is in `src/content/settings/site.json`; its fields are defined in `tina/config.ts`.
- Staging runs under `/portfolio/`, so internal links and images must include `import.meta.env.BASE_URL`.
- The page is a "Hello world" placeholder. Don't invent facts about the owner or their work.
