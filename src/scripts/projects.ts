/** Touch screens cannot hover, so there a box is open while the middle of the screen is in it. */
export function openInTheMiddle(boxes: Iterable<Element>): void {
  if (matchMedia('(hover: hover)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('is-open', isIntersecting);
  }, { rootMargin: '-50% 0px -50% 0px' });
  for (const box of boxes) observer.observe(box);
}
