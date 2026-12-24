import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
	// Letters and owner pages are private: keep them out of search engines.
	if (event.url.pathname.startsWith('/l/') || event.url.pathname.startsWith('/e/'))
		response.headers.set('X-Robots-Tag', 'noindex, nofollow');
	return response;
};
