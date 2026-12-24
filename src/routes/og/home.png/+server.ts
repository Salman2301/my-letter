import { renderEnvelopeOg } from '$lib/server/og';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const png = await renderEnvelopeOg({
		recipient: 'someone special',
		sender: null,
		paper: 'blush',
		headline: 'Say what you’ve been meaning to say'
	});
	return new Response(new Uint8Array(png), {
		headers: {
			'content-type': 'image/png',
			'cache-control': 'public, max-age=86400, s-maxage=604800'
		}
	});
};
