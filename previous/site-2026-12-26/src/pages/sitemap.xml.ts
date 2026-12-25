import { SITE } from '../config.ts';
import { posts } from '../posts.ts';
import { KINDS } from '../words.ts';

const picture = (path: string) => `<image:image><image:loc>${SITE}${path}</image:loc></image:image>`;
const row = (path: string, day: string, pictures: string[] = []) => `  <url><loc>${SITE}${path}</loc><lastmod>${day}</lastmod>${pictures.map(picture).join('')}</url>`;
export const GET = async () => {
  const all = await posts();
  const today = new Date().toISOString().slice(0, 10);
  const rows = [
    row('/', today, ['/og.png', ...KINDS.map(({ frame }) => `/frames/${frame}.webp`)]),
    row('/about/', today),
    row('/contact/', today),
    row('/brand/', today, ['/brand/logo-horizontal-light-bg.png', '/brand/mark-light-bg.png']),
    row('/blog/', all[0].data.date.toISOString().slice(0, 10)),
    ...all.map(({ id, data }) => row(`/blog/${id}/`, (data.updated ?? data.date).toISOString().slice(0, 10), [`/og/${data.cover}.png`])),
  ];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`, { headers: { 'content-type': 'application/xml' } });
};
