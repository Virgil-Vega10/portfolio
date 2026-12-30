/** Shows the pencil sketch in a circle that follows the mouse over the person. */
export function enableSketchLens(portrait: HTMLElement) {
  const lens = portrait.querySelector<HTMLElement>('.js-portrait-lens');
  if (!lens) return;

  // Only the person's outline catches the mouse. See portrait.css.
  portrait.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = portrait.getBoundingClientRect();
    lens.style.setProperty('--x', `${event.clientX - box.left}px`);
    lens.style.setProperty('--y', `${event.clientY - box.top}px`);
    lens.classList.add('is-visible');
  });
  portrait.addEventListener('pointerleave', () => lens.classList.remove('is-visible'));
}
