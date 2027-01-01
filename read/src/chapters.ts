// The chapters that can be read here: src/content/chapters/<book>/<number>.md
import type { MarkdownInstance } from 'astro';

interface Fields { number: number; title: string; image: string; alt: string }
const files = import.meta.glob<MarkdownInstance<Fields>>('./content/chapters/*/*.md', { eager: true });
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const chapters = Object.entries(files)
  .map(([path, { frontmatter, Content }]) => {
    const { number, title, image, alt } = frontmatter;
    const book = path.split('/').at(-2)!;
    return { book, number, title, alt, Content, image: base + image, still: base + image.replace('.gif', '-still.webp'), url: `${base}/${book}/chapter-${number}/` };
  })
  .sort((a, b) => a.number - b.number);

export const chaptersOf = (book: string) => chapters.filter((chapter) => chapter.book === book);
