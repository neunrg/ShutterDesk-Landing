import { SITE } from '../config.ts';
import { posts } from '../posts.ts';
import { PRIVACY } from '../words.ts';

const picture = (path: string) => `<image:image><image:loc>${SITE}${path}</image:loc></image:image>`;
// `day` only where we know it. A date that changes with every build teaches Google to ignore them all.
const row = (path: string, day?: string, pictures: string[] = []) => `  <url><loc>${SITE}${path}</loc>${day ? `<lastmod>${day}</lastmod>` : ''}${pictures.map(picture).join('')}</url>`;
export const GET = async () => {
  const all = await posts();
  const days = all.map(({ data }) => (data.updated ?? data.date).toISOString().slice(0, 10));
  const rows = [
    row('/', undefined, ['/og.png']),
    row('/about/'),
    row('/contact/'),
    row('/privacy/', PRIVACY.changed),
    row('/brand/', undefined, ['/brand/logo-horizontal-light-bg.png', '/brand/mark-light-bg.png']),
    row('/blog/', [...days].sort().at(-1)),
    ...all.map(({ id }, index) => row(`/blog/${id}/`, days[index], [`/og/${id}.png`])),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
