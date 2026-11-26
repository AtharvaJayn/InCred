// The screenshots on the wall: ./manifest.json lists every image in public/proof/ (already blurred: names, photos,
// emails and phone numbers). To add or remove a screenshot, edit the manifest and the matching thumb/full files.
import manifest from './manifest.json';

export const IS_SAMPLE = false;
export const ITEMS = manifest.items;

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'posts', label: 'Comments' },   // label was 'Posts' until 7 Nov 2026; the id stays 'posts' (manifest.json uses it)
  { id: 'inbound', label: 'Inbound' },
  { id: 'testimonials', label: 'Testimonials' },
];

export const countFor = (id) => (id === 'all' ? ITEMS.length : ITEMS.filter((it) => it.category === id).length);

/** Items for a filter, mixed so neighbours differ (round-robin across categories, strongest first). */
export function itemsFor(id) {
  if (id !== 'all') return ITEMS.filter((it) => it.category === id).sort((a, b) => a.priority - b.priority);
  const byCat = new Map();
  for (const it of [...ITEMS].sort((a, b) => a.priority - b.priority)) {
    if (!byCat.has(it.category)) byCat.set(it.category, []);
    byCat.get(it.category).push(it);
  }
  const queues = [...byCat.values()].sort((a, b) => b.length - a.length);
  const out = [];
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) out.push(q.shift());
  return out;
}

// Paths in the manifest are relative to the site base (works at / and in sub-folders, as vite.config sets base './').
export const url = (p) => import.meta.env.BASE_URL + p;
