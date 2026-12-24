import { cf, db } from './env';
import { sha256 } from './crypto';

/** A stable, non-reversible key for the client, so we never store raw IPs. */
export async function clientKey(ip: string): Promise<string> {
	return (await sha256(`${cf().RATE_LIMIT_SALT ?? 'my-letter'}:${ip}`)).slice(0, 32);
}

/** Sliding-window limit. Returns true if allowed (and records the hit). Fails open on database errors. */
export async function allow(bucket: string, max: number, windowSeconds: number): Promise<boolean> {
	// Local e2e runs only. Never set this in production.
	if (cf().E2E_BYPASS_RATE_LIMIT === '1') return true;
	const now = Date.now();
	try {
		const row = await db()
			.prepare('SELECT COUNT(*) AS n FROM rate_hits WHERE bucket = ? AND created_at > ?')
			.bind(bucket, now - windowSeconds * 1000)
			.first<{ n: number }>();
		if ((row?.n ?? 0) >= max) return false;
		await db().prepare('INSERT INTO rate_hits (bucket, created_at) VALUES (?, ?)').bind(bucket, now).run();
		// Occasionally sweep old hits (older than a day).
		if (Math.random() < 0.02)
			await db().prepare('DELETE FROM rate_hits WHERE created_at < ?').bind(now - 86_400_000).run();
		return true;
	} catch (e) {
		console.error('rate limit failed', e);
		return true;
	}
}
