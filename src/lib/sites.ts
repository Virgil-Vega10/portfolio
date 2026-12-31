// The websites and blogs from the CMS that have a screenshot.
export interface Site { name: string; url: string; image: string; designer?: string }

const files = import.meta.glob<Partial<Site>>('../content/sites/*.json', { eager: true, import: 'default' });
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const sites = Object.values(files)
  .filter((site): site is Site => Boolean(site.image))
  .map((site) => ({ ...site, image: base + site.image }));
