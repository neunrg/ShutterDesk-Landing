// The three facts that change when something moves. Nothing else knows an address.
export const SITE = 'https://shutterdesk.in';
/** Where the app itself lives: sign in and the free trial open there. */
export const APP = 'https://quote-orbit.neunrgtech.workers.dev';
/** Keep in step with the app: Admin, Pricing & trial. */
export const TRIAL_DAYS = 14;

export const SIGN_UP = `${APP}/signup`;
export const SIGN_IN = `${APP}/login`;

/** How to reach us. Shown on the contact page and given to search engines. */
export const PHONE = '+917574996656';
export const PHONE_SHOWN = '75 74 99 66 56';
export const CITY = 'Rajkot';
export const REGION = 'Gujarat';

// ---- Services. Each one is off, and leaves nothing on the page, while its value is empty. ----
/** Where a visit is reported (worker/, docs/VISITOR_TRACKING_TELEGRAM.md). Fill it in after the worker is deployed. */
export const VISITS: string = ''; // 'https://shutter-desk-visits.neunrgtech.workers.dev/visit'
/** Google Analytics 4, "G-…". It loads only for a visitor who agrees. */
export const GA_ID: string = '';
/** Only the content of the meta tag. Not needed when the domain is verified through DNS. */
export const GOOGLE_VERIFICATION: string = '';
export const BING_VERIFICATION: string = '';
/** Our own profiles: name, address, and the words of the link. Footer, contact page and search engines read it. */
export const SOCIAL: Array<[string, string, string]> = [['Instagram', 'https://www.instagram.com/shutter_desk/', '@shutter_desk']];
