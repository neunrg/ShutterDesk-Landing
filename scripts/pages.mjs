// Copies dist/ to dist-pages/ for GitHub Pages, where the site lives in a folder
// (neunrg.github.io/ShutterDesk-Landing/) and not at the top of a domain: every address that
// starts with "/" gets the folder in front. Run `npm run pages`, which builds first.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { SITE } from '../src/config.ts';

const HOST = 'https://neunrg.github.io';
const BASE = '/ShutterDesk-Landing';
const OUT = 'dist-pages';

rmSync(OUT, { recursive: true, force: true });
cpSync('dist', OUT, { recursive: true });
writeFileSync(`${OUT}/.nojekyll`, ''); // without it GitHub leaves out _astro/

const files = readdirSync(OUT, { recursive: true }).map((file) => String(file).replaceAll('\\', '/'));
const wrong = [];
for (const file of files.filter((name) => /\.(html|css|webmanifest)$/.test(name))) {
  const text = readFileSync(`${OUT}/${file}`, 'utf8')
    .replace(/\b(href|src)="\/(?!\/)/g, `$1="${BASE}/`)
    .replace(/url\((["']?)\/(?!\/)/g, `url($1${BASE}/`)
    .replace(/"(src|start_url|scope)": "\//g, `"$1": "${BASE}/`)
    // The preview picture has to load from where the site is now. The canonical address stays.
    .replace(/(<meta (?:property|name)="(?:og|twitter):image" content=")([^"]+)/g, (_, tag, link) => tag + link.replace(SITE, HOST + BASE));
  writeFileSync(`${OUT}/${file}`, text);
  for (const [, link] of text.matchAll(/(?:(?:href|src)="|url\(["']?|"(?:src|start_url|scope)": ")(\/[^"')#]*)/g)) {
    const path = link.startsWith(`${BASE}/`) ? link.slice(BASE.length + 1) : null;
    if (path === null || !existsSync(`${OUT}/${path === '' || path.endsWith('/') ? `${path}index.html` : path}`)) wrong.push(`${file}: ${link}`);
  }
}
if (wrong.length) {
  console.error(`These addresses lead nowhere on GitHub Pages:\n- ${wrong.join('\n- ')}`);
  process.exit(1);
}
console.log(`${OUT}/ is ready for ${HOST}${BASE}/`);
