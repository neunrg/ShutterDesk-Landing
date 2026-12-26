// Tells Bing and the other IndexNow search engines (not Google) that pages have changed.
// Run after the new version is live: `npm run indexnow`, or with paths: `npm run indexnow -- /about/ /blog/`.
import { readdirSync } from 'node:fs';
import { SITE } from '../src/config.ts';

// The key is public on purpose: the file only proves that whoever sends the list also runs the site.
const key = readdirSync('public').map((file) => /^([0-9a-f]{32})\.txt$/.exec(file)?.[1]).find(Boolean);
if (!key) throw new Error('No key file in public/.');
const read = async (path) => {
  const reply = await fetch(SITE + path);
  if (!reply.ok) throw new Error(`${SITE}${path} answers ${reply.status}. Is this version live?`);
  return reply.text();
};
if ((await read(`/${key}.txt`)).trim() !== key) throw new Error('The key file on the site is a different one.');
const all = [...(await read('/sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address);
const wanted = process.argv.slice(2).map((path) => SITE + path);
const unknown = wanted.filter((address) => !all.includes(address));
if (unknown.length) throw new Error(`Not in the sitemap: ${unknown.join(', ')}`);

const urlList = wanted.length ? wanted : all;
const reply = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key, urlList }),
});
console.log(`IndexNow answered ${reply.status} for ${urlList.length} pages (200 and 202 are good).`);
if (!reply.ok) process.exit(1);
