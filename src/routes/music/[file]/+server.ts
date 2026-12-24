import { error } from '@sveltejs/kit';
import { isTrackId } from '$lib/music';
import { serveR2 } from '$lib/server/media';
import type { RequestHandler } from './$types';

// Background-music tracks from R2 (music/<id>.mp3), with Range support. Files never change.
const CACHE = 'public, max-age=31536000, immutable';

export const GET: RequestHandler = async ({ params, platform, request }) => {
	const id = params.file.replace(/\.mp3$/, '');
	if (!params.file.endsWith('.mp3') || !isTrackId(id)) error(404, 'Not found');
	const bucket = platform?.env.AUDIO;
	if (!bucket) error(503, 'Audio storage unavailable');
	return serveR2(bucket, `music/${id}.mp3`, request, CACHE);
};

export const HEAD: RequestHandler = GET;
