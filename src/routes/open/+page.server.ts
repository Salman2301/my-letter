import { listPublic, toPublic } from '$lib/server/letters';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	setHeaders({ 'cache-control': 'public, max-age=60' });
	const rows = await listPublic(48);
	return { letters: rows.map((r) => ({ ...toPublic(r), excerpt: r.body.slice(0, 220) })) };
};
