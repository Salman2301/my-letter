import type { Cookies } from '@sveltejs/kit';

const NAME = 'ml_own';

/** Slugs this browser has managed, so the writer's own visits aren't counted as opens. */
export function ownedSlugs(cookies: Cookies): string[] {
	return (cookies.get(NAME) ?? '').split('.').filter((s) => /^[A-Za-z0-9]{12,24}$/.test(s));
}

export function rememberOwned(cookies: Cookies, slug: string) {
	const list = [slug, ...ownedSlugs(cookies).filter((s) => s !== slug)].slice(0, 25);
	cookies.set(NAME, list.join('.'), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: 60 * 60 * 24 * 365
	});
}
