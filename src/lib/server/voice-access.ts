import { cf } from './env';
import { sha256, safeEqual } from './crypto';
import type { PhotoView } from '$lib/photos';
import { stateOf, type LetterRow } from './letters';
import { photoViews, storedPhotos } from './photos';

/** After a read-once letter is burned its voice note stays playable this long, then it is deleted. */
export const VOICE_GRACE_MS = 3 * 60 * 60 * 1000;

/** An unguessable per-letter token for the voice note URL (given only to people who may read it). */
export async function voiceToken(row: LetterRow): Promise<string> {
	return (await sha256(`voice:${cf().RATE_LIMIT_SALT ?? 'my-letter'}:${row.id}`)).slice(0, 32);
}
export async function checkVoiceToken(row: LetterRow, t: string | null): Promise<boolean> {
	return !!t && safeEqual(t, await voiceToken(row));
}
export async function voiceUrl(row: LetterRow): Promise<string | null> {
	return row.audio_key ? `/l/${row.slug}/voice?t=${await voiceToken(row)}` : null;
}

/** Photo URLs for people who may read the letter (same token as the voice note). */
export async function photoUrls(row: LetterRow): Promise<PhotoView[]> {
	const photos = storedPhotos(row.photos);
	return photos.length ? photoViews(row.slug, photos, await voiceToken(row)) : [];
}

/**
 * Voice note and photos are reachable while the letter is open, or briefly after a read-once letter burns.
 * Scheduled letters too: before the reveal only the writer has been given the token (for the preview).
 */
export function mediaReachable(row: LetterRow, now = Date.now()): boolean {
	const state = stateOf(row, now);
	return state === 'ok' || state === 'scheduled' || (state === 'burned' && !!row.burned_at && row.burned_at + VOICE_GRACE_MS > now);
}
