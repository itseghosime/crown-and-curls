import { resolve } from '$app/paths';
import type { ResolvedPathname } from '$app/types';

// Typed internal links. SvelteKit's resolve() checks each route exists and applies the base path if
// the site is ever deployed under one, which is why the lint rule asks for it on every link.

/** A style category, or a service inside it. */
export function styleLink(category: string, service?: string): ResolvedPathname {
  return service
    ? resolve('/(public)/styles/[category]/[service]', { category, service })
    : resolve('/(public)/styles/[category]', { category });
}

/** A service from its catalogue key, `category/service`. */
export function lookLink(key: string): ResolvedPathname {
  const [category, service] = key.split('/');
  return styleLink(category, service);
}

/** The appointments page, with a service preselected when given its `category/service` key. */
export function bookLink(key?: string): ResolvedPathname {
  return key ? resolve(`/appointments?service=${encodeURIComponent(key)}`) : resolve('/appointments');
}
