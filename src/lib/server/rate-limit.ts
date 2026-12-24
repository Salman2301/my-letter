import { env } from '$env/dynamic/private';
import { db } from './supabase';
import { sha256 } from './crypto';

/** A stable, non-reversible key for the client, so we never store raw IPs. */
export async function clientKey(ip: string): Promise<string> {
	return (await sha256(`${env.RATE_LIMIT_SALT ?? 'my-letter'}:${ip}`)).slice(0, 32);
}

/** Returns true if the action is allowed. Fails open if the database call itself errors. */
export async function allow(bucket: string, max: number, windowSeconds: number): Promise<boolean> {
	// Local e2e runs only. Never set this in production.
	if (env.E2E_BYPASS_RATE_LIMIT === '1') return true;
	const { data, error } = await db().rpc('rate_limit', {
		p_bucket: bucket,
		p_max: max,
		p_window_seconds: windowSeconds
	});
	if (error) {
		console.error('rate_limit failed', error.message);
		return true;
	}
	return data === true;
}
