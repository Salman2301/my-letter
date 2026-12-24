import { cf } from './env';
import { sha256, safeEqual } from './crypto';
import type { LetterRow } from './letters';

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
