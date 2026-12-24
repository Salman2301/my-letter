import { designsFor, type Sticker } from '$lib/designs/render';
import { tracksFor } from '$lib/music';
import type { PhotoView } from '$lib/photos';
import { getDesigns } from '$lib/server/designs';
import { getOccasion, upcomingFestivals } from '$lib/occasions';
import type { HeroScene, UpcomingFestival } from '$lib/components/landing/types';
import type { PageServerLoad } from './$types';

type SceneCopy = Omit<HeroScene, 'label' | 'emoji'>;

const st = (emoji: string, x: number, y: number, size = 34, rotate = 0): Sticker => ({ emoji, x, y, size, rotate, style: 'diecut' });
const photo = (name: string, w: number, h: number, meta: Omit<PhotoView, 'url' | 'w' | 'h'>): PhotoView => ({
	url: `/samples/photo-${name}.jpg`,
	w,
	h,
	...meta
});

const SCENES: SceneCopy[] = [
	{
		occasion: 'love',
		design: 'a-pressed-rose',
		recipient: 'Maya',
		sender: 'Sam',
		greeting: 'My dearest Maya,',
		body: 'Some mornings I still can’t believe I get to wake up next to you.\n\nYou make the ordinary feel like a song I never want to end. So here it is on paper, where you can keep it.',
		closing: 'Forever yours,',
		stickers: [st('😘', 91, 4, 32, 12), st('💕', 10, 90, 30, -10)],
		music: 'there-is-romance',
		voice: { src: '/sample-voice/voice-love.m4a', seconds: 12 },
		photos: [
			photo('love-sunset', 900, 1100, { frame: 'polaroid', filter: 'warm', caption: 'Our first sunset', rotate: -4 }),
			photo('love-coffee', 900, 900, { frame: 'taped', filter: 'vintage', caption: 'Sunday coffee', rotate: 3 })
		]
	},
	{
		occasion: 'birthday',
		design: 'e-balloon-bash',
		recipient: 'Leo',
		sender: 'Priya',
		greeting: 'Happy birthday, Leo!',
		body: 'Another lap around the sun, and you still make every room louder and brighter.\n\nThank you for the voice notes at 2 a.m., the terrible puns, and for always picking up. Cake is on me.',
		closing: 'Love you loads,',
		stickers: [st('🎂', 86, 7, 38, 10), st('🎉', 9, 88, 34, -12), st('🥳', 88, 86, 30, 8)],
		music: 'winner-winner',
		voice: { src: '/sample-voice/voice-birthday.m4a', seconds: 8 },
		photos: [
			photo('birthday-cake', 900, 1100, { frame: 'snapshot', filter: 'golden', caption: 'Make a wish!', rotate: -3 }),
			photo('birthday-balloons', 900, 900, { frame: 'stamp', filter: 'vivid', caption: '', rotate: 4 })
		]
	},
	{
		occasion: 'thanks',
		design: 'c-pressed-wildflower',
		recipient: 'Mum',
		sender: 'Ana',
		greeting: 'Dear Mum,',
		body: 'I never really thanked you for all the small things: the packed lunches, the late-night lifts, the way you always knew.\n\nI see it all now. Thank you.',
		closing: 'With all my love,',
		stickers: [st('🌷', 86, 8, 36, 8), st('🤍', 10, 90, 28, -8)],
		music: 'heartwarming',
		voice: { src: '/sample-voice/voice-thanks.m4a', seconds: 8 },
		photos: [photo('thanks-lunch', 900, 900, { frame: 'film', filter: 'fade', caption: 'Sunday lunch at yours', rotate: 0 })]
	},
	{
		occasion: 'missyou',
		design: 'a-moonlit-longing',
		recipient: 'Noor',
		sender: 'Ravi',
		greeting: 'Dear Noor,',
		body: 'It’s late here and the moon is doing that thing you love.\n\nEight time zones feel like nothing and everything at once. Counting the days until I see you.',
		closing: 'Always,',
		stickers: [st('🌙', 86, 7, 36, 14), st('✨', 10, 88, 28, 0)],
		music: 'dreamer',
		voice: { src: '/sample-voice/voice-missyou.m4a', seconds: 7 },
		photos: [photo('missyou-moon', 900, 1100, { frame: 'polaroid', filter: 'cool', caption: 'Same moon', rotate: 3 })]
	}
];

const label = (id: string) => {
	const o = getOccasion(id);
	return { label: o.name, emoji: o.emoji };
};

export const load: PageServerLoad = () => {
	const now = new Date();
	const upcoming: UpcomingFestival[] = upcomingFestivals(now, 4).map((u) => ({
		id: u.occasion.id,
		name: u.occasion.name,
		emoji: u.occasion.emoji,
		blurb: u.occasion.blurb,
		date: u.date,
		daysAway: u.daysAway,
		design: designsFor(u.occasion.id)[0]?.id ?? null
	}));

	const scenes: SceneCopy[] = [...SCENES];
	// If a festival is close, open the hero with one of its designs (they come with sample text).
	const soon = upcoming.find((u) => u.daysAway <= 21);
	if (soon) {
		const ids = designsFor(soon.id).map((d) => d.id);
		const festive = getDesigns(ids).find(
			(d) => d.occasions[0] === soon.id && d.sample?.body?.length && d.sample.greeting
		);
		if (festive?.sample) {
			scenes.unshift({
				occasion: soon.id,
				design: festive.id,
				recipient: 'Ada',
				sender: 'Sam',
				greeting: festive.sample.greeting!.replace('{name}', 'Ada'),
				body: festive.sample.body!.join('\n\n'),
				closing: festive.sample.closing ?? 'With love,',
				music: tracksFor(soon.id)[0]?.id ?? null,
				voice: { src: '/sample-voice/voice-festive.m4a', seconds: 7 },
				photos: [photo('festive-lights', 900, 1100, { frame: 'polaroid', filter: 'golden', caption: 'Lights are up!', rotate: -3 })]
			});
			scenes.pop();
		}
	}

	const designs = getDesigns(scenes.map((s) => s.design));
	return {
		scenes: scenes.map((s) => ({ ...s, ...label(s.occasion) })) as HeroScene[],
		designs,
		upcoming
	};
};
