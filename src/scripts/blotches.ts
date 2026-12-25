// Divides the portrait into blotches. Hovering over one turns it back into the
// colored pencil drawing. Only for a mouse on a larger screen.
import type { Drawing } from './portrait-timelapse';

export const HOVER_SCREEN = '(hover: hover) and (pointer: fine) and (min-width: 60rem)';

/** Middle and radius of each blotch, as fractions of the portrait's size. */
export const BLOTCHES = [
  [0.5, 0.1, 0.13], [0.39, 0.19, 0.12], [0.61, 0.19, 0.12], [0.39, 0.31, 0.12], [0.61, 0.31, 0.12],
  [0.5, 0.36, 0.1], [0.39, 0.47, 0.12], [0.61, 0.47, 0.12], [0.5, 0.56, 0.12], [0.49, 0.7, 0.13],
  [0.24, 0.76, 0.17], [0.74, 0.77, 0.17], [0.35, 0.89, 0.14], [0.62, 0.89, 0.15],
];

/** Nearest blotch, but only past its border by a little, so resting on one doesn't flicker. */
function blotchAt(x: number, y: number, current: number): number {
  const distances = BLOTCHES.map(([cx, cy], i) => Math.hypot(x - cx, y - cy) - (i === current ? 0.015 : 0));
  return distances.indexOf(Math.min(...distances));
}

/** Returns a function that tells whether a spot is on the person or beside them. */
function readOutline(photo: HTMLImageElement): (x: number, y: number) => boolean {
  const size = 100;
  const context = Object.assign(document.createElement('canvas'), { width: size, height: size })
    .getContext('2d', { willReadFrequently: true })!;
  context.drawImage(photo, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  return (x, y) => {
    const column = Math.floor(x * size);
    const row = Math.floor(y * size);
    return column >= 0 && row >= 0 && column < size && row < size && data[(row * size + column) * 4 + 3] > 128;
  };
}

/** Calls `onBlotch` with the pointer's horizontal position when it moves to another blotch. */
export function enableBlotches(
  canvas: HTMLCanvasElement,
  photo: HTMLImageElement,
  drawing: Drawing,
  onBlotch: (clientX: number) => void,
) {
  const portrait = canvas.parentElement!;
  const isOnPerson = readOutline(photo);
  const screen = matchMedia(HOVER_SCREEN);
  let hovered = -1;

  drawing.showBlotch(hovered);
  portrait.classList.add('is-hoverable');

  const hover = (blotch: number, event: PointerEvent) => {
    if (blotch === hovered) return;
    hovered = blotch;
    drawing.showBlotch(blotch);
    if (blotch >= 0) onBlotch(event.clientX);
  };

  portrait.addEventListener('pointermove', (event) => {
    const box = portrait.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const isActive = screen.matches && event.pointerType === 'mouse' && isOnPerson(x, y);
    hover(isActive ? blotchAt(x, y, hovered) : -1, event);
  });
  portrait.addEventListener('pointerleave', (event) => hover(-1, event));
}
