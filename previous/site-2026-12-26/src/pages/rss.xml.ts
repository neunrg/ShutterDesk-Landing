import { SITE } from '../config.ts';
import { posts } from '../posts.ts';
import { BLOG } from '../words.ts';

const safe = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const GET = async () => {
  const items = (await posts()).map(({ id, data }) => `<item><title>${safe(data.title)}</title><link>${SITE}/blog/${id}/</link><guid>${SITE}/blog/${id}/</guid><pubDate>${data.date.toUTCString()}</pubDate><description>${safe(data.description)}</description></item>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${safe(BLOG.title)}</title><link>${SITE}/blog/</link><description>${safe(BLOG.description)}</description><language>en-IN</language><atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>${items.join('')}</channel></rss>\n`, { headers: { 'content-type': 'application/xml' } });
};
