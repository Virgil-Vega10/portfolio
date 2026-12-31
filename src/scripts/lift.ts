const REACH = 90; // px from the mouse to the edge of a note
const RISE = 62; // px that its bottom edge comes off the screen

// Lifts the sticky note closest to the mouse by its bottom edge, so it is easier to read.
export function liftNotes(area: HTMLElement): void {
  if (!matchMedia('(hover: hover)').matches) return;
  const notes = [...area.querySelectorAll<HTMLElement>('.js-lift')];
  let lifted: HTMLElement | null = null;

  const lift = (note: HTMLElement | null) => {
    if (note === lifted) return;
    lifted?.classList.remove('is-lifted');
    lifted = note;
    // Long notes need a smaller angle to come up as far.
    note?.style.setProperty('--lift', `${Math.asin(Math.min(0.26, RISE / note.offsetHeight)).toFixed(3)}rad`);
    note?.classList.add('is-lifted');
  };

  area.addEventListener('pointermove', (event) => {
    let closest: HTMLElement | null = null;
    let nearest = REACH;
    for (const note of notes) {
      const box = note.getBoundingClientRect();
      const distance = Math.hypot(
        Math.max(box.left - event.clientX, 0, event.clientX - box.right),
        Math.max(box.top - event.clientY, 0, event.clientY - box.bottom),
      );
      // Another note has to be clearly closer, or two would keep taking turns.
      if (distance + (note === lifted ? 0 : 12) < nearest) { nearest = distance; closest = note; }
    }
    lift(closest);
  });
  area.addEventListener('pointerleave', () => lift(null));
}
