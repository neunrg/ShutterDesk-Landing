import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One article = one file in src/content/blog. The build stops when a field is missing.
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(20).max(60),
    description: z.string().min(110).max(160),
    topic: z.enum(['Season', 'Money', 'Law']),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    cover: z.string(), // a picture from scripts/frames.mjs
    alt: z.string(),
    short: z.array(z.string()).min(2), // the answer first, before anybody scrolls
    dates: z.boolean().default(false), // draws the 2027 calendar
    advice: z.enum(['law', 'tax', 'none']).default('none'),
    sources: z.array(z.object({ name: z.string(), url: z.url() })).min(1),
  }),
});
export const collections = { blog };
