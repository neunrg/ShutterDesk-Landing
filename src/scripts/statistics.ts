// Google Analytics 4, only after a yes. Before that nothing is loaded from Google.
import { GA_ID, SIGN_UP, SITE } from '../config.ts';
import { keep, mayCount, recall, STATISTICS } from './choice.ts';

const layer: unknown[] = ((window as unknown as { dataLayer?: unknown[] }).dataLayer ??= []);
// Google reads the `arguments` object itself, not an array.
function gtag(..._: unknown[]): void { layer.push(arguments); }

const start = (): void => {
  const file = document.createElement('script');
  file.async = true;
  file.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(file);
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', GA_ID, { allow_google_signals: false });
  document.addEventListener('click', (event) => {
    const href = (event.target as Element).closest('a')?.href ?? '';
    if (href === SIGN_UP) gtag('event', 'start_trial_click');
    else if (href.startsWith('tel:')) gtag('event', 'contact_click', { method: 'phone' });
    else if (href.startsWith('https://wa.me/')) gtag('event', 'contact_click', { method: 'whatsapp' });
  });
};

if (location.hostname === new URL(SITE).hostname && mayCount()) {
  const said = recall(STATISTICS);
  const question = document.querySelector<HTMLElement>('#statistics')!;
  if (said === 'yes') start();
  else if (said === null) question.hidden = false;
  question.querySelectorAll<HTMLButtonElement>('button').forEach((button) => button.addEventListener('click', () => {
    question.hidden = true;
    keep(STATISTICS, button.value);
    if (button.value === 'yes') start();
  }));
}
