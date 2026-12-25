// What the landing page says to people and to search engines. The page shows the
// questions; scripts/prerender.mjs puts the same ones in the structured data.
// It names the problem and what is better after, never how the app does it, and no price.
import { DEFAULT_PRICING } from '../../shared/catalog';
import type { IconName } from '../components/Brand';

export const NAME = 'Shutter Desk';
export const TITLE = 'Shutter Desk: Photography Studio Management Software';
export const DESCRIPTION = `Photography studio software for India. No lost leads, double bookings, late albums or forgotten balances. Free for ${DEFAULT_PRICING.trialDays} days, nothing to pay.`;
export const HEADLINE = 'Photography studio software that forgets nothing';

// Messages every studio has had: who sent it, when, and what they wrote.
export const MESSAGES: Array<{ from: string; at: string; text: string }> = [
  { from: 'New client', at: 'Mon, 9:12 pm', text: 'I asked for a quote last week. We booked someone else.' },
  { from: 'Cinematographer', at: 'Fri, 7:40 am', text: 'Tomorrow? I am already on another shoot tomorrow.' },
  { from: 'Bride', at: 'Sun, 11:05 am', text: 'It has been three months. When is our album coming?' },
  { from: 'Client', at: 'Sat, 6:30 pm', text: 'You said the drone was included. It was on the call.' },
  { from: 'Accountant', at: 'Tue, 4:18 pm', text: 'Did the second part from the March wedding ever come in?' },
  { from: 'Editor', at: 'Thu, 1:22 am', text: 'Which film goes first? Nobody told me.' },
];

export const HIGHLIGHTS: Array<{ icon: IconName; title: string; text: string }> = [
  { icon: 'sales', title: 'No lead goes cold', text: 'You always know who is still waiting to hear from you.' },
  { icon: 'crew', title: 'Nobody is booked twice', text: 'You hear about a clash while planning, not at the venue.' },
  { icon: 'quotes', title: 'No promise is forgotten', text: 'What the client was told is what your team sees.' },
  { icon: 'editing', title: 'No album is left behind', text: 'Everything you still owe a client stays in plain sight.' },
  { icon: 'payments', title: 'No balance slips away', text: 'You know who has paid, who has not, and since when.' },
  { icon: 'users', title: 'No price reaches the crew', text: 'Your team sees the work. The amounts stay with you.' },
];

export const KINDS: Array<[string, string]> = [
  ['Wedding photographers', 'Haldi to reception, a crew for each function'],
  ['Pre-wedding shoots', 'Two outfits, one location, a date to hold'],
  ['Maternity and baby', 'A gentle hour in the studio, an album after'],
  ['Portrait studios', 'Short sessions, many a week, none forgotten'],
  ['Event photographers', 'Two halls, three cameras, one client'],
  ['Product and fashion', 'Forty items, a stylist, a delivery date'],
  ['Food and interiors', 'Half a day on site, images by Friday'],
  ['Filmmakers', 'Shoot days, edit rounds, payment in parts'],
];

export const questions = (days: number): Array<[string, string]> => [
  ['Is the trial really free?', `Yes. Everything is open for ${days} days. We ask for no card and no payment, and nothing is ever charged by itself.`],
  ['What does Shutter Desk cost after the trial?', 'Pricing is coming soon. Until then there is nothing to buy.'],
  [`What happens after ${days} days?`, 'Nothing is deleted. Your records stay where they are and you can download them.'],
  ['How do I get in?', `Tell us about your studio. A person reads every request and messages you when your login is open. Your ${days} days start then, not before.`],
  ['Is it only for wedding photographers?', 'No. Weddings, maternity, portraits, events, products, fashion, food, interiors and films all work the same way. Only the kind of shoot changes.'],
  ['Does it handle quotations with GST?', 'Yes. Your client gets a clean quotation in your name, with or without GST.'],
  ['Does it work on a phone?', 'Yes, on any phone, tablet or computer with a browser. There is nothing to install.'],
];
