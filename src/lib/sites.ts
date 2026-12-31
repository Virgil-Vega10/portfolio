// The websites and blogs from the CMS that have a screenshot, by their position. Those
// without one come last.
export interface Site { name: string; url: string; image: string; designer?: string; order?: number }

const files = import.meta.glob<Partial<Site>>('../content/sites/*.json', { eager: true, import: 'default' });
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const sites = Object.values(files)
  .filter((site): site is Site => Boolean(site.image))
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.name.localeCompare(b.name))
  .map((site) => ({ ...site, image: base + site.image }));
