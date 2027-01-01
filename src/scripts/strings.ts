// Hangs polaroids from strings that behave like real ones. Each string settles into a
// shape of its own. What is simulated is how far it is from that curve: a wave
// equation with damping, on which the polaroids pull with their weight. Each polaroid
// is a pendulum hanging from its string.
//
// Touch screens get a light version, as moving strings mean redrawing all of a very tall
// picture, many times a second. There the strings hang still, and nothing follows the
// finger. The polaroids slide in, swing out once, and are then left alone for good.

// The strings, on the design's section of 566 wide. Like any string between two nails they
// hang in one bow, without bends: all that differs is how much higher or lower the right
// end is, and how deep they sag. Each slopes only a little more or less than the one above
// it, so that the gaps stay even. After the last, all but the first come back mirrored.
const DESIGN_WIDTH = 566;
const SHAPES = [
  { drop: -116, sag: 45 }, // climbs to the right, past the text
  { drop: -76, sag: 62 },
  { drop: -38, sag: 36 },
  { drop: 4, sag: 56 },
  { drop: 40, sag: 30 },
  { drop: 22, sag: 60 },
  { drop: 48, sag: 38 },
  { drop: 66, sag: 54 },
];

const STEP = 1 / 240; // seconds per step of the simulation
const NODE = 24; // px between the points of a string
const SPEED = 1300; // px/s, how fast a wave runs along a string: its tension
const SPRING = 5; // pulls a string back to its curve
const DAMPING = 1.7;
const SAG = 14; // px, how far a full string is pulled down by its polaroids
const SWING = 5; // rad/s, how fast a polaroid swings
const SWING_DAMPING = 1.5;
const DRAG = 0.4; // how much a polaroid lags when its peg moves
const TUG = 40; // px the string moves towards the mouse
const TUG_ANGLE = 0.16; // rad the polaroid leans towards it
const TURN = [0.16, 0.12]; // rad the side near the mouse comes forward: sideways, and up or down
const TURN_SPEED = 7; // per second, how quickly
const TUG_REACH = 420; // px
const SLIDE = 1.5; // seconds a polaroid takes to its place
const STAGGER = 0.16;
const END = 108; // px below the last polaroids
const LIGHT_DRAG = 0.25; // the same two, on touch screens: a smaller swing that ends sooner
const LIGHT_SWING_DAMPING = 2.6;
const EDGE = 28; // px that a grown polaroid keeps from the edge of the screen

