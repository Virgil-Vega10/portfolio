import { lengthOf, placeOf } from './smooth-scroll';

/** The menu that grows out of its button. */
export function prepareMenu(nav: HTMLElement): void {
  const button = nav.querySelector<HTMLButtonElement>('.js-menu-button')!;
  const menu = nav.querySelector<HTMLElement>('.js-menu')!;
  const root = document.documentElement;
  const isOpen = () => root.classList.contains('is-menu-open');

  // The circle starts in the middle of the button and has to reach the farthest corner.
  const measure = () => {
    const x = button.offsetLeft - menu.offsetLeft + button.offsetWidth / 2;
    const y = button.offsetTop + button.offsetHeight / 2;
    const reach = Math.hypot(Math.max(x, menu.offsetWidth - x), Math.max(y, menu.offsetHeight - y));
    menu.style.setProperty('--x', `${x}px`);
    menu.style.setProperty('--y', `${y}px`);
    menu.style.setProperty('--reach', `${Math.ceil(reach)}px`);
  };
  const toggle = (open: boolean) => {
    if (open === isOpen()) return;
    root.classList.toggle('is-menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
    menu.inert = !open;
  };

  measure();
  addEventListener('resize', measure);
  button.addEventListener('click', () => toggle(!isOpen()));
  nav.querySelector('.js-menu-shade')!.addEventListener('click', () => toggle(false));
  menu.addEventListener('click', (event) => { if ((event.target as Element).closest('a')) toggle(false); });
  addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen()) return;
    toggle(false);
    button.focus();
  });

  // The button has no background, so it turns white over dark sections, and stays out of
  // the way of the text until someone scrolls back up.
  const page = document.querySelector('main')!; // the footer beneath it is dark too
  const dark = [...document.querySelectorAll<HTMLElement>('.js-dark')];
  let last = scrollY;
  const follow = () => {
    const at = scrollY + button.offsetTop + button.offsetHeight / 2;
    button.classList.toggle('is-on-dark', at >= scrollY + page.getBoundingClientRect().bottom || dark.some((section) => {
      const top = placeOf(section);
      return at >= top && at < top + lengthOf(section);
    }));
    if (Math.abs(scrollY - last) > 4 || scrollY < 80) {
      button.classList.toggle('is-away', scrollY > last && scrollY >= 80);
      last = scrollY;
    }
  };
  follow();
  addEventListener('scroll', follow, { passive: true });
}
