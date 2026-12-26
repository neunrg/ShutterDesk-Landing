// What search engines are told, in one place, so no two pages disagree about who we are.
import { CITY, PHONE, REGION, SITE, SOCIAL } from './config.ts';
import { NAME } from './words.ts';

export const id = (name: string) => ({ '@id': `${SITE}/#${name}` });
export const ORG = {
  '@type': 'Organization',
  ...id('org'),
  name: NAME,
  // Other sites and shops have a similar name: this says which one we are.
  disambiguatingDescription: `Maker of the ${NAME} studio management software for photographers in India, from ${CITY}, ${REGION}`,
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/icon-512.png`, width: 512, height: 512 },
  telephone: PHONE,
  address: { '@type': 'PostalAddress', addressLocality: CITY, addressRegion: REGION, addressCountry: 'IN' },
  contactPoint: { '@type': 'ContactPoint', telephone: PHONE, contactType: 'customer support', areaServed: 'IN' },
  areaServed: 'IN',
  ...(SOCIAL.length && { sameAs: SOCIAL.map(([, address]) => address) }),
};
export const WEBSITE = { '@type': 'WebSite', ...id('site'), name: NAME, alternateName: ['ShutterDesk', 'shutterdesk.in'], url: `${SITE}/`, publisher: id('org'), inLanguage: 'en-IN' };
/** Home, then the pages above this one, then this one. */
export const trail = (...steps: Array<[string, string]>) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...steps].map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: SITE + path })),
});
export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
