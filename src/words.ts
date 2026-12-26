// Every word of the page, for people and for search engines.
// It names the problem and what is better after. Never how the app does it, and no price.
import { TRIAL_DAYS } from './config.ts';

export const NAME = 'Shutter Desk';
export const TITLE = 'Shutter Desk: Photography Studio Management Software';
export const DESCRIPTION = `Shutter Desk is photography studio software for India. No lost leads, double bookings, late albums or forgotten balances. Free for ${TRIAL_DAYS} days, nothing to pay.`;
export const HEADLINE = 'Photography studio software that forgets nothing';

export const NAV: Array<[string, string]> = [
  ['/#focus', 'What changes'],
  ['/#kinds', 'Who it is for'],
  ['/#trial', 'Free trial'],
  ['/blog/', 'Blog'],
  ['/about/', 'About'],
  ['/contact/', 'Contact'],
];

export const ABOUT = {
  title: 'About Shutter Desk: Made for Photography Studios',
  description: 'Shutter Desk is made in Rajkot, Gujarat, for the people who photograph India. Why it exists, what the name means and what we promise every studio.',
  headline: 'Made for the work around the photograph',
  intro: 'A shutter is open for a fraction of a second. The work that gets you there, and the work that follows, goes on for months.',
};
export const PROMISES: Array<[string, string]> = [
  ['Your records are yours', 'You can download them. When a trial ends, nothing is deleted.'],
  ['A person answers', 'Every request to join is read by someone, and someone writes back.'],
  ['For every kind of studio', 'Weddings, babies, products, food, films. One person or a team of twenty.'],
  ['No made-up praise', 'You will find no invented reviews or numbers here. Try it on a real shoot and decide for yourself.'],
];

export const BRAND = {
  title: 'Shutter Desk Logo and Brand: The Idea, the Files',
  description: 'The thinking behind the Shutter Desk logo: two shutter blades, one point in focus. See how it is built and how it moves, and download the logo files.',
  headline: 'Everything moves. One point holds',
  intro: 'That is a photograph. It is also a good day in a studio, and it is the whole idea of our logo.',
};

export const PRIVACY = {
  title: 'Privacy on shutterdesk.in | Shutter Desk',
  description: 'What the Shutter Desk website knows about a visit, what it does not, who helps us run it, and how to be left out or ask a question. In plain words.',
  headline: 'What this website knows about you',
  intro: 'Little, and we would like to keep it that way. This page is about shutterdesk.in.',
  changed: '2026-12-26',
};

export const CONTACT = {
  title: 'Contact Shutter Desk: Rajkot, Gujarat, India',
  description: 'Talk to the people who make Shutter Desk, the studio software for photographers. Call or message 75 74 99 66 56. We are in Rajkot, Gujarat, India.',
  headline: 'Talk to a person',
};

export const BLOG = {
  title: 'Blog for Photography Studios in India | Shutter Desk',
  description: 'Wedding dates, GST, copyright, drone rules and data protection, explained in plain words for photographers in India. Every article names its sources.',
  headline: 'Notes for people who run a studio',
  intro: 'The dates, the rules and the money, in plain words. Every article names its sources.',
};

// A message every studio has had, and the same thing once it is in focus.
export const FOCUS: Array<{ from: string; text: string; title: string; after: string }> = [
  { from: 'New client', text: 'I asked for a quote last week. We booked someone else.', title: 'No lead goes cold', after: 'You always know who is still waiting to hear from you.' },
  { from: 'Cinematographer', text: 'Tomorrow? I am already on another shoot tomorrow.', title: 'Nobody is booked twice', after: 'You hear about a clash while planning, not at the venue.' },
  { from: 'Mother of the baby', text: 'It has been three months. When is our album coming?', title: 'No album is left behind', after: 'Everything you still owe a client stays in plain sight.' },
  { from: 'Brand manager', text: 'You said the drone was included. It was on the call.', title: 'No promise is forgotten', after: 'What the client was told is what your team sees.' },
  { from: 'Accountant', text: 'Did the second part from the March shoot ever come in?', title: 'No balance slips away', after: 'You know who has paid, who has not, and since when.' },
  { from: 'Editor', text: 'Which film goes first? Nobody told me.', title: 'Nobody waits to be told', after: 'Your editor knows what is next without calling you.' },
];

export const KINDS: Array<{ name: string; text: string }> = [
  { name: 'Wedding photographers', text: 'Haldi to reception, a crew for each function' },
  { name: 'Pre-wedding shoots', text: 'Two outfits, one location, a date to hold' },
  { name: 'Maternity and baby', text: 'A gentle hour in the studio, an album after' },
  { name: 'Portrait studios', text: 'Short sessions, many a week, none forgotten' },
  { name: 'Event photographers', text: 'Two halls, three cameras, one client' },
  { name: 'Product and fashion', text: 'Forty items, a stylist, a delivery date' },
  { name: 'Food and interiors', text: 'Half a day on site, images by Friday' },
  { name: 'Filmmakers', text: 'Shoot days, edit rounds, payment in parts' },
];

export const BACK = [
  { title: 'Your evenings', text: 'No more going through chats, sheets and diaries at midnight to be sure.' },
  { title: 'Your good name', text: 'What was promised is what arrives, on the day you said.' },
  { title: 'Your privacy', text: 'The crew sees the work. The amounts stay with you.' },
] as const;

export const STEPS: Array<{ when: string; title: string; text: string }> = [
  { when: 'Today', title: 'Tell us about your studio', text: 'Your name, your mobile and where you work. That is enough.' },
  { when: 'Next', title: 'A person reads it', text: 'We message you ourselves when your login is open.' },
  { when: 'Day 1', title: 'Your days begin', text: 'They count from the day you get in, not from the day you asked.' },
  { when: `Day ${TRIAL_DAYS}`, title: 'You decide', text: 'Nothing is charged by itself, and nothing is deleted.' },
];

export const FACTS: Array<[string, string]> = [
  ['What is open', 'Everything, for you and your team'],
  ['Card or payment', 'Not asked for'],
  ['Your records after it', 'Kept, and yours to download'],
  ['Pricing', 'Coming soon'],
];

export const QUESTIONS: Array<[string, string]> = [
  ['Is the trial really free?', `Yes. Everything is open for ${TRIAL_DAYS} days. We ask for no card and no payment, and nothing is ever charged by itself.`],
  ['What does Shutter Desk cost after the trial?', 'Pricing is coming soon. Until then there is nothing to buy.'],
  [`What happens after ${TRIAL_DAYS} days?`, 'Nothing is deleted. Your records stay where they are and you can download them.'],
  ['How do I get in?', `Tell us about your studio. A person reads every request and messages you when your login is open. Your ${TRIAL_DAYS} days start then, not before.`],
  ['Is it only for wedding photographers?', 'No. Weddings, maternity, portraits, events, products, fashion, food, interiors and films all work the same way. Only the kind of shoot changes.'],
  ['Does it handle quotations with GST?', 'Yes. Your client gets a clean quotation in your name, with or without GST.'],
  ['Does it work on a phone?', 'Yes, on any phone, tablet or computer with a browser. There is nothing to install.'],
];
