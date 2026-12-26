// Tells our own counter (worker/) that a visit has begun: once, not once a page. A visit ends after
// 30 quiet minutes. Nothing here can break the page: the message is sent and forgotten.
import { SITE, VISITS } from '../config.ts';
import { keep, mayCount, recall } from './choice.ts';

const KEY = 'visit';
const QUIET = 30 * 60_000;
const ACTS = ['pointerdown', 'keydown', 'scroll'] as const;

const begin = (): void => {
  const now = Date.now();
  const going = now - Number(recall(KEY)) < QUIET;
  // Without a memory every page would look like a new visit, so then nothing is sent.
  if (!keep(KEY, String(now)) || going) return;
  const tags = new URLSearchParams(location.search);
  let from = '';
  try { from = new URL(document.referrer).hostname; } catch { /* no page before this one */ }
  navigator.sendBeacon(VISITS, JSON.stringify({
    id: crypto.randomUUID(),
    path: location.pathname,
    from: from === location.hostname ? '' : from,
    touch: navigator.maxTouchPoints > 1,
    utm: { source: tags.get('utm_source') ?? '', medium: tags.get('utm_medium') ?? '', campaign: tags.get('utm_campaign') ?? '' },
  }));
};

// A person looks for two seconds, or does something. A page opened in the background waits until it is seen.
const wait = (): void => {
  if (document.visibilityState !== 'visible') return;
  document.removeEventListener('visibilitychange', wait);
  const act = (): void => {
    clearTimeout(timer);
    ACTS.forEach((name) => removeEventListener(name, act));
    begin();
  };
  const timer = setTimeout(act, 2000);
  ACTS.forEach((name) => addEventListener(name, act, { passive: true }));
};
if (location.hostname === new URL(SITE).hostname && mayCount()) {
  document.addEventListener('visibilitychange', wait);
  wait();
}
