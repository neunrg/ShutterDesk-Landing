import assert from 'node:assert/strict';
import test from 'node:test';
import { browser, country, day, device, isBot, message, parse, source, summary } from './visit.js';

const id = '3f0c1f0a-1111-4222-8333-444455556666';
const visit = (more = {}) => parse(JSON.stringify({ id, path: '/', ...more }));
const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
const INSTA = 'Mozilla/5.0 (Linux; Android 15; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 Instagram 361.0.0.0 Android';

test('a visit is checked and cleaned', () => {
  assert.ok(visit({ from: 'www.Google.com' }).from === 'www.google.com');
  for (const bad of ['', 'x', 'null', '[]', '{}', JSON.stringify({ id, path: 'https://evil.example' }), JSON.stringify({ id, path: '//evil.example' }), JSON.stringify({ id: 'x', path: '/' }), JSON.stringify({ id, path: '/', from: 'a b\nc' }), JSON.stringify({ id, path: '/a?email=me@x.in' })]) assert.equal(parse(bad), null, bad);
  assert.equal(visit({ utm: { source: 'ig\nhttps://evil.example/<b>' } }).utm.source, 'ighttpsevil.exampleb');
  assert.equal(visit({ utm: 5 }).utm.source, '');
});
test('bots and servers are left out, people are not', () => {
  for (const agent of ['', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'Mozilla/5.0 HeadlessChrome/143.0', 'curl/8.0', 'facebookexternalhit/1.1', 'WhatsApp/2.23', 'Mozilla/5.0 Chrome-Lighthouse', 'GPTBot/1.2', 'python-requests/2']) assert.ok(isBot(agent, 'en'), agent);
  assert.ok(isBot(CHROME, null));
  assert.ok(isBot(CHROME, 'en', { asOrganization: 'Amazon.com, Inc.' }));
  assert.ok(isBot(CHROME, 'en', { verifiedBotCategory: 'Search Engine Crawler' }));
  for (const agent of [CHROME, IPHONE, INSTA]) assert.equal(isBot(agent, 'en-IN', { asOrganization: 'Reliance Jio Infocomm Limited', verifiedBotCategory: '' }), false, agent);
});
test('where a visit comes from', () => {
  const from = (host, agent = CHROME, utm) => source(visit({ from: host, utm }), agent);
  assert.equal(from('www.google.co.in'), 'Google');
  assert.equal(from('com.google.android.googlequicksearchbox'), 'Google');
  assert.equal(from('mail.google.com'), 'Email');
  assert.equal(from('www.bing.com'), 'Bing');
  assert.equal(from('l.instagram.com'), 'Social (Instagram)');
  assert.equal(from('', INSTA), 'Social (Instagram)');
  assert.equal(from('t.co'), 'Social (X)');
  assert.equal(from('chatgpt.com'), 'AI assistant');
  assert.equal(from('someblog.in'), 'Referral');
  assert.equal(from('notgoogle.example'), 'Referral');
  assert.equal(from(''), 'Direct');
  assert.equal(from('www.google.com', CHROME, { source: 'instagram' }), 'Social (Instagram)');
  assert.equal(from('', CHROME, { source: 'diwali-letter' }), 'Campaign');
});
test('device, browser, country, day', () => {
  assert.deepEqual([device(CHROME), device(IPHONE), device(INSTA), device('Mozilla/5.0 (Linux; Android 14; SM-X200) Chrome/143 Safari'), device('Mozilla/5.0 (Macintosh) Safari', true)], ['Desktop', 'Mobile', 'Mobile', 'Tablet', 'Tablet']);
  assert.deepEqual([browser(CHROME), browser(IPHONE), browser(INSTA), browser(`${CHROME} Edg/143`), browser('x')], ['Chrome', 'Safari', 'Instagram app', 'Edge', 'Other']);
  assert.deepEqual([country('IN'), country('XX'), country(undefined), country('T1')], ['India', '', '', '']);
  assert.equal(day(Date.UTC(2026, 11, 26, 20), 'Asia/Kolkata'), '2026-12-27');
});
test('the message, with and without what may be missing', () => {
  const about = { name: 'Shutter Desk', site: 'https://shutterdesk.in', zone: 'Asia/Kolkata', agent: CHROME, now: Date.UTC(2026, 11, 26, 6) };
  const bare = message(visit(), about);
  assert.match(bare, /Referrer: None/);
  assert.match(bare, /Location: Unknown/);
  assert.doesNotMatch(bare, /Campaign|undefined|null/);
  const full = message(visit({ path: '/blog/', from: 'www.google.com', utm: { source: 'google', medium: 'cpc', campaign: 'launch' } }), { ...about, cf: { region: 'Gujarat', country: 'IN' } });
  assert.match(full, /Location: Gujarat, India \(approximate\)\nCampaign: google \/ cpc \/ launch$/);
  assert.match(full, /Landing URL: https:\/\/shutterdesk\.in\/blog\/\n/);
});
test('the daily summary', () => {
  const text = summary([{ what: 'visit', name: '', n: 12 }, { what: 'source', name: 'Google', n: 3 }, { what: 'source', name: 'Direct', n: 9 }, { what: 'sent', name: '', n: 11 }, { what: 'failed', name: '', n: 1 }], { name: 'Shutter Desk', date: '2026-12-26' });
  assert.match(text, /Visits: 12/);
  assert.match(text, /9 {2}Direct\n {2}3 {2}Google/);
  assert.match(text, /Alerts delivered: 11 of 12/);
  assert.match(summary([], { name: 'S', date: 'd' }), /Visits: 0$/);
});
