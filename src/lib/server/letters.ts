import { error } from '@sveltejs/kit';
import { expiryToTime, type LetterInput, type PublicLetter } from '$lib/letter';
import { isOccasion } from '$lib/occasions';
import { defaultDesignFor, isDesignId, type Sticker } from '$lib/designs/render';
import { isTrackId } from '$lib/music';
import type { StoredPhoto } from '$lib/photos';
import { db } from './env';
import { storedPhotos } from './photos';
import { hashPasscode, newSlug, newToken, safeEqual, sha256 } from './crypto';

export interface LetterRow {
	id: string;
	slug: string;
	edit_token_hash: string;
	device_hash: string | null;
	user_id: string | null;
	recipient: string;
	sender: string | null;
	greeting: string | null;
	closing: string | null;
	occasion: string;
	design: string;
	body: string;
	stickers: string | null;
	music: string | null;
	audio_key: string | null;
	audio_type: string | null;
	audio_seconds: number | null;
	photos: string | null;
	passcode_hash: string | null;
	reveal_at: number | null;
	expires_at: number | null;
	read_once: number;
	burned_at: number | null;
	is_public: number;
	allow_comments: number;
	hidden: number;
	views: number;
	first_opened_at: number | null;
	last_opened_at: number | null;
	created_at: number;
	updated_at: number;
}

const SLUG = /^[A-Za-z0-9]{12,24}$/;

function parseStickersJson(s: string | null): Sticker[] | null {
	if (!s) return null;
	try {
		const v = JSON.parse(s);
		return Array.isArray(v) ? v : null;
	} catch {
		return null;
	}
}

export function toPublic(row: LetterRow): PublicLetter {
	const occasion = isOccasion(row.occasion) ? row.occasion : 'thinking';
	return {
		slug: row.slug,
		recipient: row.recipient,
		sender: row.sender,
		greeting: row.greeting ?? 'Dear {name},',
		closing: row.closing,
		occasion,
		design: isDesignId(row.design) ? row.design : defaultDesignFor(occasion),
		stickers: parseStickersJson(row.stickers),
		music: row.music && isTrackId(row.music) ? row.music : null,
		voiceSeconds: row.audio_key ? row.audio_seconds : null,
		photoCount: storedPhotos(row.photos).length,
		isPublic: !!row.is_public,
		allowComments: !!row.is_public && !!row.allow_comments,
		readOnce: !!row.read_once,
		createdAt: row.created_at
	};
}

export type LetterState = 'ok' | 'scheduled' | 'expired' | 'burned' | 'hidden';

export function stateOf(row: LetterRow, now = Date.now()): LetterState {
	if (row.hidden) return 'hidden';
	if (row.burned_at) return 'burned';
	if (row.expires_at && row.expires_at <= now) return 'expired';
	if (row.reveal_at && row.reveal_at > now) return 'scheduled';
	return 'ok';
}

export async function getBySlug(slug: string): Promise<LetterRow | null> {
	if (!SLUG.test(slug)) return null;
	return db().prepare('SELECT * FROM letters WHERE slug = ?').bind(slug).first<LetterRow>();
}

/** True when the request comes from whoever wrote the letter (edit token or this device). */
export async function isOwner(row: LetterRow, token: string | null, device: string | null): Promise<boolean> {
	if (token && safeEqual(await sha256(token), row.edit_token_hash)) return true;
	return !!device && !!row.device_hash && safeEqual(device, row.device_hash);
}

/** Loads a letter for its owner. Throws 404 on any mismatch. */
export async function getForOwner(slug: string, token: string | null, device: string | null): Promise<LetterRow> {
	const row = await getBySlug(slug);
	if (!row || !(await isOwner(row, token, device))) error(404, 'Letter not found');
	return row;
}

export async function listForDevice(device: string): Promise<LetterRow[]> {
	const { results } = await db()
		.prepare('SELECT * FROM letters WHERE device_hash = ? ORDER BY created_at DESC LIMIT 200')
		.bind(device)
		.all<LetterRow>();
	return results;
}

