import { error, json } from '@sveltejs/kit';
import { getDesign } from '$lib/server/designs';

// Full design JSON for the live preview. Designs never change once shipped, so cache hard.
export function GET({ params }) {
	const d = getDesign(params.id);
	if (!d) error(404, 'No such design');
	return json(d, { headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' } });
}
