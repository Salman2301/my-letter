import { fail, redirect } from '@sveltejs/kit';
import { parseLetterForm, type FormValues } from '$lib/letter';
import { getDesign } from '$lib/server/designs';
import { deviceHash } from '$lib/server/device';
import { cf } from '$lib/server/env';
import { deleteLetter, getForOwner, stateOf, toPublic, updateLetter } from '$lib/server/letters';
import { photoUrls, voiceUrl } from '$lib/server/voice-access';
import { commitPhotos, deletePhotos, parsePhotoForm, storedPhotos } from '$lib/server/photos';
import { deleteVoice, parseVoiceUpload, saveVoice } from '$lib/server/voice';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, cookies, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const token = url.searchParams.get('k');
	const row = await getForOwner(params.slug, token, await deviceHash(cookies));
	const letter = toPublic(row);
	const initial: FormValues = {
		occasion: letter.occasion,
		design: letter.design,
		recipient: row.recipient,
		sender: row.sender ?? '',
		greeting: letter.greeting,
		closing: row.closing ?? '',
		body: row.body,
		stickers: row.stickers ?? 'design',
		music: row.music ?? '',
		expiry: 'never',
		revealAt: '',
		readOnce: !!row.read_once,
		isPublic: !!row.is_public,
		allowComments: !!row.allow_comments
	};
	const vurl = await voiceUrl(row);
	return {
		token,
		isNew: url.searchParams.has('new'),
		letter,
		design: getDesign(letter.design)!,
		initial,
		state: stateOf(row),
		hasPasscode: !!row.passcode_hash,
		revealAt: row.reveal_at,
		expiresAt: row.expires_at,
		voice: vurl && row.audio_seconds ? { url: vurl, seconds: row.audio_seconds } : null,
		photos: await photoUrls(row),
		views: row.views,
		firstOpenedAt: row.first_opened_at,
		lastOpenedAt: row.last_opened_at,
		burnedAt: row.burned_at,
		createdAt: row.created_at
	};
};

async function owner(slug: string, form: FormData, cookies: import('@sveltejs/kit').Cookies) {
	return getForOwner(slug, String(form.get('k') ?? '') || null, await deviceHash(cookies));
}

export const actions: Actions = {
	save: async ({ params, request, cookies }) => {
		const form = await request.formData();
		const row = await owner(params.slug, form, cookies);
		if (row.burned_at) return fail(400, { errors: { form: 'This letter has already been read and can’t be changed.' } });
		const parsed = parseLetterForm(form, 'edit');
		if (!parsed.ok) return fail(400, { errors: parsed.errors });

		const existingPhotos = storedPhotos(row.photos);
		const photoPlan = await parsePhotoForm(form, existingPhotos);
		if (photoPlan && 'error' in photoPlan) return fail(400, { errors: { photos: photoPlan.error } });

		let audio: Parameters<typeof updateLetter>[2] = undefined;
		const action = String(form.get('voice_action') ?? 'keep');
		if (action === 'new') {
			const v = parseVoiceUpload(form);
			if (v === 'invalid' || !v) return fail(400, { errors: { voice: 'That voice note didn’t work. Keep it under 3 minutes and try again.' } });
			audio = { ...(await saveVoice(cf().AUDIO, v.file)), seconds: v.seconds };
		} else if (action === 'remove') audio = null;
		if (audio !== undefined && row.audio_key) await deleteVoice(cf().AUDIO, row.audio_key).catch(() => {});

		let photos: Parameters<typeof updateLetter>[3] = undefined;
		if (photoPlan) {
			const { stored, removed } = await commitPhotos(cf().AUDIO, photoPlan.plan, existingPhotos);
			photos = stored;
			await deletePhotos(cf().AUDIO, removed);
		}

		await updateLetter(row, parsed.value, audio, photos);
		return { saved: true };
	},
	delete: async ({ params, request, cookies }) => {
		const row = await owner(params.slug, await request.formData(), cookies);
		if (row.audio_key) await deleteVoice(cf().AUDIO, row.audio_key).catch(() => {});
		await deletePhotos(cf().AUDIO, storedPhotos(row.photos).map((p) => p.key));
		await deleteLetter(row);
		redirect(303, '/letters?deleted=1');
	}
};
