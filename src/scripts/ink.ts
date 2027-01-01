const STAGGER = 90; // ms between things that come into view together

// Takes the ink off everything marked with .js-ink, and lets it soak back into the paper
// as each part scrolls into view.
export function inkOn(paper: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const parts = paper.querySelectorAll<HTMLElement>('.js-ink');

  // The top margin is huge, so that whatever was jumped past gets its ink too.
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
      observer.unobserve(target);
      const part = target as HTMLElement;
      part.style.setProperty('--wait', `${i * STAGGER}ms`);
      part.classList.replace('is-blank', 'is-inking');
      part.addEventListener('animationend', (event) => {
        if (event.target === part) part.classList.remove('is-inking'); // and not a part inside it
      });
    });
  }, { rootMargin: '100000px 0px -8% 0px' });

  parts.forEach((part, i) => {
    part.classList.add('is-blank');
    // Every part gets its blots in other places.
    part.style.setProperty('--blot', `${(i * 37) % 60}%`);
    observer.observe(part);
  });
}
