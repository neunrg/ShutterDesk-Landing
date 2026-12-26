// The switch on the privacy page: this browser is counted, or it is not.
import { asksNot, keep, recall, STATISTICS, UNCOUNTED } from './choice.ts';

const button = document.querySelector<HTMLButtonElement>('#uncount')!;
const state = document.querySelector<HTMLElement>('#uncount-state')!;
const show = (): void => {
  const out = recall(UNCOUNTED) !== null;
  button.hidden = asksNot;
  button.textContent = out ? 'Count this browser again' : 'Do not count this browser';
  state.textContent = asksNot ? 'Your browser asks websites not to track it, so it is not counted.' : out ? 'This browser is not counted.' : 'This browser is counted.';
};
button.addEventListener('click', () => {
  const out = recall(UNCOUNTED) === null;
  if (!keep(UNCOUNTED, out ? '1' : null)) {
    state.textContent = 'This browser does not let us remember that, so it is not counted anyway.';
    return;
  }
  // A new choice takes back an earlier yes, and the marks it left.
  keep(STATISTICS, null);
  if (out) {
    keep('visit', null);
    document.cookie.split('; ').map((cookie) => cookie.split('=')[0]).filter((name) => name.startsWith('_ga')).forEach((name) => {
      for (const domain of ['', `; domain=.${location.hostname}`]) document.cookie = `${name}=; max-age=0; path=/${domain}`;
    });
  }
  show();
});
show();
