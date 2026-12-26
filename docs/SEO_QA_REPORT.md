# QA report, 26 December 2026

The tests below ran on the built files on this computer, before publishing. Visitor alerts are on; Analytics is published but off.

## Done

- Front page: the name first in the title and description, and one sentence that says what Shutter Desk is.
- `/privacy/`, linked in the footer. Its text follows what is switched on.
- Organization data says which Shutter Desk this is, and takes the profiles from `SOCIAL`.
- Sitemap: 12 pages, dates only where they are true. Four more links between articles.
- Content security policy inside each page, because GitHub Pages sends no headers of ours.
- Visitor alerts (`worker/`, `src/scripts/visit.ts`), a switch to be left out, an optional daily summary.
- Google Analytics 4 with a question first; tags for Google and Bing verification; IndexNow (`npm run indexnow`).

The `h1` was left alone: it holds the main search phrase, and the name stands right under it.

## Tested

| Test | Result |
|---|---|
| Build and its own checks (titles, descriptions, canonical, internal links, pictures, sitemap), 13 pages | Pass |
| Type check | 0 errors |
| Unit tests of the worker | 6 of 6 |
| Schema.org validator, 12 pages | 0 errors, 0 warnings |
| Order of headings; robots tag; 404 page is `noindex` | Pass |
| Lighthouse phone, front page and privacy | Accessibility, best practices, SEO: 100 |
| Speed, front page, slow phone in the lab | LCP 1.2 s, CLS 0 (live before: 1.3 s, 0) |
| Look at 390 and 1280 px wide, front page; privacy at 1280 | Good, console clean |
| Live site: robots, sitemap, 404 status, `www` redirect | Pass |
| Live site: http to https | Failed at first; 301 since 26 December 2026 |
| Worker configuration (`wrangler deploy --dry-run`) | Pass |

End to end, 32 of 32: real Chrome, the real Workers runtime on this computer, a stand-in for Telegram.

| | |
|---|---|
| Alerts | One on the first page, none on the next two, a new one after 30 minutes, landing page right even when the visitor clicks at once |
| Left out | Owner's switch, privacy signal, headless browser, Googlebot, other host |
| Refused | Wrong origin 403, wrong data 400, too large 413, GET 405, too many 429 |
| Trouble | Telegram answers 500: three tries, logged. 401: one try. Worker gone: page and menu work, one failed request in the console |
| Secrets | Token not in the browser's traffic and not in the log |
| Limits | One "busy hour" note, then quiet. Same visit twice, one alert. Daily summary sent (tested with an empty day; a filled one in the unit tests) |
| Analytics | Nothing from Google before yes or after no; script asked for after yes; both events queued |

## Not tested, needs your accounts

- Google Analytics receiving data. Google's script was replaced by an empty one in the test.
- Search Console, Bing, IndexNow. No account was opened or changed.
- INP and Core Web Vitals of real visitors: Google has no data for the site yet.
- Safari and Firefox.

## Your steps, in order

1. **Publish:** done on 26 December 2026 (branch `gh-pages`).
2. **HTTPS:** done on 26 December 2026. It was: GitHub → repository → Settings → Pages → tick **Enforce HTTPS**. Check: `curl -I http://shutterdesk.in/` shows 301.
3. **Telegram:** on. Leave your own browsers out on `/privacy/`: [VISITOR_TRACKING_TELEGRAM.md](VISITOR_TRACKING_TELEGRAM.md).
4. **Google Search Console:** search.google.com/search-console → Add property → **Domain** → `shutterdesk.in`. Copy the TXT record to BigRock → DNS management. Verify. Then Sitemaps → `sitemap.xml`. Then URL inspection of `https://shutterdesk.in/` → Request indexing; also `/about/` and the two strongest articles. (Without DNS: "URL prefix", HTML tag, its content in `GOOGLE_VERIFICATION`.)
5. **Bing:** bing.com/webmasters → import from Search Console. (Or `BING_VERIFICATION`.)
6. **IndexNow:** after publishing, `npm run indexnow`. Later only for changed pages: `npm run indexnow -- /blog/`.
7. **Analytics**, if wanted: analytics.google.com → new property, India, web stream → `G-…` into `GA_ID`.
8. **Profiles:** Instagram (`shutter_desk`) is linked. Put `https://shutterdesk.in` in its bio. Add others to `SOCIAL` in `src/config.ts`.

## Skipped, and why

- New landing pages and guides: recommended in the plan. They need facts, a file to download or a lawyer.
- Search volumes: no source at hand.
- LocalBusiness, Product, reviews: would not be true.
- Terms of use and legal name: only you know them.

## Risks

- theshutterdesk.com may stay above us for the name for some time.
- Please read the privacy page: it is a promise in your name.
- The app address does not carry the brand yet. The move to `app.shutterdesk.in` is prepared in the app's repository (branch `app-domain`) and waits for the domain's DNS at Cloudflare. Then change `APP` in `src/config.ts`.
