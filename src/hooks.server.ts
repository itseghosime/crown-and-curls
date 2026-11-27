import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  // Enhanced forms must use a same-origin path rather than a protocol-relative location.
  if (event.url.pathname.startsWith('//')) return new Response('Invalid path.', { status: 400 });
  const response = await resolve(event);
  if (event.url.pathname === '/staff' || event.url.pathname.startsWith('/staff/')) {
    // Redirect responses can have immutable headers.
    const staffResponse = new Response(response.body, response);
    staffResponse.headers.set('Cache-Control', 'private, no-store');
    staffResponse.headers.set('Referrer-Policy', 'no-referrer');
    staffResponse.headers.set('X-Frame-Options', 'DENY');
    staffResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return staffResponse;
  }
  return response;
};
