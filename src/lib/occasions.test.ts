import { describe, expect, it } from 'vitest';
import { OCCASION_LIST, OCCASIONS, getOccasion, isOccasion, upcomingFestivals } from './occasions';

const IDS = (
	'apology thanks love anniversary farewell birthday congrats getwell missyou thinking sympathy holiday ' +
	'newhome newjob leavingjob retirement promotion coworker welcome welcomeback newbusiness teacher ' +
	'graduation wedding engagement newbaby babyshower proposal exams goodluck milestone bonvoyage ' +
	'friendship encouragement newpet petloss heartbreak justbecause secretadmirer invitation remembrance longdistance ' +
	'christmas newyear diwali holi eid ramadan lunarnewyear valentines easter thanksgiving halloween hanukkah ' +
	'mothersday fathersday rakhi navratri pongal ganesh'
).split(' ');

describe('occasions', () => {
	it('defines every catalog id exactly once', () => {
		expect(new Set(OCCASION_LIST.map((o) => o.id))).toEqual(new Set(IDS));
		expect(OCCASION_LIST).toHaveLength(IDS.length);
		for (const id of IDS) expect(isOccasion(id)).toBe(true);
	});

	it('has well-formed copy', () => {
		for (const o of OCCASION_LIST) {
			expect(o.greeting, o.id).toContain('{name}');
			expect(o.greeting.length, o.id).toBeLessThanOrEqual(40);
			expect(o.closing.length, o.id).toBeLessThanOrEqual(30);
			expect(o.blurb.length, o.id).toBeLessThanOrEqual(60);
			expect(o.prompts, o.id).toHaveLength(4);
			expect(o.keywords.length, o.id).toBeGreaterThan(0);
		}
	});

	it('gives every dated festival all three years', () => {
		const festivals = OCCASION_LIST.filter((o) => o.group === 'festivals' && o.id !== 'holiday');
		expect(festivals).toHaveLength(18);
		for (const o of festivals) {
			for (const y of [2026, 2027, 2028])
				expect(o.dates?.[y], `${o.id} ${y}`).toMatch(new RegExp(`^${y}-\\d\\d-\\d\\d$`));
		}
	});

	it('falls back to thinking and finds upcoming festivals', () => {
		expect(getOccasion('nope').id).toBe('thinking');
		expect(getOccasion(null)).toBe(OCCASIONS.thinking);
		const next = upcomingFestivals(new Date(2026, 11, 24));
		expect(next.map((n) => n.occasion.id)).toEqual(['christmas', 'newyear', 'pongal']);
		expect(next[0].daysAway).toBe(1);
	});
});
