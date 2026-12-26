// What a visit is and what the message says. Pure functions: worker/visit.test.js checks them.

const BOT = /bot\b|bot[/_-]|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|preview|facebookexternalhit|meta-external|whatsapp\/|curl|wget|python|node-fetch|undici|axios|okhttp|java\/|go-http|libwww|scrapy|phantom|selenium|puppeteer|playwright|google-inspectiontool|googleother|ahrefs|semrush/i;
// Servers, not people. Akamai, Cloudflare and Fastly are left out: iCloud Private Relay comes through them.
const HOSTING = /amazon|google|microsoft|digitalocean|ovh|hetzner|linode|oracle|alibaba|tencent|contabo|vultr|constant company|leaseweb|scaleway|m247|datacamp/i;

export const isBot = (agent, language, cf = {}) =>
  !agent || !language || BOT.test(agent) || Boolean(cf.verifiedBotCategory) || HOSTING.test(cf.asOrganization ?? '');

const tag = (value) => (typeof value === 'string' ? value.replace(/[^\p{L}\p{M}\p{N} _.+-]/gu, '').trim().slice(0, 60) : '');

/** The visit, cleaned, or null when it is not one the website could have sent. */
export function parse(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== 'object') return null;
  const { id, path, from = '', utm, touch } = raw;
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/.test(id)) return null;
  if (typeof path !== 'string' || !/^\/[a-z0-9/._-]{0,150}$/i.test(path) || path.includes('//')) return null;
  if (typeof from !== 'string' || !/^[a-z0-9.-]{0,100}$/i.test(from)) return null;
  return { id, path, from: from.toLowerCase(), touch: touch === true, utm: { source: tag(utm?.source), medium: tag(utm?.medium), campaign: tag(utm?.campaign) } };
}

const PLACES = [
  [/(^|\.)google\.|googlequicksearchbox|^google$/, 'Google'],
  [/(^|\.)bing\.com$|^bing$/, 'Bing'],
  [/duckduckgo|(^|\.)yahoo\.|ecosia|(^|\.)yandex\.|search\.brave/, 'Other search'],
  [/chatgpt|openai|perplexity|claude\.ai|copilot|gemini/, 'AI assistant'],
  [/instagram|^ig$/, 'Social (Instagram)'],
  [/facebook|^fb(\.|$)/, 'Social (Facebook)'],
  [/whatsapp|^wa\.me$/, 'Social (WhatsApp)'],
  [/youtube|youtu\.be/, 'Social (YouTube)'],
  [/linkedin|lnkd\.in/, 'Social (LinkedIn)'],
  [/^t\.co$|twitter|^x\.com$/, 'Social (X)'],
  [/pinterest|reddit|telegram|^t\.me$/, 'Social'],
];
const place = (name) => PLACES.find(([test]) => test.test(name))?.[1];

/** A tagged link says it best, then the page before, then the app the page is open in. */
export function source({ from, utm }, agent) {
  if (utm.source) return place(utm.source.toLowerCase()) ?? 'Campaign';
  if (/(^|\.)(mail\.google\.com|google\.android\.gm)$/.test(from)) return 'Email';
  if (from) return place(from) ?? 'Referral';
  if (/Instagram/.test(agent)) return 'Social (Instagram)';
  if (/FBAN|FBAV/.test(agent)) return 'Social (Facebook)';
  return 'Direct';
}

export const device = (agent, touch) =>
  /iPad|Tablet/i.test(agent) || (/Android/.test(agent) && !/Mobile/.test(agent)) || (/Macintosh/.test(agent) && touch) ? 'Tablet' : /Mobi|iPhone/.test(agent) ? 'Mobile' : 'Desktop';

const BROWSERS = [[/Instagram/, 'Instagram app'], [/FBAN|FBAV/, 'Facebook app'], [/Edg/, 'Edge'], [/OPR|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']];
export const browser = (agent) => BROWSERS.find(([test]) => test.test(agent))?.[1] ?? 'Other';

export function country(code) {
  if (!/^[A-Z]{2}$/.test(code ?? '') || code === 'XX') return '';
  try { return new Intl.DisplayNames('en', { type: 'region' }).of(code); } catch { return code; }
}

/** 2026-12-26, where the owner is. */
export const day = (when, zone) => new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(when);

export function message(visit, { name, site, zone, agent, cf = {}, now }) {
  const { utm, from, path, touch } = visit;
  const where = [cf.region, country(cf.country)].filter(Boolean).join(', ');
  const campaign = [utm.source, utm.medium, utm.campaign].filter(Boolean).join(' / ');
  return [
    'NEW WEBSITE VISITOR', '',
    `Website: ${name}`,
    `Page: ${path === '/' ? 'Front page' : path}`,
    `Landing URL: ${site}${path}`,
    `Time: ${new Intl.DateTimeFormat('en-IN', { timeZone: zone, dateStyle: 'medium', timeStyle: 'short' }).format(now)}`,
    `Source: ${source(visit, agent)}`,
    `Referrer: ${from || 'None'}`,
    `Device: ${device(agent, touch)}`,
    `Browser: ${browser(agent)}`,
    `Location: ${where ? `${where} (approximate)` : 'Unknown'}`,
    ...(campaign ? [`Campaign: ${campaign}`] : []),
  ].join('\n');
}

/** `rows` are { what, name, n } of one day. */
export function summary(rows, { name, date }) {
  const total = (what) => rows.filter((row) => row.what === what).reduce((sum, { n }) => sum + n, 0);
  const top = (what) => rows.filter((row) => row.what === what).sort((a, b) => b.n - a.n).slice(0, 5).map((row) => `  ${row.n}  ${row.name}`);
  const sent = total('sent');
  const failed = total('failed');
  return [
    `DAILY SUMMARY, ${date}`, '', `Website: ${name}`, `Visits: ${total('visit')}`,
    ...[['Sources', 'source'], ['First pages', 'page'], ['Devices', 'device'], ['Countries', 'country']].flatMap(([title, what]) => (total(what) ? ['', title, ...top(what)] : [])),
    ...(sent + failed ? ['', `Alerts delivered: ${sent} of ${sent + failed}`] : []),
  ].join('\n');
}
