const STAGGER = 90; // ms between things that come into view together
const DRYING = 250; // ms without new ink before the paper counts as dry

// Takes the ink off everything marked with .js-ink, and lets it soak back into the paper
// as each part scrolls into view. The paper is .is-dry while no ink is soaking in.
export function inkOn(paper: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    paper.classList.add('is-dry');
    return;
  }
  const parts = paper.querySelectorAll<HTMLElement>('.js-ink');

  let drying = 0;
  const wet = () => {
    clearTimeout(drying);
    paper.classList.remove('is-dry');
  };
  const dry = () => {
    clearTimeout(drying);
    if (!paper.querySelector('.is-inking')) drying = window.setTimeout(() => paper.classList.add('is-dry'), DRYING);
  };

  // The top margin is huge, so that whatever was jumped past gets its ink too.
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
      observer.unobserve(target);
      wet();
      const part = target as HTMLElement;
      part.style.setProperty('--wait', `${i * STAGGER}ms`);
      part.classList.replace('is-blank', 'is-inking');
      part.addEventListener('animationend', (event) => {
        if (event.target !== part) return; // a part inside it
        part.classList.remove('is-inking');
        dry();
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
