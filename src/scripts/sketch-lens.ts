/** Moves the circle of pencil sketch along with the mouse, anywhere in the given area. */
export function enableSketchLens(area: HTMLElement) {
  const portrait = area.querySelector<HTMLElement>('.js-portrait');
  const lens = area.querySelector<HTMLElement>('.js-portrait-lens');
  if (!portrait || !lens) return;

  // It only shows on the person, so it slides off them when the mouse does.
  area.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = portrait.getBoundingClientRect();
    // As a share of the portrait's width, so it stays in place when that changes.
    lens.style.setProperty('--x', `${((event.clientX - box.left) / box.width) * 100}cqw`);
    lens.style.setProperty('--y', `${((event.clientY - box.top) / box.width) * 100}cqw`);
  });
}
