import { error } from '@sveltejs/kit';
import { categories } from '$lib/catalog';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => categories.map(category => ({ category: category.slug }));

export const load: PageLoad = ({ params }) => {
  const index = categories.findIndex(item => item.slug === params.category);
  if (index < 0) error(404, 'Style category not found');
  const next = categories[(index + 1) % categories.length];
  return { category: categories[index], index, total: categories.length, next: { name: next.name, slug: next.slug, image: next.image } };
};
