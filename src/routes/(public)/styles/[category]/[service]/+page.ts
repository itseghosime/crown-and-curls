import { error } from '@sveltejs/kit';
import { categories } from '$lib/catalog';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () =>
  categories.flatMap(category => category.services.map(service => ({ category: category.slug, service: service.slug })));

export const load: PageLoad = ({ params }) => {
  const category = categories.find(item => item.slug === params.category);
  const service = category?.services.find(item => item.slug === params.service);
  if (!category || !service) error(404, 'Service not found');
  // Looks with photographs first, so the row reads visually.
  const related = category.services
    .filter(item => item.slug !== service.slug)
    .sort((a, b) => Number(!!b.image) - Number(!!a.image))
    .slice(0, 4);
  return { category: { name: category.name, slug: category.slug }, service, related };
};
