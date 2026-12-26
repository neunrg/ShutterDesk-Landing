// Receives one small message per visit from shutterdesk.in and tells the owner on Telegram.
// It keeps no IP address, and the bot token exists only here, as a secret of this worker.
import { DurableObject } from 'cloudflare:workers';
import { country, day, device, isBot, message, parse, source, summary } from './visit.js';

const HOUR = 3_600_000;
const done = (status) => new Response(null, { status });

/** One small notebook: which visits were already told, and the totals of each day. */
export class Desk extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS seen (id TEXT PRIMARY KEY, at INTEGER, told INTEGER)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS seen_at ON seen (at)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS counts (day TEXT, what TEXT, name TEXT, n INTEGER, PRIMARY KEY (day, what, name))');
  }
  add(date, what, name = '') {
    this.sql.exec('INSERT INTO counts VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', date, what, name);
  }
  /** 'tell', 'pause' (the last alert of a busy hour), or 'quiet' (already known, or over the limit). */
  record(id, date, facts, limit) {
    const now = Date.now();
    this.sql.exec('DELETE FROM seen WHERE at < ?', now - 24 * HOUR);
    if (this.sql.exec('SELECT 1 FROM seen WHERE id = ?', id).toArray().length) return 'quiet';
    const { told } = this.sql.exec('SELECT COUNT(*) AS told FROM seen WHERE told = 1 AND at > ?', now - HOUR).one();
    const answer = told < limit ? 'tell' : told === limit ? 'pause' : 'quiet';
    this.sql.exec('INSERT INTO seen VALUES (?, ?, ?)', id, now, answer === 'quiet' ? 0 : 1);
    this.add(date, 'visit');
    for (const [what, name] of Object.entries(facts)) this.add(date, what, name);
    return answer;
  }
  delivered(date, ok) { this.add(date, ok ? 'sent' : 'failed'); }
  totals(date, oldest) {
    this.sql.exec('DELETE FROM counts WHERE day < ?', oldest);
    return this.sql.exec('SELECT what, name, n FROM counts WHERE day = ?', date).toArray();
  }
}

const desk = (env) => env.DESK.get(env.DESK.idFromName('desk'));
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

/** Three tries. The address holds the token, so an error is logged by its name only. */
async function tell(env, text) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    console.error('telegram: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set');
    return false;
  }
  for (let attempt = 1; attempt <= 3; attempt++) {
    let pause = attempt * 1500;
    try {
      const reply = await fetch(`${env.TELEGRAM_API}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(5000),
      });
      if (reply.ok) return true;
      const body = await reply.json().catch(() => ({}));
      console.error(`telegram: ${reply.status} ${body.description ?? ''} (try ${attempt})`);
      if (reply.status < 500 && reply.status !== 429) return false; // wrong token or chat: trying again changes nothing
      pause = Math.min((body.parameters?.retry_after ?? 0) * 1000, 8000) || pause;
    } catch (error) {
      console.error(`telegram: ${error.name} (try ${attempt})`);
    }
    if (attempt < 3) await wait(pause);
  }
  return false;
}

async function receive(request, env, ctx) {
  if (new URL(request.url).pathname !== '/visit') return done(404);
  if (request.method !== 'POST') return done(405);
  if (request.headers.get('origin') !== env.SITE) return done(403);
  const { success } = await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
  if (!success) return done(429);
  if (Number(request.headers.get('content-length') ?? Infinity) > 1000) return done(413);
  const visit = parse(await request.text());
  if (!visit) return done(400);

  const agent = request.headers.get('user-agent') ?? '';
  const { cf } = request;
  if (isBot(agent, request.headers.get('accept-language'), cf)) return done(204);

  const now = Date.now();
  const zone = env.TIME_ZONE;
  const today = day(now, zone);
  const limit = Number(env.ALERTS_PER_HOUR);
  const facts = { source: source(visit, agent), page: visit.path, device: device(agent, visit.touch), country: country(cf?.country) || 'Unknown' };
  const answer = await desk(env).record(visit.id, today, facts, limit);
  if (answer === 'quiet') return done(204);
  const text = answer === 'tell'
    ? message(visit, { name: env.SITE_NAME, site: env.SITE, zone, agent, cf, now })
    : `BUSY HOUR\n\n${env.SITE_NAME} had more than ${limit} visits in an hour. Alerts pause until it is calmer. Visits are still counted.`;
  ctx.waitUntil(tell(env, text).then((ok) => desk(env).delivered(today, ok)));
  return done(204);
}

export default {
  async fetch(request, env, ctx) {
    try {
      return await receive(request, env, ctx);
    } catch (error) {
      console.error(`visit: ${error.name}: ${error.message}`);
      return done(500);
    }
  },
  /** Every morning (wrangler.json). Sends yesterday only when DAILY_SUMMARY is "on". */
  async scheduled(_event, env) {
    if (env.DAILY_SUMMARY !== 'on') return;
    const back = (days) => day(Date.now() - days * 24 * HOUR, env.TIME_ZONE);
    await tell(env, summary(await desk(env).totals(back(1), back(35)), { name: env.SITE_NAME, date: back(1) }));
  },
};
