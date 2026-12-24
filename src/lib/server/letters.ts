import { error } from '@sveltejs/kit';
import { expiryToDate, type LetterInput, type PublicLetter } from '$lib/letter';
import { isOccasion, isPaper, isScript } from '$lib/occasions';
import { db } from './supabase';
import { hashPasscode, newSlug, newToken, safeEqual, sha256 } from './crypto';
import type { Tables } from './database.types';

export type LetterRow = Tables<'letters'>;

export function toPublic(row: LetterRow): PublicLetter {
	return {
		slug: row.slug,
		recipient: row.recipient,
		sender: row.sender,
		closing: row.closing,
		occasion: isOccasion(row.occasion) ? row.occasion : 'thinking',
		paper: isPaper(row.paper) ? row.paper : 'ivory',
		script: isScript(row.script) ? row.script : 'serif',
		createdAt: row.created_at
	};
}

export type LetterState = 'ok' | 'expired' | 'hidden';

export function stateOf(row: LetterRow, now = new Date()): LetterState {
	if (row.hidden) return 'hidden';
	if (row.expires_at && new Date(row.expires_at) <= now) return 'expired';
	return 'ok';
}

export async function getBySlug(slug: string): Promise<LetterRow | null> {
	if (!/^[A-Za-z0-9]{12,24}$/.test(slug)) return null;
	const { data, error: err } = await db()
		.from('letters')
		.select('*')
		.eq('slug', slug)
		.maybeSingle();
	if (err) {
		console.error('getBySlug', err.message);
		error(503, 'We couldn’t reach the letterbox. Please try again in a moment.');
	}
	return data;
}

/** Loads a letter and checks the private edit token. Throws 404 on any mismatch. */
export async function getForOwner(slug: string, token: string | null): Promise<LetterRow> {
	const row = await getBySlug(slug);
	if (!row || !token || !safeEqual(await sha256(token), row.edit_token_hash))
		error(404, 'Letter not found');
	return row;
}

export async function createLetter(input: LetterInput, creatorKey: string) {
	const token = newToken();
	const base = {
		edit_token_hash: await sha256(token),
		recipient: input.recipient,
		sender: input.sender,
		closing: input.closing,
		occasion: input.occasion,
		paper: input.paper,
		script: input.script,
		body: input.body,
		passcode_hash: input.passcode ? await hashPasscode(input.passcode) : null,
		expires_at: expiryToDate(input.expiry ?? 'never')?.toISOString() ?? null,
		creator_key: creatorKey
	};
	for (let attempt = 0; attempt < 3; attempt++) {
		const slug = newSlug();
		const { error: err } = await db()
			.from('letters')
			.insert({ ...base, slug });
		if (!err) return { slug, token };
		if (err.code !== '23505') {
			console.error('createLetter', err.message);
			break;
		}
	}
	error(503, 'We couldn’t save your letter. Please try again.');
}

export async function updateLetter(row: LetterRow, input: LetterInput) {
	const patch: Partial<LetterRow> = {
		recipient: input.recipient,
		sender: input.sender,
		closing: input.closing,
		occasion: input.occasion,
		paper: input.paper,
		script: input.script,
		body: input.body,
		updated_at: new Date().toISOString()
	};
	if (input.passcode !== undefined)
		patch.passcode_hash = input.passcode ? await hashPasscode(input.passcode) : null;
	if (input.expiry !== undefined)
		patch.expires_at = expiryToDate(input.expiry)?.toISOString() ?? null;
	const { error: err } = await db().from('letters').update(patch).eq('id', row.id);
	if (err) {
		console.error('updateLetter', err.message);
		error(503, 'We couldn’t save your changes. Please try again.');
	}
}

export async function deleteLetter(row: LetterRow) {
	const { error: err } = await db().from('letters').delete().eq('id', row.id);
	if (err) {
		console.error('deleteLetter', err.message);
		error(503, 'We couldn’t delete the letter. Please try again.');
	}
}

export async function recordView(row: LetterRow) {
	const { error: err } = await db().rpc('record_view', { p_id: row.id });
	if (err) console.error('record_view', err.message);
}

export async function fileReport(
	row: LetterRow,
	reason: string,
	details: string | null,
	reporter: string
) {
	const { error: err } = await db().rpc('file_report', {
		p_id: row.id,
		p_reason: reason,
		p_details: details ?? '',
		p_reporter: reporter
	});
	if (err) {
		console.error('file_report', err.message);
		error(503, 'We couldn’t send the report. Please try again.');
	}
}

const BOT_UA =
	/bot|crawler|spider|preview|facebookexternalhit|slack|whatsapp|telegram|discord|twitter|linkedin|embedly|skype|vkshare|pinterest|google-?read|headless/i;
export function isBot(ua: string | null): boolean {
	return !ua || BOT_UA.test(ua);
}
