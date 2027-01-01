import Lenis from 'lenis';

let lenis: Lenis | undefined;

// The mouse wheel glides instead of jumping, and so do links to a place on the page.
// Touch screens keep their own scrolling, which is smooth already.
export function smoothScroll(): void {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) lenis = new Lenis({ autoRaf: true, lerp: 0.1 });

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const target = link && (link.hash ? document.getElementById(link.hash.slice(1)) : document.body);
    if (!link || !target) return;
    event.preventDefault();
    history.pushState(null, '', link.hash || location.pathname + location.search);
    glideTo(placeOf(target));
  });
}

function glideTo(y: number): void {
  if (lenis) lenis.scrollTo(y, { duration: 2, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) });
  else window.scrollTo(0, y);
}

/** How much of the page a section takes up: less than its height when it starts beneath the
    one before it. */
export const lengthOf = (section: HTMLElement) => section.offsetHeight + parseFloat(getComputedStyle(section).marginTop);

/** Where on the page something is, once nothing covers it any more. Sections stick to the
    screen and drift while they are covered, so this adds up heights instead of asking where they are right now. */
export function placeOf(target: HTMLElement): number {
  const section = target.closest<HTMLElement>('main > section');
  if (!section) return 0;
  let y = -parseFloat(getComputedStyle(target).scrollMarginTop);
  for (let el: HTMLElement | null = target; el && el !== section; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
  for (let el = section.previousElementSibling; el; el = el.previousElementSibling) {
    if (el.matches('section')) y += lengthOf(el as HTMLElement);
  }
  return Math.max(0, y);
}
