// Last step of the build: writes the landing page into dist/index.html, so a
// search engine, a link preview and a slow phone get the real page before any
// JavaScript runs. Also adds what only the build knows (the site's address).
import { readFileSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { createServer } from 'vite';

const site = JSON.parse(readFileSync('wrangler.json', 'utf8')).vars.ALLOWED_ORIGIN.replace(/\/$/, '');
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
try {
  const { default: LandingPage } = await vite.ssrLoadModule('/src/pages/LandingPage.tsx');
  const { NAME, TITLE, DESCRIPTION, HEADLINE, questions } = await vite.ssrLoadModule('/src/lib/landing.ts');
  const { DEFAULT_PRICING } = await vite.ssrLoadModule('/shared/catalog.ts');
  const page = renderToString(createElement(StaticRouter, { location: '/' }, createElement(LandingPage)));

  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${site}/#org`, name: NAME, url: `${site}/`, logo: { '@type': 'ImageObject', url: `${site}/icon-512.png`, width: 512, height: 512 }, areaServed: 'IN' },
      { '@type': 'WebSite', '@id': `${site}/#site`, name: NAME, alternateName: 'ShutterDesk', url: `${site}/`, publisher: { '@id': `${site}/#org` }, inLanguage: 'en-IN' },
      { '@type': 'WebPage', '@id': `${site}/#page`, url: `${site}/`, name: TITLE, description: DESCRIPTION, isPartOf: { '@id': `${site}/#site` }, about: { '@id': `${site}/#app` }, primaryImageOfPage: `${site}/og.png`, inLanguage: 'en-IN' },
      // No `offers` and no rating: there is no price yet, and nobody has reviewed it.
      { '@type': 'SoftwareApplication', '@id': `${site}/#app`, name: NAME, url: `${site}/`, description: DESCRIPTION, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Photography studio management', operatingSystem: 'Any (web browser)', image: `${site}/og.png`, audience: { '@type': 'BusinessAudience', audienceType: 'Photographers, filmmakers and photography studios' }, publisher: { '@id': `${site}/#org` } },
      { '@type': 'FAQPage', mainEntity: questions(DEFAULT_PRICING.trialDays).map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) },
    ],
  };
  const safe = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const head = [
    `<title>${safe(TITLE)}</title>`,
    `<meta name="description" content="${safe(DESCRIPTION)}" />`,
    `<link rel="canonical" href="${site}/" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${NAME}" />`,
    '<meta property="og:locale" content="en_IN" />',
    `<meta property="og:title" content="${safe(TITLE)}" />`,
    `<meta property="og:description" content="${safe(DESCRIPTION)}" />`,
    `<meta property="og:url" content="${site}/" />`,
    `<meta property="og:image" content="${site}/og.png" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${NAME}: ${HEADLINE}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    // A closing tag inside a question must not end the script early.
    `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');

  const html = readFileSync('dist/index.html', 'utf8');
  const out = html
    .replace(/<title>[^<]*<\/title>/, () => '')
    .replace(/\s*<meta name="description"[^>]*>/, () => '')
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${page}</div>`);
  if (!out.includes('<h1') || !out.includes('ld+json')) throw new Error('The landing page was not written into dist/index.html');
  if (out.includes('₹')) throw new Error('The landing page shows a price. It must not (AGENTS.md)');
  writeFileSync('dist/index.html', out);
  writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
  writeFileSync('dist/robots.txt', `${readFileSync('public/robots.txt', 'utf8').trimEnd()}\nSitemap: ${site}/sitemap.xml\n`);
  console.log(`prerendered / (${Math.round(out.length / 1024)} kB) for ${site}`);
} finally {
  await vite.close();
}
