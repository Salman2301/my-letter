import { designsFor } from '$lib/designs/render';
import { getDesigns } from '$lib/server/designs';
import { getOccasion, upcomingFestivals } from '$lib/occasions';
import type { HeroScene, UpcomingFestival } from '$lib/components/landing/types';
import type { PageServerLoad } from './$types';

type SceneCopy = Omit<HeroScene, 'label' | 'emoji'>;

const SCENES: SceneCopy[] = [
	{
		occasion: 'love',
		design: 'a-pressed-rose',
		recipient: 'Maya',
		sender: 'Sam',
		greeting: 'My dearest Maya,',
		body: 'Some mornings I still can’t believe I get to wake up next to you.\n\nYou make the ordinary feel like a song I never want to end. So here it is on paper, where you can keep it.',
		closing: 'Forever yours,'
	},
	{
		occasion: 'birthday',
		design: 'e-balloon-bash',
		recipient: 'Leo',
		sender: 'Priya',
		greeting: 'Happy birthday, Leo!',
		body: 'Another lap around the sun, and you still make every room louder and brighter.\n\nThank you for the voice notes at 2 a.m., the terrible puns, and for always picking up. Cake is on me.',
		closing: 'Love you loads,'
	},
	{
		occasion: 'thanks',
		design: 'c-pressed-wildflower',
		recipient: 'Mum',
		sender: 'Ana',
		greeting: 'Dear Mum,',
		body: 'I never really thanked you for all the small things: the packed lunches, the late-night lifts, the way you always knew.\n\nI see it all now. Thank you.',
		closing: 'With all my love,'
	},
	{
		occasion: 'missyou',
		design: 'a-moonlit-longing',
		recipient: 'Noor',
		sender: 'Ravi',
		greeting: 'Dear Noor,',
		body: 'It’s late here and the moon is doing that thing you love.\n\nEight time zones feel like nothing and everything at once. Counting the days until I see you.',
		closing: 'Always,'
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
				closing: festive.sample.closing ?? 'With love,'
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
