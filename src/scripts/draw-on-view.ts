/** Waits with a section's entrance, like the drawing of its title, until it is in view. */
export function drawOnView(section: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  section.classList.add('is-waiting');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    section.classList.replace('is-waiting', 'is-playing');
  }, { threshold: 0.3 }).observe(section);
}
