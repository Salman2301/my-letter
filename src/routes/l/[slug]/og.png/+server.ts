import { error } from '@sveltejs/kit';
import { renderEnvelopeOg } from '$lib/server/og';
import { getBySlug, stateOf, toPublic } from '$lib/server/letters';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const row = await getBySlug(params.slug);
	if (!row) error(404, 'Not found');
	const letter = toPublic(row);
	const ok = stateOf(row) === 'ok';
	const png = await renderEnvelopeOg({
		recipient: ok ? letter.recipient : 'you',
		sender: ok ? letter.sender : null,
		paper: letter.paper,
		headline: ok ? undefined : 'A letter, sealed with care'
	});
	return new Response(new Uint8Array(png), {
		headers: {
			'content-type': 'image/png',
			'cache-control': 'public, max-age=600, s-maxage=3600'
		}
	});
};
