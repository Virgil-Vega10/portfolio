// Drops polaroids of websites into the white space beside the portrait.

import { HOVER_SCREEN } from './blotches';

interface Site { name: string; url: string; image: string }

const MOST_AT_ONCE = 6; // past this, the oldest one starts to fade
const LOADED_AHEAD = 6;
const FALLING_SCALE = 1.35; // how much bigger it looks before it lands
const VIEWING_SCALE = 1.75; // while the pointer is on it
const TIMES = { fall: 650, rest: 3800, fade: 1400 }; // ms

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const between = (low: number, high: number) => low + Math.random() * Math.max(0, high - low);

function shuffle<T>(items: T[]): T[] {
  return items.map((item) => [Math.random(), item] as const).sort(([a], [b]) => a - b).map(([, item]) => item);
}

/** Returns a function that drops the next polaroid, on the side of the portrait the pointer is on. */
export function preparePolaroids(hero: HTMLElement): (clientX: number) => void {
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

  const showing: { polaroid: HTMLElement; fadeNow: () => void }[] = [];

  return (clientX) => {
    loadAhead();
    const ready = upcoming.findIndex((polaroid) => polaroid.querySelector('img')!.complete);
    const [polaroid] = upcoming.splice(Math.max(0, ready), 1);
    loadAhead();
    layer.append(polaroid);

    const area = layer.getBoundingClientRect();
    const body = portrait.getBoundingClientRect();
    const copy = words.getBoundingClientRect();
    const isLeft = clientX < body.left + body.width / 2;
    const margin = 20;
    const [halfWidth, halfHeight] = [polaroid.offsetWidth / 2, polaroid.offsetHeight / 2];

    // The white space: beside the shoulders, and below the words on the right.
    // Positions are of the polaroid's middle, within the layer.
    const shoulder = body.left - area.left + body.width * (isLeft ? 0.1 : 0.9);
    const [farLeft, farRight] = [margin + halfWidth, area.width - margin - halfWidth];
    const [left, right] = isLeft ? [farLeft, shoulder - halfWidth] : [Math.min(shoulder + halfWidth, farRight), farRight];
    const bottom = area.height - margin - halfHeight;
    const top = Math.min(bottom, (isLeft ? body.top + body.height * 0.15 : copy.bottom + margin) - area.top + halfHeight);

    // Of a few random spots, take the one farthest from the polaroids already there.
    const others = [...layer.querySelectorAll<HTMLElement>('.c-polaroid')].filter((other) => other !== polaroid)
      .map((other) => other.getBoundingClientRect())
      .map((box) => ({ x: box.left + box.width / 2 - area.left, y: box.top + box.height / 2 - area.top }));
    const clearance = (spot: { x: number; y: number }) => Math.min(...others.map((other) => Math.hypot(other.x - spot.x, other.y - spot.y)));
    const spots = Array.from({ length: 8 }, () => ({ x: between(left, right), y: between(top, bottom) }));
    const spot = spots.reduce((best, next) => (clearance(next) > clearance(best) ? next : best));

    const tilt = between(2, 9) * (Math.random() < 0.5 ? -1 : 1);
    polaroid.style.translate = `${spot.x - halfWidth}px ${spot.y - halfHeight}px`;

    // On hover it grows, straightens and moves clear of the edges, the portrait
    // and the words. It still covers its old spot, so it can't slip out from
    // under the pointer.
    const [viewWidth, viewHeight] = [halfWidth * VIEWING_SCALE, halfHeight * VIEWING_SCALE];
    const lean = (Math.abs(tilt) * Math.PI) / 180;
    const slackX = Math.max(0, viewWidth - halfWidth * Math.cos(lean) - halfHeight * Math.sin(lean));
    const slackY = Math.max(0, viewHeight - halfHeight * Math.cos(lean) - halfWidth * Math.sin(lean));
    const besidePortrait = isLeft ? Math.min(spot.x, shoulder - viewWidth) : Math.max(spot.x, shoulder + viewWidth);
    const viewX = clamp(besidePortrait, margin + viewWidth, area.width - margin - viewWidth);
    const viewY = Math.min(isLeft ? spot.y : Math.max(spot.y, copy.bottom - area.top + margin + viewHeight), area.height - margin - viewHeight);
    polaroid.style.setProperty('--shift-x', `${clamp(viewX - spot.x, -slackX, slackX)}px`);
    polaroid.style.setProperty('--shift-y', `${clamp(viewY - spot.y, -slackY, slackY)}px`);
    polaroid.style.setProperty('--straighten', `${-tilt}deg`);
    polaroid.style.setProperty('--viewing-scale', `${VIEWING_SCALE}`);

    // Seen from above: it shrinks as it falls away from you and lands on the page.
    const { fall, rest, fade } = TIMES;
    const total = fall + rest + fade;
    const landed = { rotate: `${tilt}deg`, scale: 1, opacity: 1 };
    const animation = polaroid.animate([
      { offset: 0, rotate: `${tilt - 6 * Math.sign(tilt)}deg`, scale: FALLING_SCALE, opacity: 0, easing: 'cubic-bezier(0.45, 0, 0.7, 0.9)' },
      { offset: fall / total, ...landed },
      { offset: (fall + rest) / total, ...landed },
      { offset: 1, ...landed, opacity: 0 },
    ], { duration: total, fill: 'both' });
    // Its shadow tightens as it gets closer to the page.
    const landing = polaroid.animate([{ boxShadow: '0 0 0 1px rgb(5 7 15 / 0.03), 0 4rem 4rem -1rem rgb(5 7 15 / 0.2)' }, {}], { duration: fall, easing: 'ease-in' });

    // Once landed, it stays while the pointer is on it, so it can be clicked.
    landing.finished.then(() => polaroid.classList.add('is-landed'), () => {});
    polaroid.addEventListener('pointerenter', () => {
      animation.pause();
      animation.currentTime = Math.min(Number(animation.currentTime), fall + rest);
    });
    polaroid.addEventListener('pointerleave', () => animation.play());

    const entry = {
      polaroid,
      fadeNow: () => { animation.currentTime = Math.max(Number(animation.currentTime), fall + rest); },
    };
    showing.push(entry);
    animation.finished.then(() => {
      polaroid.remove();
      showing.splice(showing.indexOf(entry), 1);
    }, () => {});
    showing.slice(0, -MOST_AT_ONCE).filter((old) => !old.polaroid.matches(':hover')).forEach((old) => old.fadeNow());
  };
}
