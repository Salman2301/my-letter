import { error } from '@sveltejs/kit';
import { serveR2 } from '$lib/server/media';
import type { RequestHandler } from './$types';

// Voice notes for the landing-page samples, from R2 (samples/voice-<name>.m4a) so Range works (iOS needs it).
// Upload with: npx wrangler r2 object put my-letter-audio/samples/<file> --file assets/samples/<file> --remote
const FILES = new Set(['voice-love.m4a', 'voice-birthday.m4a', 'voice-thanks.m4a', 'voice-missyou.m4a', 'voice-festive.m4a']);

export const GET: RequestHandler = async ({ params, platform, request }) => {
	if (!FILES.has(params.file)) error(404, 'Not found');
	const bucket = platform?.env.AUDIO;
	if (!bucket) error(503, 'Audio storage unavailable');
	return serveR2(bucket, `samples/${params.file}`, request, 'public, max-age=86400');
};

export const HEAD: RequestHandler = GET;
