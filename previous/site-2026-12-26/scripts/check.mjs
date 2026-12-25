// Runs after every build, on every page. Stops it when a page would break a promise to a
// search engine, or one of the owner's rules (no price of ours anywhere).
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const pages = readdirSync('dist', { recursive: true }).map((file) => String(file).replaceAll('\\', '/')).filter((file) => file.endsWith('.html'));
const wrong = [];
const titles = new Map();
const read = new Map(pages.map((file) => [file, readFileSync(`dist/${file}`, 'utf8')]));
const site = /rel="canonical" href="(https:\/\/[^"/]+)\//.exec(read.get('index.html'))?.[1];
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');

for (const [file, html] of read) {
  const must = (holds, problem) => holds || wrong.push(`${file}: ${problem}`);
  const words = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ');
  const text = words.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
  const meta = (name) => new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html)?.[1].replace(/&#\d+;|&\w+;/g, '.') ?? '';
  const title = (/<title>([^<]*)/.exec(html)?.[1] ?? '').replace(/&#\d+;|&\w+;/g, '.');

  must(!/₹|\d\s?(?:\/|per |a )month/i.test(html), 'a price is on the page');
  must(!/studio orbit/i.test(html), 'the old name is on the page');
  must((words.match(/<h1[\s>]/g) ?? []).length === 1, 'a page needs exactly one h1');
  must(!/<img(?![^>]*\balt=)/.test(words), 'an image has no alt text');
  must(!/<img(?![^>]*\bwidth=)/.test(words), 'an image has no width: the page would jump');

  for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const [path, part] = link.split('#');
    if (/^[a-z]+:/i.test(link)) continue;
    const target = path === '' ? file : `${path.slice(1)}${path.endsWith('/') ? 'index.html' : ''}`;
    must(existsSync(`dist/${target}`), `${link} leads nowhere`);
    if (part) must(read.get(target)?.includes(`id="${part}"`), `${link}: there is no such part`);
  }
  if (meta('robots') === 'noindex') continue;

  const address = `${site}/${file.replace(/index\.html$/, '')}`;
  must(html.includes(`rel="canonical" href="${address}"`), `canonical should be ${address}`);
  must(sitemap.includes(`<loc>${address}</loc>`), 'not in the sitemap');
  must(title.length >= 30 && title.length <= 60, `title is ${title.length} letters (30 to 60)`);
  must(!titles.has(title), `same title as ${titles.get(title)}`);
  titles.set(title, file);
  must(meta('description').length >= 110 && meta('description').length <= 160, `description is ${meta('description').length} letters (110 to 160)`);
  for (const name of ['og:title', 'og:description', 'og:url', 'twitter:card']) must(meta(name), `${name} is missing`);
  must(existsSync(`dist${meta('og:image').replace(site, '')}`), 'the preview picture is missing');

  const data = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])['@graph'];
  for (const { name, acceptedAnswer } of data.find((node) => node['@type'] === 'FAQPage')?.mainEntity ?? []) must(text.includes(name) && text.includes(acceptedAnswer.text), `structured data has a question the page does not show: ${name}`);
}
for (const file of ['404.html', 'robots.txt', 'rss.xml', '_headers']) if (!existsSync(`dist/${file}`)) wrong.push(`${file} is missing`);

if (wrong.length) {
  console.error(`The site is not ready:\n- ${wrong.join('\n- ')}`);
  process.exit(1);
}
console.log(`checked ${pages.length} pages for ${site}`);
