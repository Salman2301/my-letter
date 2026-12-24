import type { Cookies } from '@sveltejs/kit';
import { newToken, sha256 } from './crypto';

const NAME = 'ml_dev';

/** A random per-browser key, so people can find letters they wrote on this device without an account. */
export async function deviceHash(cookies: Cookies, create = false): Promise<string | null> {
	let key = cookies.get(NAME);
	if (!key || !/^[A-Za-z0-9_-]{20,64}$/.test(key)) {
		if (!create) return null;
		key = newToken();
		cookies.set(NAME, key, { path: '/', httpOnly: true, sameSite: 'lax', secure: true, maxAge: 60 * 60 * 24 * 400 });
	}
	return sha256(`device:${key}`);
}
