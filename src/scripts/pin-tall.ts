// A pinned section that is taller than the screen would hide its own end. This pins it
// by its bottom edge instead, through --pin-offset.
export function pinTall(section: HTMLElement): void {
  const update = () => section.style.setProperty('--pin-offset', `${Math.min(0, window.innerHeight - section.offsetHeight)}px`);
  new ResizeObserver(update).observe(section);
  window.addEventListener('resize', update);
}
