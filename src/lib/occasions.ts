export type PaperId = 'ivory' | 'blush' | 'sage' | 'sky' | 'kraft' | 'midnight';
export type ScriptId = 'serif' | 'hand';
export type OccasionId = 'apology' | 'thanks' | 'love' | 'farewell' | 'birthday' | 'thinking';

export interface Paper {
	id: PaperId;
	name: string;
	/** paper background */
	bg: string;
	/** ink color */
	ink: string;
	/** muted ink for meta text */
	muted: string;
	/** wax seal / accent */
	accent: string;
	/** envelope body */
	envelope: string;
	/** envelope shadow/flap */
	envelopeDark: string;
}

export const PAPERS: Record<PaperId, Paper> = {
	ivory: {
		id: 'ivory',
		name: 'Ivory',
		bg: '#fcf7ee',
		ink: '#2b2622',
		muted: '#7c7064',
		accent: '#a8473a',
		envelope: '#eadcc4',
		envelopeDark: '#d9c6a6'
	},
	blush: {
		id: 'blush',
		name: 'Blush',
		bg: '#fdf1f0',
		ink: '#3a2328',
		muted: '#8d6a70',
		accent: '#bf3f66',
		envelope: '#f2cfd3',
		envelopeDark: '#e7b4bb'
	},
	sage: {
		id: 'sage',
		name: 'Sage',
		bg: '#f2f6ee',
		ink: '#24302a',
		muted: '#66766b',
		accent: '#4d7a58',
		envelope: '#d5e2cf',
		envelopeDark: '#bfd2b7'
	},
	sky: {
		id: 'sky',
		name: 'Sky',
		bg: '#f1f5fb',
		ink: '#1f2b3d',
		muted: '#647187',
		accent: '#3b6aa8',
		envelope: '#d3e0f0',
		envelopeDark: '#b9cce5'
	},
	kraft: {
		id: 'kraft',
		name: 'Kraft',
		bg: '#f4ead6',
		ink: '#3b2e1e',
		muted: '#80694b',
		accent: '#9a5b25',
		envelope: '#d8bf94',
		envelopeDark: '#c6a777'
	},
	midnight: {
		id: 'midnight',
		name: 'Midnight',
		bg: '#1e2338',
		ink: '#efe8d8',
		muted: '#a9a28f',
		accent: '#d1a85e',
		envelope: '#2c3352',
		envelopeDark: '#232942'
	}
};

export interface Prompt {
	/** shown as guidance */
	label: string;
	/** inserted into the letter when tapped */
	starter: string;
}

export interface Occasion {
	id: OccasionId;
	name: string;
	/** short line used on the landing page */
	blurb: string;
	paper: PaperId;
	script: ScriptId;
	closing: string;
	prompts: Prompt[];
}

export const OCCASIONS: Record<OccasionId, Occasion> = {
	apology: {
		id: 'apology',
		name: 'I’m sorry',
		blurb: 'Own it, gently. Make things right.',
		paper: 'ivory',
		script: 'serif',
		closing: 'Sincerely,',
		prompts: [
			{
				label: 'Name what happened, without excuses',
				starter: 'I’ve been thinking about what happened, and I want to own my part in it. '
			},
			{
				label: 'Show you understand how it felt for them',
				starter: 'I can only imagine how that must have felt for you. '
			},
			{
				label: 'Say what you’ll do differently',
				starter: 'Going forward, I’m going to '
			},
			{ label: 'Tell them why they matter', starter: 'You matter to me because ' }
		]
	},
	thanks: {
		id: 'thanks',
		name: 'Thank you',
		blurb: 'For the big things and the quiet ones.',
		paper: 'sage',
		script: 'serif',
		closing: 'With gratitude,',
		prompts: [
			{
				label: 'The moment you’re grateful for',
				starter: 'I keep coming back to the moment when '
			},
			{ label: 'What it changed for you', starter: 'Because of you, I ' },
			{
				label: 'What you admire about them',
				starter: 'Something I’ve always admired about you is '
			},
			{
				label: 'Something you’ve never said out loud',
				starter: 'I don’t think I’ve ever told you that '
			}
		]
	},
	love: {
		id: 'love',
		name: 'Love letter',
		blurb: 'The things you feel but rarely say.',
		paper: 'blush',
		script: 'hand',
		closing: 'All my love,',
		prompts: [
			{ label: 'When you first knew', starter: 'I think I knew the moment ' },
			{ label: 'A small thing you adore about them', starter: 'I love the way you ' },
			{ label: 'A memory you replay', starter: 'One memory I keep replaying is ' },
			{ label: 'What you hope for, together', starter: 'What I hope for us is ' }
		]
	},
	farewell: {
		id: 'farewell',
		name: 'Farewell',
		blurb: 'For goodbyes, new chapters and moving on.',
		paper: 'sky',
		script: 'serif',
		closing: 'Until next time,',
		prompts: [
			{ label: 'What you’ll miss most', starter: 'What I’ll miss most is ' },
			{ label: 'A story only the two of you share', starter: 'I’ll never forget the time ' },
			{ label: 'What they taught you', starter: 'You taught me ' },
			{ label: 'Your wish for their next chapter', starter: 'Wherever you go next, I hope ' }
		]
	},
	birthday: {
		id: 'birthday',
		name: 'Birthday',
		blurb: 'More than a “HBD” in the group chat.',
		paper: 'kraft',
		script: 'hand',
		closing: 'Happy birthday,',
		prompts: [
			{ label: 'What this past year looked like for them', starter: 'This year, I watched you ' },
			{
				label: 'Why you’re glad they were born',
				starter: 'The world is better with you in it because '
			},
			{
				label: 'A favourite memory together',
				starter: 'One of my favourite memories with you is '
			},
			{ label: 'Your wish for their year ahead', starter: 'This year, I hope you ' }
		]
	},
	thinking: {
		id: 'thinking',
		name: 'Thinking of you',
		blurb: 'No reason needed. Just because.',
		paper: 'midnight',
		script: 'serif',
		closing: 'Always,',
		prompts: [
			{
				label: 'What made you think of them today',
				starter: 'Something reminded me of you today: '
			},
			{ label: 'How they’ve been on your mind', starter: 'I’ve been thinking about you, and ' },
			{ label: 'Something you want them to know', starter: 'I just wanted you to know that ' },
			{ label: 'An open door', starter: 'Whenever you need it, I’m here to ' }
		]
	}
};

export const OCCASION_LIST = Object.values(OCCASIONS);
export const PAPER_LIST = Object.values(PAPERS);

export function isOccasion(v: unknown): v is OccasionId {
	return typeof v === 'string' && v in OCCASIONS;
}
export function isPaper(v: unknown): v is PaperId {
	return typeof v === 'string' && v in PAPERS;
}
export function isScript(v: unknown): v is ScriptId {
	return v === 'serif' || v === 'hand';
}
