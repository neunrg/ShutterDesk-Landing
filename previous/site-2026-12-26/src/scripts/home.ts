import { once } from './once.ts';

// Only the front page: the lens ring, the roll of film and the contact sheet.
const one = <T extends Element>(selector: string): T => document.querySelector<T>(selector)!;
const still = matchMedia('(prefers-reduced-motion: reduce)');

// Pull focus: the ring moves --f, and each card follows a little after the one before it.
const pull = one<HTMLElement>('.pull');
const ring = one<HTMLInputElement>('#ring');
const racks = [...pull.querySelectorAll<HTMLElement>('[data-rack]')];
const smooth = (value: number): number => value * value * (3 - 2 * value);
const focus = (f: number): void => {
  pull.style.setProperty('--f', String(f));
  racks.forEach((rack) => {
    const late = Number(rack.dataset.rack) * 0.13;
    rack.style.setProperty('--k', smooth(Math.min(1, Math.max(0, f * 1.65 - late))).toFixed(3));
  });
  ring.setAttribute('aria-valuetext', f < 0.1 ? 'A busy season' : f > 0.9 ? 'In focus' : `${Math.round(f * 100)} percent in focus`);
};
const set = (f: number): void => {
  const held = Math.min(1, Math.max(0, f));
  ring.value = String(held * 1000);
  focus(held);
};
let turning = 0;
const turnTo = (goal: number, time: number): void => {
  cancelAnimationFrame(turning);
  const from = Number(ring.value) / 1000;
  const begin = performance.now();
  const step = (now: number): void => {
    const done = still.matches ? 1 : Math.min(1, (now - begin) / time);
    set(from + (goal - from) * smooth(done));
    if (done < 1) turning = requestAnimationFrame(step);
  };
  turning = requestAnimationFrame(step);
};

// The ring follows the finger, like one on a lens. A tap turns it all the way. Arrow keys work too.
let touched = false;
const take = (): void => {
  touched = true;
  cancelAnimationFrame(turning);
};
ring.addEventListener('input', () => {
  take();
  focus(Number(ring.value) / 1000);
});
const barrel = one<HTMLElement>('.barrel');
const travel = one<HTMLElement>('.barrel-scale');
let grip: { x: number; f: number; moved: boolean } | null = null;
barrel.addEventListener('pointerdown', (event) => {
  take();
  barrel.setPointerCapture(event.pointerId);
  grip = { x: event.clientX, f: Number(ring.value) / 1000, moved: false };
});
barrel.addEventListener('pointermove', (event) => {
  if (!grip) return;
  const way = event.clientX - grip.x;
  grip.moved ||= Math.abs(way) > 4;
  if (grip.moved) set(grip.f + way / travel.offsetWidth);
});
barrel.addEventListener('pointerup', () => {
  if (grip && !grip.moved) turnTo(grip.f < 0.5 ? 1 : 0, 1600);
  grip = null;
});
barrel.addEventListener('pointercancel', () => { grip = null; });
set(0);

// The first time it is in sight it turns once by itself, after time to read the messages.
once(barrel, 0.25, () => setTimeout(() => touched || turnTo(1, 4200), 2600));
once(one('.roll'), 0.5, () => one('.roll').classList.add('seen'));
once(one('.contact'), 0.35, () => one('.contact .pick').classList.add('on'));

// The contact sheet: a loupe over the frame, and a grease pencil for the ones you like.
const ZOOM = 2.6;
const loupe = document.createElement('div');
loupe.className = 'loupe';
loupe.setAttribute('aria-hidden', 'true');
one('.contact').append(loupe);
document.querySelectorAll<HTMLElement>('[data-loupe]').forEach((frame) => {
  const picture = frame.querySelector('img')!;
  frame.addEventListener('click', () => frame.querySelector('.pick')!.classList.toggle('on'));
  frame.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = picture.getBoundingClientRect();
    const sheet = loupe.parentElement!.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const half = loupe.offsetWidth / 2;
    loupe.style.backgroundImage = `url("${picture.currentSrc || picture.src}")`;
    loupe.style.backgroundSize = `${box.width * ZOOM}px ${box.height * ZOOM}px`;
    loupe.style.backgroundPosition = `${half - x * ZOOM}px ${half - y * ZOOM}px`;
    loupe.style.translate = `${event.clientX - sheet.left - half}px ${event.clientY - sheet.top - half}px`;
    loupe.classList.add('on');
  });
  frame.addEventListener('pointerleave', () => loupe.classList.remove('on'));
});

