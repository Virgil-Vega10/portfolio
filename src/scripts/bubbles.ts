// The soap bubbles of the old screen saver: they drift, and bounce off each other and off
// the edges of the screen.
interface Bubble { x: number; y: number; vx: number; vy: number; r: number; film: number; angle: number; spin: number; phase: number }

const SPRITE = 440; // px, about the largest bubble on a sharp screen
const FILMS = [ // the colors that run around each kind of bubble
  ['#7fe9ff', '#b79bff', '#ff9ade', '#ffe58a', '#8dffc4'],
  ['#ff9ade', '#ffc48a', '#fff59b', '#8de7ff', '#a68dff'],
  ['#8dffc4', '#7fd4ff', '#c79bff', '#ff9fb8', '#ffe99b'],
];

function sprite(paint: (context: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SPRITE;
  const context = canvas.getContext('2d')!;
  context.scale(SPRITE / 2, SPRITE / 2);
  context.translate(1, 1); // the bubble is now a circle of radius 1 around 0, 0
  paint(context);
  return canvas;
}

/** The thin film: colorful at the rim, clear in the middle. */
const paintFilm = (colors: string[]) => sprite((context) => {
  const hues = context.createConicGradient(0, 0, 0);
  [...colors, colors[0]].forEach((color, i) => hues.addColorStop(i / colors.length, color));
  context.fillStyle = hues;
  context.fillRect(-1, -1, 2, 2);
  const rim = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  ([[0, 0.03], [0.55, 0.06], [0.8, 0.22], [0.93, 0.6], [0.975, 0.95], [0.995, 0]] as const)
    .forEach(([at, alpha]) => rim.addColorStop(at, `rgb(0 0 0 / ${alpha})`));
  context.globalCompositeOperation = 'destination-in';
  context.fillStyle = rim;
  context.fillRect(-1, -1, 2, 2);
});

/** The reflections, which stay put while the film turns. */
const paintGloss = () => sprite((context) => {
  const shine = (x: number, y: number, width: number, height: number, turn: number, alpha: number) => {
    context.save();
    context.translate(x, y);
    context.rotate(turn);
    context.scale(width, height);
    const light = context.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, `rgb(255 255 255 / ${alpha})`);
    light.addColorStop(0.45, `rgb(255 255 255 / ${alpha * 0.55})`);
    light.addColorStop(1, 'rgb(255 255 255 / 0)');
    context.fillStyle = light;
    context.fillRect(-1, -1, 2, 2);
    context.restore();
  };
  shine(-0.42, -0.5, 0.36, 0.17, -0.75, 0.95);
  shine(-0.66, -0.16, 0.08, 0.06, 0, 0.8);
  shine(0.48, 0.56, 0.3, 0.09, -0.8, 0.5);
});

export function blowBubbles(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext('2d')!;
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const films = FILMS.map(paintFilm);
  const gloss = paintGloss();
  let bubbles: Bubble[] = [];
  let width = 0;
  let height = 0;
  let frame = 0;
  let last = 0;

  const between = (from: number, to: number) => from + Math.random() * (to - from);

  function blow(): void {
    const size = Math.min(1, Math.max(0.5, width / 1200));
    const count = Math.round(Math.min(24, Math.max(8, (width * height) / (72000 * size))));
    bubbles = [];
    for (let i = 0; i < count; i++) {
      const r = between(42, 108) * size;
      const heading = between(0, Math.PI * 2);
      const speed = between(28, 62) * (0.5 + size / 2);
      const bubble: Bubble = { x: 0, y: 0, r, vx: Math.cos(heading) * speed, vy: Math.sin(heading) * speed, film: i % films.length, angle: heading, spin: between(-0.35, 0.35), phase: heading };
      // Looks for a free spot, and leaves the bubble out if there is none.
      for (let attempt = 0; attempt < 40; attempt++) {
        bubble.x = between(r, width - r);
        bubble.y = between(r, height - r);
        if (bubbles.every((other) => Math.hypot(other.x - bubble.x, other.y - bubble.y) > other.r + r)) { bubbles.push(bubble); break; }
      }
    }
  }

  function bounce(a: Bubble, b: Bubble): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const distance = Math.hypot(dx, dy) || 1;
    const overlap = a.r + b.r - distance;
    if (overlap <= 0) return;
    const nx = dx / distance;
    const ny = dy / distance;
    const massA = a.r * a.r;
    const massB = b.r * b.r;
    const share = massB / (massA + massB); // the lighter one gives way more
    a.x -= nx * overlap * share; a.y -= ny * overlap * share;
    b.x += nx * overlap * (1 - share); b.y += ny * overlap * (1 - share);
    const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (closing <= 0) return;
    a.vx -= 2 * closing * share * nx; a.vy -= 2 * closing * share * ny;
    b.vx += 2 * closing * (1 - share) * nx; b.vy += 2 * closing * (1 - share) * ny;
  }

  function move(seconds: number): void {
    for (const bubble of bubbles) {
      // Hits change the speed, so it eases back to a calm drift.
      const speed = Math.hypot(bubble.vx, bubble.vy) || 1;
      const calm = 1 + (Math.min(70, Math.max(24, speed)) / speed - 1) * Math.min(1, seconds * 2);
      bubble.vx *= calm;
      bubble.vy *= calm;
      bubble.x += bubble.vx * seconds;
      bubble.y += bubble.vy * seconds;
      bubble.angle += bubble.spin * seconds;
      bubble.phase += seconds * 1.6;
      if (bubble.x < bubble.r) { bubble.x = bubble.r; bubble.vx = Math.abs(bubble.vx); }
      if (bubble.x > width - bubble.r) { bubble.x = width - bubble.r; bubble.vx = -Math.abs(bubble.vx); }
      if (bubble.y < bubble.r) { bubble.y = bubble.r; bubble.vy = Math.abs(bubble.vy); }
      if (bubble.y > height - bubble.r) { bubble.y = height - bubble.r; bubble.vy = -Math.abs(bubble.vy); }
    }
    bubbles.forEach((a, i) => { for (let j = i + 1; j < bubbles.length; j++) bounce(a, bubbles[j]); });
  }

  function draw(): void {
    context.clearRect(0, 0, width, height);
    for (const { x, y, r, film, angle, phase } of bubbles) {
      const wobble = Math.sin(phase) * 0.012;
      context.save();
      context.translate(x, y);
      context.scale(1 + wobble, 1 - wobble);
      context.save();
      context.rotate(angle);
      context.drawImage(films[film], -r, -r, r * 2, r * 2);
      context.restore();
      context.drawImage(gloss, -r, -r, r * 2, r * 2);
      context.restore();
    }
  }

  function tick(now: number): void {
    move(Math.min((now - last) / 1000, 1 / 20));
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  new ResizeObserver(() => {
    const isNew = canvas.clientWidth !== width || !bubbles.length;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const sharpness = Math.min(devicePixelRatio, 2);
    canvas.width = width * sharpness;
    canvas.height = height * sharpness;
    context.scale(sharpness, sharpness);
    if (isNew) blow();
    draw();
  }).observe(canvas);

  if (isStill) return;
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (!entry.isIntersecting) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }).observe(canvas);
}
