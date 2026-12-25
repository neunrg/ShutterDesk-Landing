import { once } from './once.ts';

const one = <T extends Element>(selector: string): T => document.querySelector<T>(selector)!;

const bar = one<HTMLElement>('#bar');
const settle = (): void => { bar.toggleAttribute('data-top', scrollY < 12); };
addEventListener('scroll', settle, { passive: true });
settle();

const menu = one<HTMLElement>('#menu');
const opener = one<HTMLButtonElement>('#open-menu');
const show = (open: boolean): void => {
  menu.hidden = !open;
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

// Drawings that finish themselves the first time they are in sight (styles/motion.css).
document.querySelectorAll('[data-once]').forEach((drawing) => once(drawing, 0.35, () => drawing.classList.add('seen')));
