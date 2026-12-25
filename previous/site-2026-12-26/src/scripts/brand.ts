// The film on the brand page. One number, how far the section is scrolled, sets every part.
import { once } from './once.ts';
const one = <T extends Element>(selector: string): T => document.querySelector<T>(selector)!;
const story = one<HTMLElement>('.story');
const art = one<SVGSVGElement>('.story-art');
const parts = { logo: one('.story-logo'), a: one('.story-a'), b: one('.story-b'), name: one('.story-name'), dot: one('.story-dot'), brackets: one('.story-brackets') };
const lines = [...document.querySelectorAll<HTMLElement>('.story-lines li')];
const things = [...document.querySelectorAll<SVGCircleElement>('.things circle')].map((circle, index) => ({ circle, x: Number(circle.getAttribute('cx')), y: Number(circle.getAttribute('cy')), o: Number(circle.getAttribute('opacity')), way: index * 2.4 }));

const clamp = (value: number): number => Math.min(1, Math.max(0, value));
const part = (p: number, from: number, to: number): number => clamp((p - from) / (to - from));
const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

let shown = -1; // follows the scroll with a little weight, like something real
let frame = 0;
const draw = (now: number): void => {
  const box = story.getBoundingClientRect();
  const goal = clamp(-box.top / (box.height - innerHeight));
  shown = shown < 0 ? goal : mix(shown, goal, 0.12);
  const p = shown;
  const seconds = now / 1000;
  const wide = Math.min(1440, (900 * art.clientWidth) / art.clientHeight); // what the slice leaves visible

  const close = ease(part(p, 0.2, 0.5));
  const found = part(p, 0.5, 0.62);
  const settle = ease(part(p, 0.72, 0.9));

  // The things drift and sag; when the blades come they are swept aside.
  const swept = ease(part(p, 0.24, 0.5));
  for (const { circle, x, y, o, way } of things) {
    const push = 1 + swept * 1.1;
    const [left, top] = [(x + Math.sin(seconds * 0.5 + way) * 26) * push, (y + Math.cos(seconds * 0.4 + way) * 20 + p * 260 * (0.4 + (way % 1))) * push];
    const behind = Math.abs(left) < 440 && top > 215 && top < 400 ? 0.12 : 1; // stays out of the way of the words
    circle.setAttribute('cx', left.toFixed(1));
    circle.setAttribute('cy', top.toFixed(1));
    circle.setAttribute('opacity', (o * (1 - swept) * behind).toFixed(3));
  }

  // Mark alone and large, then the whole logo, always inside what is visible.
  const large = Math.min(4, (wide * 0.56) / 80);
  const whole = Math.min(2, (wide * 0.84) / 394);
  const size = mix(large, whole, settle);
  parts.logo.setAttribute('transform', `translate(${(-157 * whole * settle).toFixed(1)} ${mix(-90, -70, settle).toFixed(1)}) scale(${size.toFixed(3)})`);
  // The blades turn in from outside, like those of an iris.
  const turn = (1 - close) * 100;
  const far = 1 + (1 - close) * 5;
  parts.a.setAttribute('transform', `rotate(${turn.toFixed(1)}) scale(${far.toFixed(3)})`);
  parts.b.setAttribute('transform', `rotate(${turn.toFixed(1)}) scale(${far.toFixed(3)})`);
  parts.a.setAttribute('opacity', String(part(p, 0.18, 0.28)));
  parts.b.setAttribute('opacity', String(part(p, 0.18, 0.28)));

  // One of the hundred is the point. It wanders, is searched for, and holds.
  const loose = 1 - ease(part(p, 0.34, 0.56));
  parts.dot.setAttribute('transform', `translate(${((-46 + Math.sin(seconds * 0.7) * 9) * loose).toFixed(2)} ${((30 + Math.cos(seconds * 0.6) * 8) * loose).toFixed(2)}) scale(${mix(0.42, 1, 1 - loose).toFixed(3)})`);
  parts.dot.classList.toggle('found', found > 0.55);
  const search = 1 + (1 - found) * 0.9 + Math.sin(found * Math.PI * 3) * 0.12 * (1 - found);
  parts.brackets.setAttribute('transform', `scale(${search.toFixed(3)})`);
  parts.brackets.setAttribute('opacity', String(part(p, 0.46, 0.52) * (1 - part(p, 0.68, 0.74))));
  parts.name.setAttribute('opacity', String(part(p, 0.82, 0.94)));

  // No sentence while the blades are on their way: they need the whole stage.
  [[-1, 0.18], [0.44, 0.55], [0.58, 0.72], [0.8, 2]].forEach(([from, to], index) => {
    const here = Math.min(part(p, from, from + 0.05), 1 - part(p, to - 0.04, to + 0.01));
    lines[index].style.opacity = String(here);
    lines[index].style.filter = here < 1 ? `blur(${((1 - here) * 10).toFixed(1)}px)` : '';
  });
  frame = requestAnimationFrame(draw);
};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  }).observe(story);
}

document.querySelectorAll('.plan, .paces').forEach((element) => once(element, 0.35, () => element.classList.add('seen')));

// A colour is copied with one click; the word under it says so.
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) =>
  button.addEventListener('click', async () => {
    const said = button.querySelector('[data-said]')!;
    const before = button.dataset.copy!;
    try {
      await navigator.clipboard.writeText(before);
      said.textContent = 'Copied';
    } catch {
      said.textContent = before; // no permission: the value is still there to read
    }
    setTimeout(() => { said.textContent = before; }, 1400);
  }),
);
