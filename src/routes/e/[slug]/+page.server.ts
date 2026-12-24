import { fail, redirect } from '@sveltejs/kit';
import { parseLetterForm } from '$lib/letter';
import { deleteLetter, getForOwner, stateOf, toPublic, updateLetter } from '$lib/server/letters';
import { rememberOwned } from '$lib/server/owner-cookie';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, cookies, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const token = url.searchParams.get('k');
	const row = await getForOwner(params.slug, token);
	rememberOwned(cookies, row.slug);
	return {
		token: token as string,
		isNew: url.searchParams.has('new'),
		letter: toPublic(row),
		body: row.body,
		state: stateOf(row),
		hasPasscode: !!row.passcode_hash,
		expiresAt: row.expires_at,
		views: row.views,
		firstOpenedAt: row.first_opened_at,
		updatedAt: row.updated_at
	};
};

async function ownerFromForm(slug: string, form: FormData) {
	return getForOwner(slug, String(form.get('k') ?? ''));
}

export const actions: Actions = {
	save: async ({ params, request }) => {
		const form = await request.formData();
		const row = await ownerFromForm(params.slug, form);
		const parsed = parseLetterForm(form, 'edit');
		if (!parsed.ok) return fail(400, { errors: parsed.errors });
		await updateLetter(row, parsed.value);
		return { saved: true };
	},
	delete: async ({ params, request }) => {
		const row = await ownerFromForm(params.slug, await request.formData());
		await deleteLetter(row);
		redirect(303, '/?deleted=1');
	}
};
