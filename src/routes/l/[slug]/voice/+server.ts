import { error } from '@sveltejs/kit';
import { cf } from '$lib/server/env';
import { getBySlug } from '$lib/server/letters';
import { serveR2 } from '$lib/server/media';
import { checkVoiceToken, mediaReachable } from '$lib/server/voice-access';

async function handle({ params, url, request }: { params: { slug: string }; url: URL; request: Request }) {
	const row = await getBySlug(params.slug);
	if (!row?.audio_key || !(await checkVoiceToken(row, url.searchParams.get('t')))) error(404, 'Not found');
	if (!mediaReachable(row)) error(404, 'Not found');
	return serveR2(cf().AUDIO, row.audio_key, request, 'private, max-age=3600');
}
export const GET = handle;
export const HEAD = handle;
