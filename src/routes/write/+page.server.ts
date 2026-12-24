import { fail, redirect } from '@sveltejs/kit';
import { LIMITS, defaultFormValues, parseLetterForm } from '$lib/letter';
import { isOccasion } from '$lib/occasions';
import { getDesign } from '$lib/server/designs';
import { createLetter } from '$lib/server/letters';
import { allow, clientKey } from '$lib/server/rate-limit';
import { deviceHash } from '$lib/server/device';
import { cf } from '$lib/server/env';
import { parseVoiceUpload, saveVoice } from '$lib/server/voice';
import { commitPhotos, parsePhotoForm } from '$lib/server/photos';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => {
	const o = url.searchParams.get('occasion');
	const designParam = url.searchParams.get('design');
	// A design link alone picks its own occasion.
	const fromDesign = designParam ? getDesign(designParam) : null;
	const occasion = isOccasion(o) ? o : (fromDesign?.occasions[0] ?? 'thinking');
	const initial = defaultFormValues(isOccasion(occasion) ? occasion : 'thinking', designParam);
	const to = url.searchParams.get('to');
	if (to) initial.recipient = to.replace(/\s+/g, ' ').trim().slice(0, LIMITS.recipient);
	return { initial, design: getDesign(initial.design)! };
};

export const actions: Actions = {
	default: async ({ request, getClientAddress, cookies }) => {
		const form = await request.formData();
		// Honeypot: real people never fill this in.
		if (form.get('website')) return fail(400, { errors: { form: 'Something went wrong.' } });

		const parsed = parseLetterForm(form, 'create');
		if (!parsed.ok) return fail(400, { errors: parsed.errors });

		const voice = form.get('voice_action') === 'new' ? parseVoiceUpload(form) : null;
		if (voice === 'invalid')
			return fail(400, { errors: { voice: 'That voice note didn’t work. Keep it under 3 minutes and try again.' } });

		const photoPlan = await parsePhotoForm(form, []);
		if (photoPlan && 'error' in photoPlan) return fail(400, { errors: { photos: photoPlan.error } });

		const key = await clientKey(getClientAddress());
		const okHour = await allow(`create:h:${key}`, 8, 60 * 60);
		const okDay = okHour && (await allow(`create:d:${key}`, 30, 24 * 60 * 60));
		if (!okHour || !okDay)
			return fail(429, {
				errors: { form: 'You’ve sealed a lot of letters recently. Please take a breather and try again later.' }
			});

		const audio = voice ? { ...(await saveVoice(cf().AUDIO, voice.file)), seconds: voice.seconds } : null;
		const photos = photoPlan ? (await commitPhotos(cf().AUDIO, photoPlan.plan, [])).stored : [];
		const device = (await deviceHash(cookies, true))!;
		const { slug, token } = await createLetter(parsed.value, device, audio, photos);
		redirect(303, `/e/${slug}?k=${encodeURIComponent(token)}&new=1`);
	}
};
