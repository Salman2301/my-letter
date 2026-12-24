import { deviceHash } from '$lib/server/device';
import { listForDevice, stateOf, toPublic } from '$lib/server/letters';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, setHeaders, url }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const device = await deviceHash(cookies);
	const rows = device ? await listForDevice(device) : [];
	return {
		deleted: url.searchParams.has('deleted'),
		letters: rows.map((r) => ({
			...toPublic(r),
			state: stateOf(r),
			views: r.views,
			firstOpenedAt: r.first_opened_at,
			revealAt: r.reveal_at,
			hasPasscode: !!r.passcode_hash,
			excerpt: r.body.slice(0, 140)
		}))
	};
};
