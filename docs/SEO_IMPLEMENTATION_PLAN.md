# SEO plan

Nobody can promise position 1. For the exact name it is a realistic aim, because few sites use it. The one to pass is theshutterdesk.com.

## Score

Planning weights of ours, not Google's. The scores are a judgement after the changes of 26 December 2026.

| Area | Weight | Before | After | Why it is not full |
|---|---:|---:|---:|---|
| Technical SEO and indexing | 25 | 18 | 20 | HTTPS not forced, not yet in Search Console |
| Content and search intent | 25 | 13 | 14 | Six good articles, no form to download, no price |
| Brand and trust | 15 | 6 | 9 | Only one profile, no legal name, app on another address |
| Links and mentions | 15 | 0 | 0 | None found |
| Phone and speed | 10 | 10 | 10 | |
| Structure and internal links | 5 | 3 | 4 | |
| Look in the results | 5 | 3 | 4 | Google decides what it shows |
| **Total** | **100** | **53** | **61** | |

The largest gap is outside the code: mentions, then content.

## Mandatory

| Priority | What | Why | Benefit | Effort | State |
|---|---|---|---|---|---|
| 1 | Force HTTPS | Visitors on http can be read and changed on the way, and two versions of each page exist | Trust, one address | 2 minutes | Owner |
| 1 | Publish this version, then Search Console and Bing | The search engines hardly know the site | Indexing, real data | 30 minutes | Owner |
| 1 | The same name, sentence, phone and link on every profile | Tells our name apart from the other site | Brand search | 2 hours | Instagram linked. Others: owner, then `SOCIAL` |
| 1 | Legal name, terms, privacy policy of the app | A studio enters client data there | Trust; law from 13 May 2027 | A lawyer | Owner |
| 2 | Visitor alerts | Know that somebody came | Not a ranking matter | 20 minutes | Built, switch on |
| 2 | Google Analytics 4 | Sources and conversions | Not a ranking matter | 15 minutes | Built, switch on |
| 2 | App on `app.shutterdesk.in` | The visitor stays with the brand | Trust, conversion | Half a day | Owner decides |
| 3 | Host the site on Cloudflare | Security headers, long caching, alerts from our own address | Security | Half a day, with moving the DNS | Owner decides |

The last two belong together: a Worker needs the domain's DNS at Cloudflare. `wrangler.json` is ready for the website. Copy every DNS record first, above all those for e-mail.

## Advanced

"Kind" says what it helps: **R** can help ranking, **C** conversion, **T** trust and brand. None of it is a ranking factor by itself.

| Priority | What | Why it matters | Benefit | Kind | Effort |
|---|---|---|---|---|---|
| High | Quotation form for photographers, with a file and a GST example | People search for the form, and Indian ones are few | Visits from the right people | R C | 1 to 2 days |
| High | Contract form, read by a lawyer | Same, and continues the copyright article | Visits, links | R T | 2 days and a lawyer |
| High | Listings: Capterra India, SoftwareSuggest, GoodFirms, Techimply | They rank for our main phrase already | Mentions of the name | R T | 1 day |
| High | True case studies, with permission | Nobody can copy them | The best answer to "does it work" | C T | 2 days each |
| Medium | GST on advance calculator | The article explains it, a tool does it | Links, returning visitors | R | 1 day |
| Medium | Page for wedding studios | The largest group | A better landing page | R C | 1 day |
| Medium | A yearly survey of studios: late albums, advances, double bookings | Original numbers get quoted | Editorial links | R T | 2 to 3 weeks |
| Medium | Partners: photography associations, album printers, schools, expos in Gujarat | They talk to studios every day | Mentions, customers | T R | Continuous |
| Medium | Reviews, asked of every real customer, never paid for or written by us | Rivals have few | Choice | T C | After the first customers |
| Medium | Short videos from Instagram, also on YouTube | A second result for the name | Brand | T | Continuous |
| Low | Hindi and Gujarati | Only when Search Console shows such searches; then with `hreflang`, by a person | New readers | R | 1 week |
| Low | Comparisons with rivals | Only after honest tests, kept up to date | Buyers near a decision | R C | 2 days each |

Not recommended: city pages, pages for spellings, bought links, invented numbers.

## Roadmap

1. **This week:** publish, HTTPS, Search Console, Bing, alerts.
2. **January 2027:** profiles and listings, quotation form, legal pages.
3. **February and March:** contract form, page for wedding studios, first case study, calculator.
4. **April and May:** refresh the DPDP article before 13 May, pricing page if decided.
5. **From June:** survey, video, partners.

## Every month, one hour

Use the same setting each time: Search Console, country India, last 28 days against the 28 before. Never judge by one search of your own.

| Number | Where |
|---|---|
| Position, clicks, impressions, CTR for queries containing "shutter desk" or "shutterdesk" | Search Console → Performance, query filter |
| The same without the name | Search Console, "queries not containing" |
| Indexed pages: 12 are in the sitemap | Search Console → Pages |
| Landing pages, organic sessions, returning visitors | Analytics |
| Leads: `start_trial_click`, `contact_click` | Analytics (only people who agreed). Compare with real trial requests in the app |
| Alerts delivered | Daily summary on Telegram |

1. Write the numbers in a sheet, one row a month.
2. Pages with impressions and few clicks: better title. Position 5 to 15: better page and links to it.
3. Pages not indexed: open each reason.
4. Check the DGCA notice and the DPDP date in the articles.
5. Choose **one** new page and **one** place that could mention us.
