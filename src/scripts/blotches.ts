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

function blotchAt(x: number, y: number): number {
  const distances = BLOTCHES.map(([cx, cy]) => Math.hypot(x - cx, y - cy));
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

const PAUSE_BEFORE_POLAROID = 140; // ms, so sweeping across doesn't set off every blotch

/** Calls `onBlotch` with the pointer's horizontal position when it settles on another blotch. */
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
  let polaroidTimer = 0;

  drawing.showBlotch(hovered);
  portrait.classList.add('is-hoverable');

  const hover = (blotch: number, event: PointerEvent) => {
    if (blotch === hovered) return;
    hovered = blotch;
    drawing.showBlotch(blotch);
    clearTimeout(polaroidTimer);
    if (blotch >= 0) polaroidTimer = window.setTimeout(() => onBlotch(event.clientX), PAUSE_BEFORE_POLAROID);
  };

  portrait.addEventListener('pointermove', (event) => {
    const box = portrait.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const isActive = screen.matches && event.pointerType === 'mouse' && isOnPerson(x, y);
    hover(isActive ? blotchAt(x, y) : -1, event);
  });
  portrait.addEventListener('pointerleave', (event) => hover(-1, event));
}
