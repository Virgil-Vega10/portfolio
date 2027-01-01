const SIDEWAYS = 18; // degrees, with the mouse at the edge of the window
const UPWARDS = 12;
const EASE = 0.09; // of the way to the mouse, every frame

/** Leans something that stands in 3D toward the mouse. It uses the rotate property, which comes on top of the element's own transform. */
export function tiltToMouse(element: HTMLElement): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const limit = (value: number) => Math.max(-1, Math.min(1, value));
  const goal = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };
  let frame = 0;

  const step = () => {
    now.x += (goal.x - now.x) * EASE;
    now.y += (goal.y - now.y) * EASE;
    const angle = Math.hypot(now.x, now.y);
    element.style.rotate = angle < 0.02 ? '' : `${-now.y / angle} ${now.x / angle} 0 ${angle}deg`;
    frame = Math.hypot(goal.x - now.x, goal.y - now.y) > 0.02 ? requestAnimationFrame(step) : 0;
  };
  const lean = (x: number, y: number) => {
    goal.x = x * SIDEWAYS;
    goal.y = y * UPWARDS;
    frame ||= requestAnimationFrame(step);
  };
  addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (pointerType === 'touch') return;
    // The parent does not turn along, so its middle stays where it is.
    const { left, top, width, height, bottom } = element.parentElement!.getBoundingClientRect();
    if (bottom < 0) return;
    lean(limit((clientX - left - width / 2) / (innerWidth / 2)), limit((clientY - top - height / 2) / (innerHeight / 2)));
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => lean(0, 0));
}
