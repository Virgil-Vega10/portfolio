/** The logo draws itself once the page has uncovered it, while the rest of the footer fades in. */
export function drawLogo(footer: HTMLElement, page: HTMLElement): void {
  const logo = footer.querySelector<HTMLElement>('.js-stretchy');
  if (!logo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  footer.classList.add('is-waiting');

  const play = () => {
    removeEventListener('scroll', look);
    footer.removeEventListener('focusin', play);
    footer.classList.replace('is-waiting', 'is-playing');
    const pens: SVGPathElement[] = [];
    const strokes: Promise<unknown>[] = [];
    for (const shape of logo.querySelectorAll('path')) {
      // The line keeps its width at every size, so its dashes are measured on the screen too.
      const scale = shape.getScreenCTM()!.a;
      const loops = shape.getAttribute('d')!.split(/(?=M)/).filter((d) => d.trim()).map((d) => {
        const pen = shape.cloneNode() as SVGPathElement;
        pen.setAttribute('d', d);
        pen.classList.add('is-pen');
        return pen;
      });
      shape.after(...loops);
      for (const pen of loops) {
        const long = pen.getTotalLength() * scale + 1;
        pen.style.strokeDasharray = `${long}`;
        strokes.push(pen.animate({ strokeDashoffset: [long, 0] }, {
          duration: 1500, delay: pens.push(pen) * 110, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'both',
        }).finished);
      }
    }
    Promise.allSettled(strokes).then(() => {
      footer.classList.remove('is-playing');
      for (const pen of pens) pen.remove();
    });
  };
  // The footer lies still beneath the page, so what counts is where the page ends.
  const look = () => {
    const { top, height } = logo.getBoundingClientRect();
    if (page.getBoundingClientRect().bottom < top + height / 2) play();
  };
  addEventListener('scroll', look, { passive: true });
  footer.addEventListener('focusin', play);
  look();
}
