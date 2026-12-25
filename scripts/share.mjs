// Draws the pictures WhatsApp and others show with a link: public/og.png for the site and one for
// each article, from its title. Needs Chrome or Edge on this computer. Run `npm run share` after
// a new article or a changed title.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { BLADE_A, BLADE_B, NAME_PATH } from '../src/logo.ts';
import { HEADLINE } from '../src/words.ts';

const browser = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((path) => path && existsSync(path));
if (!browser) throw new Error('No Chrome or Edge found. Set CHROME to its path.');
const font = pathToFileURL(resolve('node_modules/@fontsource-variable/host-grotesk/files/host-grotesk-latin-wght-normal.woff2'));
const safe = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = (title, point) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Host; src: url("${font}"); font-weight: 300 800; }
  body { margin: 0; box-sizing: border-box; width: 1200px; height: 630px; padding: 72px; display: flex; flex-direction: column; justify-content: space-between; background: #f3f3f3; color: #171717; font: 600 ${title.length > 48 ? 84 : 96}px/1 Host; letter-spacing: -0.045em; text-wrap: balance; }
  i { display: inline-block; width: .19em; height: .19em; margin-left: .07em; border-radius: 50%; background: #12b76a; } b { font-weight: inherit; white-space: nowrap; } svg { height: 52px; align-self: flex-start; }
</style><svg viewBox="0 0 394 80" fill="#171717"><g transform="translate(-8 -8)"><path d="${BLADE_A}"/><path d="${BLADE_B}"/></g><path d="${NAME_PATH}"/><circle cx="40" cy="40" r="12" fill="#12b76a"/></svg><div>${safe(title).replace(/\S+$/, (last) => `<b>${last}${point ? '<i></i>' : ''}</b>`)}</div>`;

const work = mkdtempSync(join(tmpdir(), 'share-'));
const draw = async (title, file, point = false) => {
  writeFileSync(join(work, 'page.html'), page(title, point));
  execFileSync(browser, ['--headless=new', '--hide-scrollbars', '--window-size=1200,800', '--allow-file-access-from-files', `--user-data-dir=${join(work, 'profile')}`, '--virtual-time-budget=2000', `--screenshot=${join(work, 'page.png')}`, pathToFileURL(join(work, 'page.html')).href], { stdio: 'ignore', timeout: 20000 });
  await sharp(join(work, 'page.png')).extract({ left: 0, top: 0, width: 1200, height: 630 }).png({ palette: true, colours: 64 }).toFile(file);
  console.log(file);
};
mkdirSync('public/og', { recursive: true });
await draw(HEADLINE, 'public/og.png', true);
for (const file of readdirSync('src/content/blog')) {
  const title = /^title: "?(.*?)"?$/m.exec(readFileSync(`src/content/blog/${file}`, 'utf8'))[1];
  await draw(title, `public/og/${file.replace(/\.md$/, '.png')}`);
}
try { rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* the browser may still hold a file; it is a temporary folder */ }
