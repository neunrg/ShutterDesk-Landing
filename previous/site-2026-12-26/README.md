# Shutter Desk: the website

The public site of Shutter Desk, for **shutterdesk.in**: front page, About, Contact and a blog. Static files, no server, no tracking.
The app is another repository; this one only links to it.

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # writes dist/ and checks it (scripts/check.mjs)
npm run preview    # the built page
npm run typecheck
```

## Going live (Cloudflare)

1. Push this folder as its own repository.
2. Cloudflare → Workers & Pages → Create → connect the repository. Build command `npm run build`, deploy command
   `npx wrangler deploy` (it reads `wrangler.json`). With Pages instead: output folder `dist`.
3. Settings → Domains: add `shutterdesk.in`, and send `www.shutterdesk.in` to it with a redirect rule (301).
4. [Google Search Console](https://search.google.com/search-console): add the domain, submit `https://shutterdesk.in/sitemap.xml`.
   Bing Webmaster Tools can import it from there.

Any other host works too: it is a folder of files. `public/_headers` is read by Cloudflare and Netlify.

## What to change where

| What | File |
|---|---|
| Site address, app address, length of the trial, phone number, city | `src/config.ts` |
| The words of the front page, titles and descriptions | `src/words.ts` |
| About and Contact | `src/pages/about.astro`, `src/pages/contact.astro` |
| Blog articles | `src/content/blog/`, one file each |
| Colours, radii, shadows | `src/styles/theme.css` (the app's theme, landing colours at the end) |
| The drawn pictures (contact sheet, blog) | `scripts/frames.mjs`, then `npm run frames` |
| Preview picture for WhatsApp and others | `public/og.png`, 1200 × 630 |

The trial length is also set in the app (Admin → Pricing & trial). Change both.

## Rules of the owner

- The page says the problem and what is better after, in few words, and the free trial. Not a list of features, not how
  the app does it, no screens of the app.
- **No price.** "Pricing: Coming soon". The build stops when it finds one.
- For every photography business, not only weddings.
- No review, rating, number of customers or logo that is not real.
- Colours only from `theme.css`. The site is always light, with no switch; dark is only used for single sections.

## Logo

The master files live in the app's repository, `shutter-desk-logo/`. Here it is drawn in `src/components/Mark.astro` (header and footer), as two
blades of dots around the words (`src/scripts/halftone.ts`), on the laptop (`Desk.astro`), in the corner of the blog previews
(`scripts/frames.mjs`), in `public/og.png` and in the icons in `public/`. Focus green is `--nui-logo-focus` in `theme.css`, also used
where the camera locks on a word. Never narrower than 90 px, and at least the dot's width of free space around it.

## The idea

A photographer thinks in light and focus, so the page does too. Dots make the two blades of the logo and open around
the headline (`src/scripts/halftone.ts`). A camera locks on one word. A lens ring pulls six messages every studio has had into
focus (`PullFocus.astro`, `src/scripts/page.ts`). The kinds of studio are a contact sheet, the trial is a roll of film.
Blue hour on the left, golden hour on the right. Without JavaScript, or with reduced motion, every word is still there.

## A new article

Copy a file in `src/content/blog/`. The file name becomes the address. The build stops when a field at the top is missing or a
title is too long for a search result. `short` is the answer in two or three lines, shown first. `cover` is the name of a picture in
`scripts/frames.mjs` (draw a new one there and run `npm run frames`, or use an old one again). The list, the sitemap, the RSS feed and the
preview for WhatsApp follow by themselves.

Write only what a source says, and name it in `sources`. For law and tax set `advice`, which adds the note at the end. When a rule
changes, correct the article and add `updated: 2027-05-13`. The 2027 calendar reads `src/dates2027.ts`.

**Look at these again:** the DGCA registration notice (drone article) and the DPDP date of 13 May 2027.

## Motion

One idea, in `src/styles/motion.css`: **search, lock, hold**, the way a camera focuses. Something looks for its place (blur, a hair too
far), finds it (green), and then stays still. New movements use the three curves at the top of that file. Nothing loops only to
look busy, nothing hides a word before a script has run, and `prefers-reduced-motion` switches all of it off. If the site stands
still on your computer, look there first: Windows → Settings → Accessibility → Visual effects → Animation effects.

`/brand/` tells the story of the logo and has the files to download (`public/brand/`, copies of the master files). Its film is
`src/scripts/brand.ts`: one number, how far the section is scrolled, moves everything.

## Search

The build writes finished HTML: title, description, canonical, Open Graph, sitemap with pictures, robots, and structured data
(Organization, WebSite, WebPage, SoftwareApplication, FAQPage, BlogPosting, BreadcrumbList, `src/seo.ts`) made from the same words the page
shows. `scripts/check.mjs` checks every page after each build: title, description, canonical, links, pictures, no price.

`previous/` holds the landing page the app had before this one. Nothing uses it; delete it when you no longer need it.
