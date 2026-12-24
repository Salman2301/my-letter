import { error, fail } from '@sveltejs/kit';
import { REPORT_REASONS, parseComment } from '$lib/letter';
import { verifyPasscode } from '$lib/server/crypto';
import { getDesign } from '$lib/server/designs';
import { deviceHash } from '$lib/server/device';
import { cf, db } from '$lib/server/env';
import {
	addComment, burn, deleteComment, fileReport, getBySlug, getComment, isBot, isOwner,
	listComments, recordView, stateOf, toPublic, type LetterRow
} from '$lib/server/letters';
import { allow, clientKey } from '$lib/server/rate-limit';
import { VOICE_GRACE_MS, photoUrls, voiceUrl } from '$lib/server/voice-access';
import { deletePhotos, storedPhotos } from '$lib/server/photos';
import type { PhotoView } from '$lib/photos';
import type { Actions, PageServerLoad } from './$types';

async function load404(slug: string): Promise<LetterRow> {
	const row = await getBySlug(slug);
	if (!row) error(404, 'We couldn’t find that letter. The link may be incomplete, or it was deleted.');
	return row;
}

/** Deletes a burned letter's voice note and photos once the grace period is over. */
async function sweepMedia(row: LetterRow) {
	if (!row.burned_at || row.burned_at + VOICE_GRACE_MS >= Date.now() || (!row.audio_key && !row.photos)) return;
	if (row.audio_key) await cf().AUDIO.delete(row.audio_key).catch(() => {});
	await deletePhotos(cf().AUDIO, storedPhotos(row.photos).map((p) => p.key));
	await db()
		.prepare('UPDATE letters SET audio_key = NULL, audio_type = NULL, audio_seconds = NULL, photos = NULL WHERE id = ?')
		.bind(row.id)
		.run();
}

export const load: PageServerLoad = async ({ params, request, setHeaders, cookies, url }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const row = await load404(params.slug);
	const state = stateOf(row);
	const letter = toPublic(row);
	const design = getDesign(letter.design)!;
	const owner = await isOwner(row, url.searchParams.get('k'), await deviceHash(cookies));
	const base = { state, letter, design, owner, revealAt: row.reveal_at, locked: false, gated: false, body: null as string | null, voice: null as string | null, photos: [] as PhotoView[], comments: [] as Awaited<ReturnType<typeof listComments>> };
	if (state === 'burned') await sweepMedia(row);
	if (state !== 'ok') return base;

	const locked = !!row.passcode_hash;
	// Read-once letters are only revealed through the open action, so link previews can't burn them.
	const gated = !!row.read_once && !owner;
	const comments = row.is_public ? await listComments(row) : [];
	if (locked || gated) return { ...base, locked, gated, comments };
	if (!owner && !isBot(request.headers.get('user-agent'))) await recordView(row);
	return { ...base, body: row.body, voice: await voiceUrl(row), photos: await photoUrls(row), comments };
};

export const actions: Actions = {
	/** Opens a passcode-locked and/or read-once letter. */
	open: async ({ params, request, getClientAddress, cookies }) => {
		const row = await load404(params.slug);
		if (stateOf(row) !== 'ok') return fail(410, { openError: 'This letter can no longer be opened.' });
		const owner = await isOwner(row, null, await deviceHash(cookies));
		if (row.passcode_hash) {
			const passcode = String((await request.formData()).get('passcode') ?? '');
			const key = await clientKey(getClientAddress());
			if (!(await allow(`unlock:${row.id}:${key}`, 8, 15 * 60)))
				return fail(429, { openError: 'Too many tries. Please wait a few minutes and try again.' });
			if (!passcode || !(await verifyPasscode(passcode, row.passcode_hash)))
				return fail(400, { openError: 'That’s not quite it. Try again?' });
		}
		const body = row.body;
		const voice = await voiceUrl(row);
		const photos = await photoUrls(row);
		if (!owner) {
			await recordView(row);
			if (row.read_once) await burn(row);
		}
		return { body, voice, photos };
	},

	comment: async ({ params, request, getClientAddress }) => {
		const row = await load404(params.slug);
		if (stateOf(row) !== 'ok' || !row.is_public || !row.allow_comments)
			return fail(403, { commentError: 'Comments are closed.' });
		const form = await request.formData();
		if (form.get('website')) return fail(400, { commentError: 'Something went wrong.' });
		const parsed = parseComment(form);
		if (!parsed.ok) return fail(400, { commentError: parsed.error });
		const key = await clientKey(getClientAddress());
		if (!(await allow(`comment:${key}`, 6, 10 * 60)) || !(await allow(`comment:${row.id}:${key}`, 3, 60 * 60)))
			return fail(429, { commentError: 'You’re commenting a lot. Please wait a little.' });
		await addComment(row, parsed.name, parsed.body, key);
		return { commented: true };
	},

	deleteComment: async ({ params, request, cookies }) => {
		const row = await load404(params.slug);
		const form = await request.formData();
		if (!(await isOwner(row, String(form.get('k') ?? '') || null, await deviceHash(cookies)))) error(403, 'Only the writer can remove comments.');
		await deleteComment(row, String(form.get('id') ?? ''));
		return { commentDeleted: true };
	},

	report: async ({ params, request, getClientAddress }) => {
		const row = await load404(params.slug);
		const form = await request.formData();
		const reason = String(form.get('reason') ?? '');
		if (!(reason in REPORT_REASONS)) return fail(400, { reportError: 'Please pick a reason.' });
		const details = String(form.get('details') ?? '').trim().slice(0, 1000) || null;
		const commentId = String(form.get('commentId') ?? '') || null;
		if (commentId && !(await getComment(row, commentId))) return fail(404, { reportError: 'That comment is gone.' });
		const key = await clientKey(getClientAddress());
		if (!(await allow(`report:${key}`, 10, 60 * 60)))
			return fail(429, { reportError: 'Too many reports. Please try again later.' });
		await fileReport(row, reason, details, key, commentId);
		return { reported: commentId ?? 'letter' };
	}
};
