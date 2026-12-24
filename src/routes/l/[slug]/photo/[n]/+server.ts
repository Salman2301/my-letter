import { error } from '@sveltejs/kit';
import { cf } from '$lib/server/env';
import { getBySlug } from '$lib/server/letters';
import { serveR2 } from '$lib/server/media';
import { storedPhotos } from '$lib/server/photos';
import { checkVoiceToken, mediaReachable } from '$lib/server/voice-access';

async function handle({ params, url, request }: { params: { slug: string; n: string }; url: URL; request: Request }) {
	const row = await getBySlug(params.slug);
	if (!row?.photos || !(await checkVoiceToken(row, url.searchParams.get('t')))) error(404, 'Not found');
	const photo = /^[0-2]$/.test(params.n) ? storedPhotos(row.photos)[Number(params.n)] : undefined;
	if (!photo || !mediaReachable(row)) error(404, 'Not found');
	// The URL carries a version (?v=) tied to the stored object, so a long private cache is safe.
	return serveR2(cf().AUDIO, photo.key, request, 'private, max-age=86400');
}
export const GET = handle;
export const HEAD = handle;
