import { fail, redirect } from '@sveltejs/kit';
import { LIMITS, defaultFormValues, parseLetterForm } from '$lib/letter';
import { isOccasion } from '$lib/occasions';
import { createLetter } from '$lib/server/letters';
import { allow, clientKey } from '$lib/server/rate-limit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const o = url.searchParams.get('occasion');
	const initial = defaultFormValues(isOccasion(o) ? o : 'thinking');
	const to = url.searchParams.get('to');
	if (to) initial.recipient = to.replace(/\s+/g, ' ').trim().slice(0, LIMITS.recipient);
	return { initial };
};

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const form = await request.formData();
		// Honeypot: real people never fill this in.
		if (form.get('website'))
			return fail(400, { errors: { form: 'Something went wrong.' }, values: null });

		const parsed = parseLetterForm(form, 'create');
		if (!parsed.ok) return fail(400, { errors: parsed.errors, values: parsed.values });

		const key = await clientKey(getClientAddress());
		const okHour = await allow(`create:h:${key}`, 8, 60 * 60);
		const okDay = okHour && (await allow(`create:d:${key}`, 30, 24 * 60 * 60));
		if (!okHour || !okDay)
			return fail(429, {
				errors: {
					form: 'You’ve sealed a lot of letters recently. Please take a breather and try again later.'
				},
				values: null
			});

		const { slug, token } = await createLetter(parsed.value, key);
		redirect(303, `/e/${slug}?k=${encodeURIComponent(token)}&new=1`);
	}
};
