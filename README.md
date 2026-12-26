# Shutter Desk: the website

The public site of Shutter Desk, for **shutterdesk.in**: front page, About, Contact, Privacy and a blog. Static files, no server.
Visitor alerts on Telegram are on, Google Analytics is built in and off (`src/config.ts`).
The app is another repository (`../studio-orbit` on the owner's computer); this one only links to it and needs nothing from it.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # writes dist/ and checks it (scripts/check.mjs)
npm run preview    # the built page
npm run typecheck
npm test           # the rules of the visitor alerts
```

## Going live (Cloudflare)

1. Push this folder as its own repository.
2. Cloudflare → Workers & Pages → Create → connect the repository. Build command `npm run build`, deploy command
   `npx wrangler deploy` (it reads `wrangler.json`). With Pages instead: output folder `dist`.
3. Settings → Domains: add `shutterdesk.in`, and send `www.shutterdesk.in` to it with a redirect rule (301).
4. [Google Search Console](https://search.google.com/search-console): add the domain, submit `https://shutterdesk.in/sitemap.xml`.
   Bing Webmaster Tools can import it from there.

Any other host works too: it is a folder of files. `public/_headers` is read by Cloudflare and Netlify.

### GitHub Pages (where it is live now)

https://shutterdesk.in is served from the branch `gh-pages`, which holds the content of `dist/` after `npm run build`. A push to `main` alone
does not change the site. `public/CNAME` names the domain and `public/.nojekyll` lets GitHub serve `_astro/`: keep both. The DNS is at BigRock.
GitHub does not read `public/_headers`, so the content security policy is in the page (`src/layouts/Page.astro`).
After publishing, `npm run indexnow` tells Bing and others what changed.

## What to change where

| What | File |
|---|---|
| Site address, app address, length of the trial, phone number, city | `src/config.ts` |
| The words of the front page, titles and descriptions | `src/words.ts` |
| About and Contact | `src/pages/about.astro`, `src/pages/contact.astro` |
| Blog articles | `src/content/blog/`, one file each |
| Colours, radii, shadows | `src/styles/theme.css` (the app's theme, landing colours at the end) |
| Preview pictures for WhatsApp and others | `npm run share` draws them from the titles (`scripts/share.mjs`, needs Chrome or Edge) |

The trial length is also set in the app (Admin → Pricing & trial). Change both.

## Documents

- [SEO audit](docs/SEO_AUDIT.md), [keywords](docs/SEO_KEYWORD_RESEARCH.md), [plan and monthly review](docs/SEO_IMPLEMENTATION_PLAN.md), [QA report and your steps](docs/SEO_QA_REPORT.md)
- [Visitor alerts on Telegram](docs/VISITOR_TRACKING_TELEGRAM.md): the worker in `worker/`, how to switch it on

## Rules of the owner

- The page says the problem and what is better after, in few words, and the free trial. Not a list of features, not how
  the app does it, no screens of the app.
- **No price.** "Pricing: Coming soon". The build stops when it finds one.
- For every photography business, not only weddings.
- No review, rating, number of customers or logo that is not real.
- Colours only from `theme.css`. The site is always light, with no switch; ink is used for one section of a page and the footer.

## Logo

The master files are in `shutter-desk-logo/` (its `README.txt` has colours, clear space and smallest size). The app has the same folder: change both. Here it is drawn in `src/components/Mark.astro` (header),
as wide as the window and cut off by the bottom edge in `Footer.astro` (the owner's wish; the green point stays whole), large in `MarkLarge.astro`, on the brand page, in the preview pictures and in the icons in `public/`. Never narrower than 90 px, and at
least the dot's width of free space around it.

## The look: minimal, and only the brand

The owner found the first version (halftone dots, glows, film, a lens ring) far too much. The site now follows its own brand page and nothing else:

- **Five colours, one job each.** Paper is the page (white for every second section), ink is every word and one dark section, blue is only
  the thing to press, gold is a second light (a weekend in the calendar, the shoot on About), green means *found* and nothing else is ever green.
- **One point holds.** The headline of a page ends in the green point of the logo (`Held.astro`). The 404 page has none: nothing was found there.
- **Type does the work.** Host Grotesk for headlines, large, tight, never in capitals. Inter for everything else. Short sentences, no exclamation marks.
- No gradients, glows, shadows, patterns, tilted cards, small labels above headings, or drawings that only decorate. If a section looks empty, make the words better.

## A new article

Copy a file in `src/content/blog/`. The file name becomes the address. The build stops when a field at the top is missing or a
title is too long for a search result. `short` is the answer in two or three lines, shown first. Then run
`npm run share` for its preview picture. The list, the sitemap and the RSS feed follow by themselves.

Write only what a source says, and name it in `sources`. For law and tax set `advice`, which adds the note at the end. When a rule
changes, correct the article and add `updated: 2027-05-13`. The 2027 calendar reads `src/dates2027.ts`.

**Look at these again:** the DGCA registration notice (drone article) and the DPDP date of 13 May 2027.

## Motion

One idea, in `src/styles/motion.css`: **search, lock, hold**, the way a camera focuses. Only the point moves, and the blades that close around
it: the full stop of a headline, the large mark, the points in the list of messages, the frame around a button under the pointer. Each moves
once and then stays still. No page transitions, nothing follows the pointer, nothing hides a word before a script has run, and
`prefers-reduced-motion` switches all of it off. If the site stands still on your computer, look there first: Windows → Settings →
Accessibility → Visual effects → Animation effects.

`/brand/` tells the story of the logo and has the files to download (`public/brand/`, copies of the master files).

## Search

The build writes finished HTML: title, description, canonical, Open Graph, sitemap with pictures, robots, and structured data
(Organization, WebSite, WebPage, SoftwareApplication, FAQPage, BlogPosting, BreadcrumbList, `src/seo.ts`) made from the same words the page
shows. `scripts/check.mjs` checks every page after each build: title, description, canonical, links, pictures, no price.

`previous/` holds the landing page the app had before this one, and `previous/site-2026-12-26/` the first, louder version of this site.
Nothing uses them; delete them when you no longer need them.
