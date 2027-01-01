/** Touch screens cannot hover, so there a box is open while the middle of the screen is in it. */
export function openInTheMiddle(boxes: Iterable<Element>): void {
  if (matchMedia('(hover: hover)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('is-open', isIntersecting);
  }, { rootMargin: '-50% 0px -50% 0px' });
  for (const box of boxes) observer.observe(box);
}

const HEAD_START = 700; // ms the title is ahead of the boxes

/** The title starts to draw itself first. After that, each box fills in as soon as it is in view. */
export function playTitleFirst(section: HTMLElement, title: Element, boxes: Iterable<HTMLElement>): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const play = (element: Element) => element.classList.replace('is-waiting', 'is-playing');
  const seen = new Set<Element>(); // boxes that wait for the title
  let started = false;
  let ready = false;

  section.classList.add('is-waiting');
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target === title) continue;
      if (ready) play(target);
      else seen.add(target);
    }
    if (started || !entries.some(({ isIntersecting }) => isIntersecting)) return;
    started = true;
    play(section);
    setTimeout(() => { ready = true; seen.forEach(play); }, HEAD_START);
  }, { threshold: 0.3 });
  observer.observe(title);
  for (const box of boxes) { box.classList.add('is-waiting'); observer.observe(box); }
}
