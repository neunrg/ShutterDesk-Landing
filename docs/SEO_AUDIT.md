# SEO audit: shutterdesk.in

Checked on 26 December 2026, against the live site and the source. Results of the fixes are in [SEO_QA_REPORT.md](SEO_QA_REPORT.md).

## The site

| | |
|---|---|
| Business | Shutter Desk, studio management software for photographers and filmmakers. 14 day free trial, price not announced |
| Market | India, English (en-IN). Made in Rajkot, Gujarat |
| Built with | Astro 7, finished HTML for every page (static). No database, no server |
| Hosting | GitHub Pages, branch `gh-pages`. DNS at BigRock |
| The app | `quote-orbit.neunrgtech.workers.dev`, a Cloudflare Worker, correctly `noindex` |
| Analytics, Search Console | Nothing in the code. Whether a Search Console account exists cannot be seen from here |

## Problems found

| # | Severity | Problem | Evidence | State |
|---|---|---|---|---|
| 1 | High | `http://shutterdesk.in/` answers 200 and does not redirect to HTTPS | `curl -I http://shutterdesk.in/` | **Owner**: one setting, see the QA report |
| 2 | High | The name is not unique. **theshutterdesk.com** ("The Shutter Desk") writes about gear and workflow for event photographers, and was the only site of that name found for "Shutter Desk photography" | Web search, 26 Dec 2026 | Site made clearer; the rest is reputation, see the plan |
| 3 | High | Our site did not appear in web searches for its own name | Three searches. The live files date from 25 December, so this is expected | Owner: Search Console |
| 4 | High | No privacy page, although the contact page invites calls and the blog explains data protection to others | No such page | Fixed |
| 5 | Medium | The front page never said in one sentence what Shutter Desk is, and the title put the name last | `src/words.ts`, `Hero.astro` | Fixed |
| 6 | Medium | No profile of the brand is linked, and no `sameAs` | `src/seo.ts` | Fixed for Instagram (`shutter_desk`). Add others to `SOCIAL` in `src/config.ts` |
| 7 | Medium | No measurement of visits or searches | No script, no verification tag | Prepared |
| 8 | Medium | Security headers do not reach visitors: GitHub Pages ignores `public/_headers` | Response headers | Content policy now in the page. HSTS and frame protection need another host |
| 9 | Medium | The app lives on an address with another name (`quote-orbit…workers.dev`). A visitor who presses "Start free trial" leaves the brand | `APP` in `src/config.ts` | Owner, see the plan |
| 10 | Low | `lastmod` in the sitemap changed with every build, also for unchanged pages | `sitemap.xml.ts` | Fixed |
| 11 | Low | Articles hardly linked to each other: two links in six articles | Source | Fixed, four added |
| 12 | Low | Files with a hash in their name are cached for 10 minutes only | `cache-control: max-age=600` | GitHub Pages limit |

## Missing, and only the owner can supply it

- The legal name and full address of the business. About, Contact and Privacy show the brand, city and phone.
- Terms of use for the app and a privacy policy for the app. The privacy page covers the website only, and says so.
- An e-mail address on the domain.

## Already good

- One `h1` a page, unique titles and descriptions, canonical addresses, Open Graph, RSS, robots, a real 404 status, `www` redirects with 301. The build checks most of this (`scripts/check.mjs`).
- Structured data without invented prices or reviews.
- Fast: lab result on a slow phone (4x slower processor, slow 4G) LCP 1.3 s, CLS 0. No third party file.
- Lighthouse, phone: accessibility 100, best practices 100, SEO 100.
- All 21 sources of the articles answer (incorpx.io with a check for bots).

Not applicable: pagination, filtered addresses, LocalBusiness (nobody visits a shop), Product (no price yet).
FAQPage markup stays: Google stopped showing FAQ results in May 2026 ([Search Engine Land](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957)), but it is valid and does no harm.