export async function listPublic(limit = 24, before?: number): Promise<LetterRow[]> {
	const { results } = await db()
		.prepare(
			`SELECT * FROM letters WHERE is_public = 1 AND hidden = 0 AND burned_at IS NULL
			 AND (reveal_at IS NULL OR reveal_at <= ?1) AND (expires_at IS NULL OR expires_at > ?1)
			 AND created_at < ?2 ORDER BY created_at DESC LIMIT ?3`
		)
		.bind(Date.now(), before ?? Date.now() + 1, limit)
		.all<LetterRow>();
	return results;
}

export interface AudioInfo {
	key: string;
	type: string;
	seconds: number;
}

export async function createLetter(input: LetterInput, device: string, audio: AudioInfo | null, photos: StoredPhoto[] = []) {
	const token = newToken();
	const now = Date.now();
	const id = crypto.randomUUID();
	const passcodeHash = input.passcode ? await hashPasscode(input.passcode) : null;
	const revealAt = input.revealAt ?? null;
	const expiresAt = expiryToTime(input.expiry ?? 'never', revealAt ?? now);
	for (let attempt = 0; attempt < 3; attempt++) {
		const slug = newSlug();
		try {
			await db()
				.prepare(
					`INSERT INTO letters (id, slug, edit_token_hash, device_hash, recipient, sender, greeting, closing,
					 occasion, design, body, stickers, music, audio_key, audio_type, audio_seconds, photos, passcode_hash,
					 reveal_at, expires_at, read_once, is_public, allow_comments, created_at, updated_at)
					 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
				)
				.bind(
					id, slug, await sha256(token), device, input.recipient, input.sender, input.greeting,
					input.closing, input.occasion, input.design, input.body,
					input.stickers ? JSON.stringify(input.stickers) : null, input.music,
					audio?.key ?? null, audio?.type ?? null, audio?.seconds ?? null,
					photos.length ? JSON.stringify(photos) : null, passcodeHash, revealAt,
					expiresAt, input.readOnce ? 1 : 0, input.isPublic ? 1 : 0, input.allowComments ? 1 : 0, now, now
				)
				.run();
			return { slug, token };
		} catch (e) {
			if (!String(e).includes('UNIQUE')) {
				console.error('createLetter', e);
				break;
			}
		}
	}
	error(503, 'We couldn’t save your letter. Please try again.');
}

export async function updateLetter(
	row: LetterRow,
	input: LetterInput,
	audio: AudioInfo | null | undefined,
	photos?: StoredPhoto[]
) {
	const now = Date.now();
	const sets: string[] = [];
	const vals: unknown[] = [];
	const set = (col: string, v: unknown) => {
		sets.push(`${col} = ?`);
		vals.push(v);
	};
	set('recipient', input.recipient);
	set('sender', input.sender);
	set('greeting', input.greeting);
	set('closing', input.closing);
	set('occasion', input.occasion);
	set('design', input.design);
	set('body', input.body);
	set('stickers', input.stickers ? JSON.stringify(input.stickers) : null);
	set('music', input.music);
	set('read_once', input.readOnce ? 1 : 0);
	set('is_public', input.isPublic ? 1 : 0);
	set('allow_comments', input.allowComments ? 1 : 0);
	if (input.passcode !== undefined) set('passcode_hash', input.passcode ? await hashPasscode(input.passcode) : null);
	if (input.isPublic) set('passcode_hash', null);
	const revealAt = input.revealAt === undefined ? row.reveal_at : input.revealAt;
	if (input.revealAt !== undefined) set('reveal_at', input.revealAt);
	if (input.expiry !== undefined) set('expires_at', expiryToTime(input.expiry, revealAt ?? now));
	if (audio !== undefined) {
		set('audio_key', audio?.key ?? null);
		set('audio_type', audio?.type ?? null);
		set('audio_seconds', audio?.seconds ?? null);
	}
	if (photos !== undefined) set('photos', photos.length ? JSON.stringify(photos) : null);
	set('updated_at', now);
	await db()
		.prepare(`UPDATE letters SET ${sets.join(', ')} WHERE id = ?`)
		.bind(...vals, row.id)
		.run();
}

export async function deleteLetter(row: LetterRow) {
	await db().prepare('DELETE FROM letters WHERE id = ?').bind(row.id).run();
}

export async function recordView(row: LetterRow) {
	const now = Date.now();
	await db()
		.prepare(
			'UPDATE letters SET views = views + 1, first_opened_at = COALESCE(first_opened_at, ?), last_opened_at = ? WHERE id = ?'
		)
		.bind(now, now, row.id)
		.run();
}

/**
 * Read-once letters: wipe the words once they have been read. The voice note and photos stay reachable
 * (by token) for MEDIA_GRACE_MS so the open page can still play/show them, then sweepBurnedMedia deletes them.
 */
export async function burn(row: LetterRow) {
	await db()
		.prepare("UPDATE letters SET burned_at = ?, body = '' WHERE id = ? AND burned_at IS NULL")
		.bind(Date.now(), row.id)
		.run();
}

export async function fileReport(row: LetterRow, reason: string, details: string | null, reporter: string, commentId: string | null = null) {
	const now = Date.now();
	await db().batch([
		db()
			.prepare(
				'INSERT OR IGNORE INTO reports (letter_id, comment_id, reason, details, reporter_key, created_at) VALUES (?,?,?,?,?,?)'
			)
			.bind(row.id, commentId, reason, details, reporter, now),
		// Auto-hide after 3 distinct reports; a person can review later.
		commentId
			? db()
					.prepare(
						'UPDATE comments SET hidden = 1 WHERE id = ? AND (SELECT COUNT(*) FROM reports WHERE comment_id = ?) >= 3'
					)
					.bind(commentId, commentId)
			: db()
					.prepare(
						'UPDATE letters SET hidden = 1 WHERE id = ? AND (SELECT COUNT(*) FROM reports WHERE letter_id = ? AND comment_id IS NULL) >= 3'
					)
					.bind(row.id, row.id)
	]);
}

// ---- comments (public letters) ----

export interface CommentRow {
	id: string;
	letter_id: string;
	author_name: string | null;
	body: string;
	author_key: string;
	hidden: number;
	created_at: number;
}

export async function listComments(row: LetterRow): Promise<{ id: string; name: string | null; body: string; createdAt: number }[]> {
	const { results } = await db()
		.prepare('SELECT * FROM comments WHERE letter_id = ? AND hidden = 0 ORDER BY created_at ASC LIMIT 300')
		.bind(row.id)
		.all<CommentRow>();
	return results.map((c) => ({ id: c.id, name: c.author_name, body: c.body, createdAt: c.created_at }));
}

export async function addComment(row: LetterRow, name: string | null, body: string, authorKey: string) {
	await db()
		.prepare('INSERT INTO comments (id, letter_id, author_name, body, author_key, created_at) VALUES (?,?,?,?,?,?)')
		.bind(crypto.randomUUID(), row.id, name, body, authorKey, Date.now())
		.run();
}

export async function getComment(row: LetterRow, id: string): Promise<CommentRow | null> {
	return db().prepare('SELECT * FROM comments WHERE id = ? AND letter_id = ?').bind(id, row.id).first<CommentRow>();
}

export async function deleteComment(row: LetterRow, id: string) {
	await db().prepare('DELETE FROM comments WHERE id = ? AND letter_id = ?').bind(id, row.id).run();
}

const BOT_UA =
	/bot|crawler|spider|preview|facebookexternalhit|slack|whatsapp|telegram|discord|twitter|linkedin|embedly|skype|vkshare|pinterest|google-?read|headless/i;
export function isBot(ua: string | null): boolean {
	return !ua || BOT_UA.test(ua);
}
