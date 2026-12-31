// Closes the phone book, then flips it open once its cover is well in view.
export function flipOpen(book: HTMLElement) {
  const cover = book.querySelector('.js-directory-cover');
  const last = book.querySelector('.js-directory-last');
  if (!cover || !last || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  book.classList.add('is-closed');
  // The top margin is huge, so that jumping past the book opens it too.
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    book.classList.add('is-opening');
  }, { rootMargin: '100000px 0px -60% 0px' });
  observer.observe(cover);

  // The last page lies flat: back to the normal layout, where the text is at its sharpest.
  last.addEventListener('animationend', (event) => {
    if (event.target === last) book.classList.remove('is-closed', 'is-opening');
  });
}
