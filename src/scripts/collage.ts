// Shuffles the scraps of the collage when it comes into view, then settles each letter
// on its plain typeface, left to right. With reduced motion only the plain word shows.
const SCRAPS = 12; // c-collage__paper--1 and up, in collage.css
const SHUFFLE = 3200;
const TICK = 110;
const SETTLE = 260;

export function enableCollage(collage: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const letters = [...collage.querySelectorAll<HTMLElement>('.js-collage-letter')];
  const papers = letters.map((letter) => letter.querySelector<HTMLElement>('.js-collage-paper')!);
  const current = letters.map(() => 0);

  /** Gives a letter a scrap that no letter has right now. */
  const swap = (index: number) => {
    const free = Array.from({ length: SCRAPS }, (_, scrap) => scrap + 1).filter((scrap) => !current.includes(scrap));
    const next = free[Math.floor(Math.random() * free.length)];
    papers[index].classList.remove(`c-collage__paper--${current[index]}`);
    papers[index].classList.add(`c-collage__paper--${next}`);
    papers[index].style.setProperty('--turn', `${Math.random() * 16 - 8}deg`);
    papers[index].style.setProperty('--nudge', `${Math.random() * 0.12 - 0.06}em`);
    current[index] = next;
  };
  letters.forEach((_, index) => swap(index));
  collage.classList.add('is-shuffling');

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const start = performance.now();
    let turn = 0;
    const timer = setInterval(() => {
      const settled = Math.floor((performance.now() - start - SHUFFLE) / SETTLE);
      letters.forEach((letter, index) => {
        if (index <= settled) letter.classList.add('is-settled');
        // A third of the letters change on each tick, so the word never holds still.
        else if ((index + turn) % 3 === 0) swap(index);
      });
      turn += 1;
      if (settled >= letters.length - 1) clearInterval(timer);
    }, TICK);
  }, { threshold: 0.8 });
  observer.observe(collage);
}
