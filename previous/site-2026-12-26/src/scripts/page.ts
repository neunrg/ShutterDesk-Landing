import './halftone.ts';
import { once } from './once.ts';

const one = <T extends Element>(selector: string): T => document.querySelector<T>(selector)!;

// The bar on top takes the light of the section under it.
const bar = one<HTMLElement>('#bar');
const dark = [...document.querySelectorAll<HTMLElement>('main [data-under-bar], footer')];
let asked = false;
const settle = (): void => {
  asked = false;
  bar.toggleAttribute('data-top', scrollY < 12);
  const covered = dark.some((section) => {
    const box = section.getBoundingClientRect();
    return box.top <= 32 && box.bottom > 32;
  });
  if (covered) bar.dataset.theme = 'dark';
  else delete bar.dataset.theme;
};
addEventListener('scroll', () => {
  if (!asked) requestAnimationFrame(settle);
  asked = true;
}, { passive: true });
settle();

const menu = one<HTMLElement>('#menu');
const opener = one<HTMLButtonElement>('#open-menu');
const show = (open: boolean): void => {
  menu.hidden = !open;
  bar.toggleAttribute('data-open', open);
  opener.setAttribute('aria-expanded', String(open));
  opener.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
opener.addEventListener('click', () => show(menu.hidden));
menu.addEventListener('click', (event) => (event.target as Element).closest('a') && show(false));
addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menu.hidden) return;
  show(false);
  opener.focus();
});

document.querySelectorAll('.desk').forEach((desk) => once(desk, 0.4, () => desk.classList.add('seen')));

// The point in the logo looks where you look. It never leaves the space between the blades.
const eye = one<SVGCircleElement>('#bar .eye');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = eye.getBoundingClientRect();
    const [x, y] = [event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2];
    const far = Math.hypot(x, y) || 1;
    const reach = 6 * Math.min(1, far / 240);
    eye.style.translate = `${((x / far) * reach).toFixed(2)}px ${((y / far) * reach).toFixed(2)}px`;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { eye.style.translate = ''; });
}
