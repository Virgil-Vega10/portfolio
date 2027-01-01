// When the collage comes into view, each letter switches scraps a few times on its own
// timing, then settles on its plain typeface. With reduced motion only the plain word shows.
const SCRAPS = 12; // c-collage__paper--1 and up, in collage.css
const SWITCHES = 5;
const HOLD = [190, 490]; // shortest and longest time a scrap stays, in ms
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

  const hold = () => wait(HOLD[0] + Math.random() * (HOLD[1] - HOLD[0]));
  const play = async (letter: HTMLElement, index: number) => {
    for (let count = 0; count < SWITCHES; count += 1) {
      await hold();
      swap(index);
    }
    await hold();
    letter.classList.add('is-settled');
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    letters.forEach(play);
  }, { threshold: 0.8 });
  observer.observe(collage);
}
