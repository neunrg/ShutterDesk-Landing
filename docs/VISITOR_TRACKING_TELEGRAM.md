# Visitor alerts on Telegram

The website is static, so a small Cloudflare Worker (`worker/`) receives the visit and holds the bot token. It uses the Cloudflare account that already runs the app, and nothing else. **It is on since 26 December 2026.** To switch it off, empty `VISITS` in `src/config.ts` and publish.

```
visitor's browser ── one short message a visit ──> worker shutter-desk-visits ──> Telegram
src/scripts/visit.ts                               checks, counts, holds the token
```

## Set it up again, or with another bot (about 20 minutes)

Run the commands in the project folder.

**1. Create the bot.** In Telegram open **@BotFather** (blue tick), send `/newbot`, choose a name, then a user name that ends in `bot`.

**2. The token.** BotFather answers with something like `123456789:AAE…`. It is a password: never put it in a file of this project, a chat or a screenshot. If it leaks, send `/revoke` to BotFather.

**3. Start the bot.** Open the bot from your own account and press **Start**, then send it any word. A bot cannot write to you first.

**4. The chat ID.** In PowerShell:

```powershell
$t = Read-Host "Token"
(Invoke-RestMethod "https://api.telegram.org/bot$t/getUpdates").result.message.chat | Select-Object id, first_name, type
```

The number under `id` is it. Empty? Send the bot another word and repeat. For a group: add the bot, write `/start` there; the number is negative.

**5. Put the worker online and give it the two values.** Each `secret put` asks for the value; paste it there.

```powershell
npx wrangler deploy -c worker/wrangler.json
npx wrangler secret put TELEGRAM_BOT_TOKEN -c worker/wrangler.json
npx wrangler secret put TELEGRAM_CHAT_ID -c worker/wrangler.json
```

The first command prints the address of the worker. Put it, **with `/visit` at the end**, in `VISITS` in `src/config.ts`. Then build and publish the website as usual. The privacy page adds its section about counting by itself.

**6. Test.** Open https://shutterdesk.in in a private window, on a phone with mobile data. Look at the page for three seconds. The alert should arrive within a few seconds.

**7. Leave yourself out.** On each of your browsers open https://shutterdesk.in/privacy/ and press **Do not count this browser**. Safari can forget this after seven days without a visit; press it again.

### If nothing arrives

`npx wrangler tail -c worker/wrangler.json`, then visit again.

| You see | Meaning |
|---|---|
| nothing at all | `VISITS` is empty or wrong, the new version is not published, an ad blocker, or this browser is left out or was here in the last 30 minutes |
| `… is not set` | Step 5, the secrets |
| `telegram: 401` | Wrong token |
| `telegram: 400 … chat not found` | Wrong chat ID, or Start was not pressed |
| 403 | The page is not at the address in `SITE` (`worker/wrangler.json`) |

## The values

| Name | Kind | |
|---|---|---|
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Secret | Only in Cloudflare |
| `SITE` | `worker/wrangler.json` | The only website that may send visits |
| `SITE_NAME`, `TIME_ZONE` | same | For the message |
| `ALERTS_PER_HOUR` | same, `60` | After that one "busy hour" note; visits are still counted |
| `DAILY_SUMMARY` | same, `off` | `"on"` sends yesterday's totals at 9:00 in the morning. Deploy again after changing it |
| `TELEGRAM_API` | same | Only tests change it |

## What counts as a visit

- One alert a visit, not a page. A visit ends after 30 minutes without opening a page.
- Sent after two seconds of looking, or the first touch, scroll or key.
- Left out: search engines, link previews, automated browsers, connections from data centres, any address other than shutterdesk.in, browsers that ask not to be tracked, and browsers that switched it off.
- The worker refuses other origins, wrong data, more than 1 KB, and more than about 10 messages a minute from one connection. It knows each visit by a random number and tells it once.
- Telegram is tried three times. Failures go to the Cloudflare log without the token, and to the daily summary as "delivered 11 of 12".

## Privacy

Stored: totals a day for about five weeks, and the random number of a visit for a day. Not stored and not sent: IP address, name, form data, the full address of the page before (only its host name), other parts of a link than the campaign.

The browser keeps the time of the last visit. In the EU and the UK that can need consent. The site is made for India; if you start to advertise there, ask a lawyer first. This is not legal advice.

## Limits to know

- Origin can be faked by a program that is not a browser. It could send false alerts, but the limits cap them. It cannot read anything.
- Ad blockers hide some people, and a VPN in a data centre hides others. Treat the number as "at least".
- Bots that look exactly like people get through.
- The country and region are guesses from the connection.
- A referrer is often missing, for example from WhatsApp. Use tagged links: `https://shutterdesk.in/?utm_source=instagram&utm_medium=bio&utm_campaign=launch`

## Google Analytics (separate, optional)

Put the measurement ID (`G-…`) in `GA_ID` in `src/config.ts` and publish. Visitors are asked first; without a yes nothing is loaded from Google. Page views, sources, landing pages, devices and countries come by themselves. In Analytics → Admin → Events mark `start_trial_click` and `contact_click` as key events.

## Tests

`npm test` checks the rules and the message. The full path was tested in a real browser with a stand-in for Telegram: see [SEO_QA_REPORT.md](SEO_QA_REPORT.md).
