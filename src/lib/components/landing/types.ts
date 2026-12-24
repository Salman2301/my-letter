/** One letter shown in the landing hero: a real design with a short sample written for it. */
export interface HeroScene {
	occasion: string;
	label: string;
	emoji: string;
	design: string;
	recipient: string;
	sender: string;
	greeting: string;
	body: string;
	closing: string;
}

/** A festival coming up soon, for the "Up next" strip. */
export interface UpcomingFestival {
	id: string;
	name: string;
	emoji: string;
	blurb: string;
	date: string;
	daysAway: number;
	design: string | null;
}
