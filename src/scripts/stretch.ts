/**
 * The logo as elastic wire. Each letter, and the cup, is a loop of small weights joined by springs.
 * The pointer catches a line as it crosses it, pulls it along, and loses it when it is pulled too far.
 * Pressing holds on to the line for as long as the press lasts.
 * Distances are in the units of the drawing, in which a capital is 118 high.
 */
const SPACING = 4; // between two weights
const HOME = 130; // pull of each weight back to its own place
const BODY = 170; // pull back into shape, around where the whole letter is
const LINE = 30000; // pull between neighbours: higher spreads a tug further along the line
const DAMPING = 5; // low, so that it wobbles for a while
const CATCH = 7; // how near the pointer has to come
const REACH = 42; // how far a line follows before it slips away
const PRESSED_REACH = 130;
const STEP = 1 / 400;

interface Loop { from: number; to: number }
interface Body {
  path: SVGPathElement;
  still: string; // the shape as it was designed
  loops: Loop[];
  home: Float32Array; // x and y in turn, as are the next three
  off: Float32Array; // how far each weight is from home
  speed: Float32Array;
  push: Float32Array;
  awake: boolean;
}
interface Grip { body: Body; weight: number; x: number; y: number }

type Point = { x: number; y: number };

/** The points along a loop drawn with M, L, H, V, Q and C. Much faster than asking the browser for each one. */
function outline(d: string): Point[] {
  const points: Point[] = [];
  let [x, y] = [0, 0];
  for (const [, command, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    const size = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 }[command] ?? 0;
    for (let i = 0; size && i < n.length; i += size) {
      const bends = command === 'H' ? [n[i], y] : command === 'V' ? [x, n[i]] : n.slice(i, i + size);
      const [fromX, fromY] = [x, y];
      [x, y] = bends.slice(-2);
      const steps = size > 2 ? 12 : 1;
      for (let step = 1; step <= steps; step++) {
        const t = step / steps;
        const u = 1 - t;
        const along = (from: number, axis: number, to: number) => (
          size === 4 ? u * u * from + 2 * u * t * bends[axis] + t * t * to
            : size === 6 ? u ** 3 * from + 3 * u * u * t * bends[axis] + 3 * u * t * t * bends[axis + 2] + t ** 3 * to
              : to
        );
        points.push({ x: along(fromX, 0, x), y: along(fromY, 1, y) });
      }
    }
  }
  return points;
}

/** The same loop with its points the same distance apart. */
function evenly(points: Point[]): Point[] {
  const sides = points.map((from, i) => {
    const to = points[(i + 1) % points.length];
    return { from, to, long: Math.hypot(to.x - from.x, to.y - from.y) };
  });
  const length = sides.reduce((sum, { long }) => sum + long, 0);
  const count = Math.max(8, Math.round(length / SPACING));
  let side = 0;
  let before = 0;
  return Array.from({ length: count }, (_, i) => {
    const at = (i / count) * length;
    while (side < sides.length - 1 && before + sides[side].long <= at) before += sides[side++].long;
    const { from, to, long } = sides[side];
    const t = long ? (at - before) / long : 0;
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
  });
}

/** Splits a shape into its loops and puts the loops of one letter together: the dot of an i, the hole of a g. */
function bodiesOf(shape: SVGPathElement): Body[] {
  const loops = shape.getAttribute('d')!.split(/(?=M)/).filter((d) => d.trim()).map((d) => {
    const points = evenly(outline(d));
    const xs = points.map(({ x }) => x);
    return { d, points, left: Math.min(...xs), right: Math.max(...xs) };
  }).sort((a, b) => a.left - b.left);

  const letters: (typeof loops)[] = [];
  let right = -Infinity;
  for (const loop of loops) {
    if (loop.left > right) letters.push([]);
    letters[letters.length - 1].push(loop);
    right = Math.max(right, loop.right);
  }
  const bodies = letters.map((letter): Body => {
    const points = letter.flatMap((loop) => loop.points);
    let from = 0;
    return {
      path: shape.cloneNode() as SVGPathElement,
      still: letter.map((loop) => loop.d).join(''),
      loops: letter.map((loop) => ({ from, to: (from += loop.points.length) })),
      home: new Float32Array(points.flatMap(({ x, y }) => [x, y])),
      off: new Float32Array(points.length * 2),
      speed: new Float32Array(points.length * 2),
      push: new Float32Array(points.length * 2),
      awake: false,
    };
  });
  bodies.forEach(draw);
  shape.replaceWith(...bodies.map(({ path }) => path));
  return bodies;
}

function draw({ path, still, loops, home, off, awake }: Body): void {
  if (!awake) { path.setAttribute('d', still); return; }
  const at = (i: number) => [home[2 * i] + off[2 * i], home[2 * i + 1] + off[2 * i + 1]];
  let d = '';
  for (const { from, to } of loops) {
    let [x, y] = at(from);
    d += `M${x.toFixed(2)} ${y.toFixed(2)}`;
    for (let i = from + 1; i < to; i++) {
      const [hereX, hereY] = at(i);
      const [nextX, nextY] = at(i === to - 1 ? from : i + 1);
      // A weight in line with its neighbours needs no joint, which would show as a bead.
      const bend = Math.abs((nextX - x) * (hereY - y) - (nextY - y) * (hereX - x)) / (Math.hypot(nextX - x, nextY - y) || 1);
      if (bend < 0.08) continue;
      [x, y] = [hereX, hereY];
      d += `L${x.toFixed(2)} ${y.toFixed(2)}`;
    }
    d += 'Z';
  }
  path.setAttribute('d', d);
}

