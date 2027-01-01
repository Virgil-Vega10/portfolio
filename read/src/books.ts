import { chaptersOf } from './chapters';

// amazon: where to go on reading after the last chapter here. readHere: its first chapter on this site.
export interface Book { id: string; title: string; cover: string; url?: string; amazon?: string; readHere?: string; synopsis?: string; spine: string; ink: string; order?: number }

const files = import.meta.glob<Omit<Book, 'id'>>('./content/books/*.json', { eager: true, import: 'default' });
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const books = Object.entries(files)
  .map(([path, book]) => ({ ...book, id: path.split('/').pop()!.replace('.json', '') }))
  .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.title.localeCompare(b.title))
  .map((book) => ({ ...book, cover: base + book.cover, readHere: chaptersOf(book.id)[0]?.url }));