interface Item {
  element: HTMLElement;
  target: number; from: number; delay: number; // sliding along the string, in px
  x: number; lastX: number; velocity: number;
  px: number; py: number; // where its peg is
  angle: number; spin: number; rest: number;
  yaw: number; pitch: number; // turned sideways, and up or down
}
interface Line {
  path: SVGPathElement;
  curve: number[]; step: number;
  dx: Float32Array; dy: Float32Array; vx: Float32Array; vy: Float32Array;
  items: Item[];
  time: number; // since its polaroids started sliding, negative before
  isDone: boolean; // on touch screens: hangs still from here on
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export function enableStrings(root: HTMLElement): void {
  const stage = root.parentElement!;
  const cover = root.closest('section')?.previousElementSibling; // may still lie over this one
  const drawing = root.querySelector<SVGSVGElement>('.js-strings-drawing')!;
  const elements = [...root.querySelectorAll<HTMLElement>('.js-strings-item')];
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isLight = matchMedia('(hover: none), (pointer: coarse)').matches;
  const [drag, swingDamping] = isLight ? [LIGHT_DRAG, LIGHT_SWING_DAMPING] : [DRAG, SWING_DAMPING];
  if (!elements.length) return;

  let lines: Line[] = [];
  let width = 0;
  let itemWidth = 0;
  let itemHeight = 0;
  let frame = 0;
  let last = 0;
  let calm = 0;
  let isVisible = false;
  let mouse: { x: number; y: number } | null = null; // from the section's corner
  let held: Item | null = null; // the one that is hovered or focused
  let heldCenter = { x: 0, y: 0 }; // of the grown polaroid, from its peg
  let tugged: Item | null = null;

  /** A value of the string at x, between its two nearest points. */
  const read = (values: ArrayLike<number>, line: Line, x: number) => {
    const at = clamp(x / line.step, 0, values.length - 1.001);
    const index = Math.floor(at);
    return values[index] + (values[index + 1] - values[index]) * (at - index);
  };

  /** Pushes the string at x, spread over its two nearest points. */
  const push = (values: Float32Array, line: Line, x: number, amount: number) => {
    const at = x / line.step;
    const index = Math.floor(at);
    if (index < 0 || index >= values.length - 1) return;
    values[index] += amount * (1 - at + index);
    values[index + 1] += amount * (at - index);
  };

  function layout(): void {
    root.classList.add('is-strung');
    width = root.clientWidth;
    itemWidth = elements[0].offsetWidth;
    itemHeight = elements[0].offsetHeight;
    const settled = new Set(lines.filter((line) => line.time >= 0).flatMap((line) => line.items.map((item) => item.element)));

    const perLine = Math.max(2, Math.floor(width / (itemWidth * 1.18)));
    const count = Math.ceil(elements.length / perLine);
    const nodes = clamp(Math.round(width / NODE), 16, 90) + 1;
    const unit = clamp(width, 480, 1440) / DESIGN_WIDTH;
    const room = itemHeight * 1.3; // between strings, where they are closest
    const top = stage.getBoundingClientRect().top;

    // How far each is below or above its average height, at every point.
    const shapes = Array.from({ length: count }, (_, index) => {
      const others = SHAPES.length - 1;
      const { drop, sag } = SHAPES[index && 1 + ((index - 1) % others)];
      const side = index && Math.floor((index - 1) / others) % 2 ? -1 : 1;
      return Array.from({ length: nodes }, (_, node) => {
        const t = node / (nodes - 1);
        return (side * drop * (t - 0.5) + sag * (4 * t * (1 - t) - 2 / 3)) * unit;
      });
    });
    // All strings are equally far apart on average: as far as the tightest spot needs.
    const gap = Math.max(...shapes.map((shape, index) => (index ? room - Math.min(...shape.map((y, node) => y - shapes[index - 1][node])) : 0)));

    // The first one stays clear of the text, and of the top.
    let shift = 40 - Math.min(...shapes[0]);
    stage.querySelectorAll('.js-strings-clear').forEach((element) => {
      const box = element.getBoundingClientRect();
      shapes[0].forEach((y, node) => {
        const x = (width * node) / (nodes - 1);
        if (x > box.left - 20 && x < box.right + 20) shift = Math.max(shift, box.bottom - top + Math.max(72, 42 * unit) - y);
      });
    });

    drawing.replaceChildren();
    lines = [];
    let used = 0;
    for (let index = 0; index < count; index += 1) {
      const curve = shapes[index].map((y) => y + shift + gap * index);

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      drawing.append(path);
      const amount = Math.ceil((elements.length - used) / (count - index));
      const isFromRight = index % 2 === 1;
      const line: Line = {
        path, curve, step: width / (nodes - 1),
        dx: new Float32Array(nodes), dy: new Float32Array(nodes), vx: new Float32Array(nodes), vy: new Float32Array(nodes),
        items: elements.slice(used, used + amount).map((element, place) => {
          const target = (width * (place + 0.5)) / amount;
          const from = isFromRight ? width + itemWidth : -itemWidth;
          // The one that has the farthest to go leaves first.
          const delay = (isFromRight ? place : amount - 1 - place) * STAGGER;
          return { element, target, from, delay, x: from, lastX: from, velocity: 0, px: 0, py: 0, angle: 0, spin: 0, yaw: 0, pitch: 0, rest: (((used + place) * 37) % 9 - 4) * 0.007 };
        }),
        time: -1,
        isDone: false,
      };
      if (isStill || line.items.some((item) => settled.has(item.element))) finish(line);
      lines.push(line);
      used += amount;
    }

    const lowest = Math.max(...lines[lines.length - 1].curve);
    stage.style.minHeight = `${Math.round(lowest + itemHeight + END)}px`;
    lines.forEach((line) => { drawString(line); drawItems(line); });
    wake();
  }

  /** Puts all polaroids of a string in their places at once. */
  function finish(line: Line): void {
    line.time = 60;
    line.isDone = isLight;
    line.items.forEach((item) => { item.x = item.lastX = item.target; item.velocity = 0; item.angle = item.rest; });
  }

  function step(line: Line): void {
    const { dx, dy, vx, vy } = line;
    const tension = (SPEED / line.step) ** 2;
    const weight = (SAG * 8 * SPEED ** 2) / (line.items.length * width * line.step);
    line.time += STEP;

    for (const item of line.items) {
      const progress = clamp((line.time - item.delay) / SLIDE, 0, 1);
      item.x = item.from + (item.target - item.from) * (1 - (1 - progress) ** 3);
      if (!isLight) push(vy, line, item.x, weight * STEP);

      let lean = item.rest;
      let [yaw, pitch] = [0, 0];
      if (item === tugged && mouse) {
        const center = item === held ? heldCenter : { x: 0, y: itemHeight / 2 };
        const [x, y] = [mouse.x - item.px - center.x, mouse.y - item.py - center.y];
        const distance = Math.hypot(x, y) || 1;
        const pull = Math.min(1, distance / (item === held ? 120 : 60)) * clamp((1 - distance / TUG_REACH) * 2, 0, 1);
        const force = (TUG * 4 * SPEED ** 2 * STEP) / (width * line.step);
        push(vx, line, item.x, (force * pull * x) / distance);
        push(vy, line, item.x, (force * pull * y) / distance);
        lean += (TUG_ANGLE * (item === held ? 0.5 : 1) * pull * x) / distance; // less when it's large, to stay readable
        yaw = (-TURN[0] * pull * x) / distance;
        pitch = (TURN[1] * pull * y) / distance;
      }
      item.yaw += (yaw - item.yaw) * TURN_SPEED * STEP;
      item.pitch += (pitch - item.pitch) * TURN_SPEED * STEP;

      const x = item.x + read(dx, line, item.x);
      const velocity = (x - item.lastX) / STEP;
      const acceleration = (velocity - item.velocity) / STEP;
      item.lastX = x;
      item.velocity = velocity;
      item.spin += (SWING ** 2 * (lean - item.angle) - swingDamping * item.spin - (drag * acceleration) / (itemHeight * 0.6)) * STEP;
      item.angle = clamp(item.angle + item.spin * STEP, -0.7, 0.7);
    }

    if (isLight) return;
    for (let node = 1; node < dx.length - 1; node += 1) {
      vx[node] += (tension * (dx[node - 1] + dx[node + 1] - 2 * dx[node]) - SPRING * dx[node] - DAMPING * vx[node]) * STEP;
      vy[node] += (tension * (dy[node - 1] + dy[node + 1] - 2 * dy[node]) - SPRING * dy[node] - DAMPING * vy[node]) * STEP;
    }
    for (let node = 1; node < dx.length - 1; node += 1) {
      dx[node] += vx[node] * STEP;
      dy[node] += vy[node] * STEP;
    }
  }

  function drawString(line: Line): void {
    const { curve, dx, dy, path } = line;
    // Through the middles between the points, which makes the string smooth.
    let d = `M0 ${curve[0].toFixed(1)}`;
    for (let node = 1; node < curve.length - 1; node += 1) {
      const [x, y] = [node * line.step + dx[node], curve[node] + dy[node]];
      const [nextX, nextY] = [(node + 1) * line.step + dx[node + 1], curve[node + 1] + dy[node + 1]];
      d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nextX) / 2).toFixed(1)} ${((y + nextY) / 2).toFixed(1)}`;
    }
    path.setAttribute('d', `${d}L${width} ${curve[curve.length - 1].toFixed(1)}`);
  }

  function drawItems(line: Line): void {
    const { curve, dx, dy } = line;
    for (const item of line.items) {
      item.px = item.x + read(dx, line, item.x);
      item.py = read(curve, line, item.x) + read(dy, line, item.x);
      const place = `translate(${item.px.toFixed(2)}px, ${item.py.toFixed(2)}px)`;
      const turn = `rotate(${(-item.angle).toFixed(4)}rad)`;
      item.element.style.transform = isLight ? `${place} ${turn}`
        : `${place} perspective(${(itemWidth * 4).toFixed(0)}px) ${turn} rotateX(${item.pitch.toFixed(4)}rad) rotateY(${item.yaw.toFixed(4)}rad)`;
      if (isLight) item.element.classList.toggle('is-moving', line.time >= 0 && !line.isDone);
    }
  }

  function findTugged(): void {
    tugged = held;
    if (!mouse || held) return;
    let nearest = TUG_REACH;
    for (const line of lines) for (const item of line.items) {
      const distance = Math.hypot(mouse.x - item.px, mouse.y - item.py - itemHeight / 2);
      if (distance < nearest) { nearest = distance; tugged = item; }
    }
  }

  function tick(now: number): void {
    frame = 0;
    const steps = Math.round(Math.min((now - last) / 1000, 1 / 20) / STEP);
    if (steps < 1) { frame = requestAnimationFrame(tick); return; }
    last = now;
    const top = stage.getBoundingClientRect().top;
    const covered = cover?.getBoundingClientRect().bottom ?? 0; // down to here
    if (!isLight) findTugged();

    let motion = 0;
    for (const line of lines) {
      const y = top + line.curve[0];
      // The polaroids wait until they can be seen.
      if (line.time < 0 && y < innerHeight * (covered > 0 ? 1 : 0.8) && y + itemHeight * 0.4 > covered) line.time = 0;
      if (line.time < 0 || line.isDone || y < -innerHeight || y > innerHeight * 2) continue;
      for (let count = 0; count < steps; count += 1) step(line);
      const isSliding = line.time < SLIDE + line.items.length * STAGGER;
      if (isLight) {
        line.isDone = !isSliding && line.items.every(({ spin, angle, rest }) => Math.abs(spin) < 0.02 && Math.abs(angle - rest) < 0.004);
        drawItems(line);
        if (!line.isDone) motion = 99;
        continue;
      }
      drawString(line);
      drawItems(line);
      if (isSliding) motion = 99;
      for (const speed of line.vy) motion = Math.max(motion, Math.abs(speed));
      for (const item of line.items) motion = Math.max(motion, Math.abs(item.spin) * 100, item === tugged && mouse ? 0 : Math.max(Math.abs(item.yaw), Math.abs(item.pitch)) * 500);
    }
    // Rest once nothing has moved for a while.
    calm = motion < 1.5 ? calm + 1 : 0;
    if (isVisible && calm < (isLight ? 1 : 30)) frame = requestAnimationFrame(tick);
  }

  function wake(): void {
    if (isStill || !isVisible || lines.every((line) => line.isDone)) return;
    calm = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  /** Moves a grown polaroid back inside the screen. */
  function hold(element: HTMLElement | null): void {
    const item = element && lines.flatMap((line) => line.items).find((other) => other.element === element);
    if (item === held) return;
    held = item || null;
    if (!held || !element) return;
    const scale = parseFloat(getComputedStyle(root).getPropertyValue('--grown-scale'));
    const top = stage.getBoundingClientRect().top + held.py;
    const half = (itemWidth * scale) / 2;
    const x = clamp(held.px, EDGE + half, Math.max(EDGE + half, width - EDGE - half)) - held.px;
    const y = Math.min(0, Math.max(EDGE - top, innerHeight - EDGE - itemHeight * scale - top));
    heldCenter = { x, y: y + (itemHeight * scale) / 2 };
    element.style.setProperty('--shift-x', `${x}px`);
    element.style.setProperty('--shift-y', `${y}px`);
  }
  const itemOf = (target: EventTarget | null) => (target as Element | null)?.closest?.<HTMLElement>('.js-strings-item') ?? null;

  if (!isLight) stage.addEventListener('pointermove', (event) => {
    const box = stage.getBoundingClientRect();
    const next = { x: event.clientX - box.left, y: event.clientY - box.top };
    if (event.pointerType === 'mouse') hold(itemOf(event.target));
    // Brushing past a string sets it moving.
    if (mouse && !held) for (const line of lines) {
      const y = read(line.curve, line, next.x) + read(line.dy, line, next.x);
      const isCrossed = (mouse.y - y) * (next.y - y) <= 0 || Math.abs(next.y - y) < 10;
      if (!isCrossed) continue;
      for (let offset = -3; offset <= 3; offset += 1) {
        push(line.vy, line, next.x + offset * line.step, clamp((next.y - mouse.y) * 14, -420, 420) * Math.exp(-offset * offset / 4));
      }
    }
    mouse = next;
    wake();
  });
  const release = () => { mouse = null; hold(null); wake(); };
  stage.addEventListener('pointerleave', release);
  stage.addEventListener('pointercancel', release);
  root.addEventListener('focusin', (event) => {
    const element = itemOf(event.target);
    if (!element?.querySelector(':focus-visible')) return;
    const line = lines.find((other) => other.items.some((item) => item.element === element))!;
    if (line.time < SLIDE + line.items.length * STAGGER) { finish(line); drawItems(line); }
    if (isLight) return;
    hold(element);
    wake();
  });
  root.addEventListener('focusout', () => { hold(null); wake(); });

  new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; wake(); }).observe(stage);
  addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(() => { if (root.clientWidth !== width) layout(); }).observe(root);
  document.fonts.ready.then(layout);
}
