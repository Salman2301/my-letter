import { error, fail } from '@sveltejs/kit';
import { REPORT_REASONS } from '$lib/letter';
import { verifyPasscode } from '$lib/server/crypto';
import { fileReport, getBySlug, isBot, recordView, stateOf, toPublic } from '$lib/server/letters';
import { allow, clientKey } from '$lib/server/rate-limit';
import { ownedSlugs } from '$lib/server/owner-cookie';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, request, setHeaders, cookies }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const row = await getBySlug(params.slug);
	if (!row)
		error(404, 'We couldn’t find that letter. The link may be incomplete, or it was deleted.');

	const state = stateOf(row);
	const letter = toPublic(row);
	if (state !== 'ok') return { state, letter, locked: false, body: null };

	const locked = !!row.passcode_hash;
	const isOwner = ownedSlugs(cookies).includes(row.slug);
	if (!locked && !isOwner && !isBot(request.headers.get('user-agent'))) await recordView(row);
	return { state, letter, locked, body: locked ? null : row.body };
};

export const actions: Actions = {
	unlock: async ({ params, request, getClientAddress, cookies }) => {
		const row = await getBySlug(params.slug);
		if (!row || stateOf(row) !== 'ok') error(404, 'Letter not found');
		if (!row.passcode_hash) return { body: row.body };

		const passcode = String((await request.formData()).get('passcode') ?? '');
		const key = await clientKey(getClientAddress());
		if (!(await allow(`unlock:${row.id}:${key}`, 8, 15 * 60)))
			return fail(429, { unlockError: 'Too many tries. Please wait a few minutes and try again.' });
		if (!passcode || !(await verifyPasscode(passcode, row.passcode_hash)))
			return fail(400, { unlockError: 'That’s not quite it. Try again?' });

		if (!ownedSlugs(cookies).includes(row.slug)) await recordView(row);
		return { body: row.body };
	},

	report: async ({ params, request, getClientAddress }) => {
		const row = await getBySlug(params.slug);
		if (!row) error(404, 'Letter not found');
		const form = await request.formData();
		const reason = String(form.get('reason') ?? '');
		if (!(reason in REPORT_REASONS)) return fail(400, { reportError: 'Please pick a reason.' });
		const details =
			String(form.get('details') ?? '')
				.trim()
				.slice(0, 1000) || null;

		const key = await clientKey(getClientAddress());
		if (!(await allow(`report:${key}`, 10, 60 * 60)))
			return fail(429, { reportError: 'Too many reports. Please try again later.' });
		await fileReport(row, reason, details, key);
		return { reported: true };
	}
};
