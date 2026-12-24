import { error } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';

/** Cloudflare bindings for the current request. */
export function cf() {
	const env = getRequestEvent().platform?.env;
	if (!env?.DB) error(503, 'The letterbox is unavailable right now. Please try again in a moment.');
	return env;
}
export const db = () => cf().DB;