function advance({ loops, home, off, speed, push }: Body, held?: Grip): void {
  const count = off.length / 2;
  for (const axis of [0, 1]) {
    let middle = 0;
    for (let i = 0; i < count; i++) middle += off[2 * i + axis];
    middle /= count;
    for (const { from, to } of loops) {
      for (let i = from; i < to; i++) {
        const at = off[2 * i + axis];
        const before = off[2 * (i === from ? to - 1 : i - 1) + axis];
        const after = off[2 * (i === to - 1 ? from : i + 1) + axis];
        push[2 * i + axis] = (before + after - 2 * at) * LINE + (middle - at) * BODY - at * HOME;
      }
    }
  }
  const drag = 1 - DAMPING * STEP;
  for (let i = 0; i < off.length; i++) {
    speed[i] = (speed[i] + push[i] * STEP) * drag;
    off[i] += speed[i] * STEP;
  }
  if (!held) return;
  const i = 2 * held.weight;
  off[i] = held.x - home[i];
  off[i + 1] = held.y - home[i + 1];
  speed[i] = speed[i + 1] = 0;
}

export function makeStretchy(link: HTMLElement): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ground = link.closest('footer') ?? link;
  let drawings: { frame: SVGSVGElement; bodies: Body[] }[] | undefined;
  let grip: (Grip & { frame: SVGSVGElement }) | undefined;
  let pointer = { x: 0, y: 0 }; // on the screen
  let pressed: { x: number; y: number } | undefined;
  let dragged = false;
  let request = 0;
  let last = 0;

  // Nothing is measured until the pointer comes near.
  const prepare = () => (drawings ??= [...link.querySelectorAll('svg')].map((frame) => (
    { frame, bodies: [...frame.querySelectorAll('path')].flatMap(bodiesOf) }
  )));
  const inside = (frame: SVGSVGElement, { x, y }: { x: number; y: number }) => (
    new DOMPoint(x, y).matrixTransform(frame.getScreenCTM()!.inverse())
  );

  const frame = (now: number) => {
    let time = Math.min((now - last) / 1000, 0.04);
    last = now;
    if (grip) {
      const to = inside(grip.frame, pointer);
      const { home } = grip.body;
      const [hx, hy] = [home[2 * grip.weight], home[2 * grip.weight + 1]];
      const far = Math.hypot(to.x - hx, to.y - hy);
      if (far > REACH && !pressed) grip = undefined;
      else {
        const share = Math.min(1, PRESSED_REACH / far);
        grip.x += (hx + (to.x - hx) * share - grip.x) * 0.4;
        grip.y += (hy + (to.y - hy) * share - grip.y) * 0.4;
      }
    }
    const moving = drawings!.flatMap(({ bodies }) => bodies).filter(({ awake }) => awake);
    for (; time > 0; time -= STEP) for (const body of moving) advance(body, grip?.body === body ? grip : undefined);
    for (const body of moving) {
      if (grip?.body !== body && body.off.every((v) => Math.abs(v) < 0.05) && body.speed.every((v) => Math.abs(v) < 1)) {
        body.off.fill(0);
        body.speed.fill(0);
        body.awake = false;
      }
      draw(body);
    }
    request = moving.length ? requestAnimationFrame(frame) : 0;
  };

  /** Takes hold of the weight nearest to the way the pointer went, if that came near enough. */
  const take = (from: { x: number; y: number }, to: { x: number; y: number }, within: number) => {
    if (ground.matches('.is-waiting, .is-playing')) return; // it is still being drawn
    let nearest = within;
    for (const { frame, bodies } of prepare()) {
      const a = inside(frame, from);
      const b = inside(frame, to);
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const long = dx * dx + dy * dy || 1;
      for (const body of bodies) {
        for (let i = 0; i < body.home.length / 2; i++) {
          const [x, y] = [body.home[2 * i], body.home[2 * i + 1]];
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / long));
          const away = Math.hypot(a.x + dx * t - x, a.y + dy * t - y);
          if (away >= nearest) continue;
          nearest = away;
          grip = { frame, body, weight: i, x: x + body.off[2 * i], y: y + body.off[2 * i + 1] };
        }
      }
    }
    if (!grip) return;
    grip.body.awake = true;
    if (request) return;
    last = performance.now();
    request = requestAnimationFrame(frame);
  };

  const at = ({ clientX, clientY }: PointerEvent) => ({ x: clientX, y: clientY });
  let known = false;
  ground.addEventListener('pointermove', (event) => {
    const now = at(event as PointerEvent);
    if (pressed && Math.hypot(now.x - pressed.x, now.y - pressed.y) > 6) dragged = true;
    if (!grip && !pressed) take(known ? pointer : now, now, CATCH);
    pointer = now;
    known = true;
  });
  link.addEventListener('pointerdown', (event) => {
    pointer = pressed = at(event);
    dragged = false;
    grip = undefined;
    take(pointer, pointer, 40);
  });
  const letGo = () => { pressed = grip = undefined; };
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);
  ground.addEventListener('pointerleave', () => { letGo(); known = false; });
  // A pull is not a click, and the browser is not to drag the link itself.
  link.addEventListener('dragstart', (event) => event.preventDefault());
  link.addEventListener('click', (event) => {
    if (dragged) { event.preventDefault(); event.stopImmediatePropagation(); }
    dragged = false;
  }, { capture: true });
}
