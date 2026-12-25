// Polaroids of websites that grow into place behind the portrait, over the greeting.

import { HOVER_SCREEN } from './blotches';

interface Spot { x: number; y: number }
interface Site { name: string; url: string; image: string }

const MOST_AT_ONCE = 6; // past this, the oldest one starts to fade
const LOADED_AHEAD = 6;
const STARTING_SCALE = 0.15; // how small it is when it starts to grow
const VIEWING_SCALE = 1.75; // while the pointer is on it
const MOST_BEHIND_PHOTO = 0.3; // share of a polaroid that the person may hide
const PEEKING = 0.5; // how often one peeks out from behind the person
const TIMES = { grow: 600, rest: 3800, fade: 1400 }; // ms

const between = (low: number, high: number) => low + Math.random() * Math.max(0, high - low);

function shuffle<T>(items: T[]): T[] {
  return items.map((item) => [Math.random(), item] as const).sort(([a], [b]) => a - b).map(([, item]) => item);
}

/** Returns a function that shows the next polaroid. */
export function preparePolaroids(hero: HTMLElement): () => void {
  const layer = hero.querySelector<HTMLElement>('.js-polaroids');
  const template = layer?.querySelector('template');
  const portrait = hero.querySelector<HTMLElement>('.c-portrait');
  const words = hero.querySelector<HTMLElement>('.c-hero__words');
  const sites: Site[] = JSON.parse(layer?.dataset.sites ?? '[]');
  if (!layer || !template || !portrait || !words || !sites.length) return () => {};

  const build = (site: Site) => {
    // importNode, because pictures in a plain clone don't load until it's on the page.
    const polaroid = document.importNode(template.content, true).querySelector<HTMLAnchorElement>('.c-polaroid')!;
    polaroid.href = site.url;
    polaroid.querySelector('img')!.src = site.image;
    polaroid.querySelector('.c-polaroid__name')!.textContent = site.name;
    return polaroid;
  };

  // A few are built early, so their pictures have loaded by the time they're needed.
  let queue = shuffle(sites);
  const upcoming: HTMLAnchorElement[] = [];
  const loadAhead = () => {
    while (upcoming.length < LOADED_AHEAD) {
      if (!queue.length) queue = shuffle(sites);
      upcoming.push(build(queue.pop()!));
    }
  };
  if (matchMedia(HOVER_SCREEN).matches) loadAhead();

  const showing: { polaroid: HTMLElement; spot: Spot; fadeNow: () => void }[] = [];

  return () => {
    loadAhead();
    const ready = upcoming.findIndex((polaroid) => polaroid.querySelector('img')!.complete);
    const [polaroid] = upcoming.splice(Math.max(0, ready), 1);
    loadAhead();
    layer.append(polaroid);

    const area = layer.getBoundingClientRect();
    const body = portrait.getBoundingClientRect();
    const text = words.getBoundingClientRect();
    const margin = 20;
    const [halfWidth, halfHeight] = [polaroid.offsetWidth / 2, polaroid.offsetHeight / 2];

    // Roughly the head and the shoulders, as [left, top, right, bottom] within
    // the layer. All other positions are of a polaroid's middle.
    const person = [[0.31, 0.05, 0.69, 0.64], [0.08, 0.64, 0.92, 1]].map(([left, top, right, bottom]) => [
      body.left - area.left + left * body.width, body.top - area.top + top * body.height,
      body.left - area.left + right * body.width, body.top - area.top + bottom * body.height,
    ]);
    /** Share of a polaroid that is where the person is, at a given size. */
    const overPhoto = (x: number, y: number, scale = 1) => {
      const [w, h] = [halfWidth * scale, halfHeight * scale];
      const covered = person.map(([left, top, right, bottom]) => (
        Math.max(0, Math.min(x + w, right) - Math.max(x - w, left)) * Math.max(0, Math.min(y + h, bottom) - Math.max(y - h, top))));
      return (covered[0] + covered[1]) / (4 * w * h);
    };

    // The words are small and dark, so a screenshot behind them would hide them.
    const overWords = ({ x, y }: Spot) => (
      x + halfWidth > text.left - area.left && x - halfWidth < text.right - area.left
      && y + halfHeight > text.top - area.top && y - halfHeight < text.bottom - area.top);

    // Of the random spots where most of it shows, take the one farthest from the
    // polaroids already there.
    const others = showing.map((other) => other.spot);
    const clearance = (spot: Spot) => Math.min(...others.map((other) => Math.hypot(other.x - spot.x, other.y - spot.y)));
    const spots = Array.from({ length: 150 }, () => ({
      x: between(margin + halfWidth, area.width - margin - halfWidth),
      y: between(margin + halfHeight, area.height - margin - halfHeight),
    }));
    const clear = spots.filter((spot) => overPhoto(spot.x, spot.y) <= MOST_BEHIND_PHOTO && !overWords(spot));
    const peeking = Math.random() < PEEKING ? clear.filter((spot) => overPhoto(spot.x, spot.y) > 0.1) : [];
    const choice = (peeking.length ? peeking : clear).slice(0, 8);
    const spot = choice.length
      ? choice.reduce((best, next) => (clearance(next) > clearance(best) ? next : best))
      : spots.reduce((best, next) => (overPhoto(next.x, next.y) < overPhoto(best.x, best.y) ? next : best));

    const tilt = between(2, 9) * (Math.random() < 0.5 ? -1 : 1);
    polaroid.style.translate = `${spot.x - halfWidth}px ${spot.y - halfHeight}px`;

    // On hover it comes to the front, enlarges, straightens and moves to where it covers the least of
    // the person, within the edges. It still covers its old spot, so it can't
    // slip out from under the pointer.
    const [viewWidth, viewHeight] = [halfWidth * VIEWING_SCALE, halfHeight * VIEWING_SCALE];
    const lean = (Math.abs(tilt) * Math.PI) / 180;
    const slackX = Math.max(0, viewWidth - halfWidth * Math.cos(lean) - halfHeight * Math.sin(lean));
    const slackY = Math.max(0, viewHeight - halfHeight * Math.cos(lean) - halfWidth * Math.sin(lean));
    const steps = [0, -0.25, 0.25, -0.5, 0.5, -0.75, 0.75, -1, 1];
    const cost = ({ x, y }: Spot) => {
      const [viewX, viewY] = [spot.x + x, spot.y + y];
      const outside = Math.max(0, margin + viewWidth - viewX) + Math.max(0, viewX + viewWidth + margin - area.width)
        + Math.max(0, margin + viewHeight - viewY) + Math.max(0, viewY + viewHeight + margin - area.height);
      return outside * 10 + overPhoto(viewX, viewY, VIEWING_SCALE) * 1000 + Math.hypot(x, y) * 0.1;
    };
    const shift = steps.flatMap((x) => steps.map((y) => ({ x: x * slackX, y: y * slackY })))
      .reduce((best, next) => (cost(next) < cost(best) ? next : best));
    polaroid.style.setProperty('--shift-x', `${shift.x}px`);
    polaroid.style.setProperty('--shift-y', `${shift.y}px`);
    polaroid.style.setProperty('--straighten', `${-tilt}deg`);
    polaroid.style.setProperty('--viewing-scale', `${VIEWING_SCALE}`);

    const { grow, rest, fade } = TIMES;
    const total = grow + rest + fade;
    const grown = { rotate: `${tilt}deg`, scale: 1, opacity: 1 };
    const animation = polaroid.animate([
      { offset: 0, rotate: '0deg', scale: STARTING_SCALE, opacity: 0, easing: 'cubic-bezier(0.2, 0.75, 0.3, 1)' },
      { offset: grow / total, ...grown },
      { offset: (grow + rest) / total, ...grown },
      { offset: 1, ...grown, opacity: 0 },
    ], { duration: total, fill: 'both' });

    // Once grown, it stays while the pointer is on it, so it can be clicked.
    setTimeout(() => polaroid.classList.add('is-grown'), grow);
    polaroid.addEventListener('pointerenter', () => {
      animation.pause();
      animation.currentTime = Math.min(Number(animation.currentTime), grow + rest);
    });
    polaroid.addEventListener('pointerleave', () => animation.play());

    const entry = {
      polaroid,
      spot,
      fadeNow: () => { animation.currentTime = Math.max(Number(animation.currentTime), grow + rest); },
    };
    showing.push(entry);
    animation.finished.then(() => {
      polaroid.remove();
      showing.splice(showing.indexOf(entry), 1);
    }, () => {});
    showing.slice(0, -MOST_AT_ONCE).filter((old) => !old.polaroid.matches(':hover')).forEach((old) => old.fadeNow());
  };
}
