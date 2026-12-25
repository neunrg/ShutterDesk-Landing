import { getCollection } from 'astro:content';

// The order on the page when several were written on the same day.
const FIRST = ['2027-wedding-dates-for-photographers', 'dpdp-act-photographers-client-photos', 'gst-for-photographers-india'];
const place = (id: string): number => (FIRST.indexOf(id) + FIRST.length + 1) % (FIRST.length + 1);
/** Newest first. */
export const posts = async () => (await getCollection('blog')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || place(a.id) - place(b.id) || a.id.localeCompare(b.id));
