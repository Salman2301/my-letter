import { getOccasion, isOccasion } from './occasions';
import { defaultDesignFor, isDesignId, type Sticker } from './designs/render';
import { isTrackId } from './music';

export const LIMITS = {
	recipient: 60,
	sender: 60,
	greeting: 60,
	closing: 40,
	body: 8000,
	passcodeMin: 4,
	passcodeMax: 64,
	stickers: 8,
	commentName: 40,
	comment: 600
} as const;

export const EXPIRY_OPTIONS = [
	{ value: 'never', label: 'Never', days: null },
	{ value: '1', label: '1 day', days: 1 },
	{ value: '7', label: '1 week', days: 7 },
	{ value: '30', label: '1 month', days: 30 }
] as const;
export type ExpiryValue = (typeof EXPIRY_OPTIONS)[number]['value'];

/** Stickers people can put on their letter (designs may also bring their own drawn ones). */
export const STICKER_TRAY = [
	'😘', '💋', '🥰', '😍', '😊', '🤗', '😂', '🥹', '😇', '😎', '🥳', '🙏',
	'❤️', '💕', '💖', '💌', '💐', '🌹', '🌸', '🌷', '🌻', '🌈', '✨', '⭐',
	'🎉', '🎂', '🎁', '🎈', '🥂', '🍰', '☕', '🍀', '🦋', '🐶', '🐱', '🧸',
	'🏡', '🔑', '💼', '🎓', '💍', '👶', '✈️', '🌙', '☀️', '🪔', '🎄', '🌍'
] as const;

/** What the reader sees. Never contains secrets. */
export interface PublicLetter {
	slug: string;
	recipient: string;
	sender: string | null;
	greeting: string;
	closing: string | null;
	occasion: string;
	design: string;
	stickers: Sticker[] | null;
	music: string | null;
	voiceSeconds: number | null;
	photoCount: number;
	isPublic: boolean;
	allowComments: boolean;
	readOnce: boolean;
	createdAt: number;
}

export interface LetterInput {
	recipient: string;
	sender: string | null;
	greeting: string;
	closing: string | null;
	occasion: string;
	design: string;
	body: string;
	/** null = the design's own stickers */
	stickers: Sticker[] | null;
	music: string | null;
	/** undefined = keep existing (edit), null = none, string = set */
	passcode: string | null | undefined;
	/** undefined = keep existing (edit) */
	expiry: ExpiryValue | undefined;
	/** epoch ms; null = open immediately; undefined = keep (edit) */
	revealAt: number | null | undefined;
	readOnce: boolean;
	isPublic: boolean;
	allowComments: boolean;
}

/** Raw form state used by the write/edit form. */
export interface FormValues {
	occasion: string;
	design: string;
	recipient: string;
	sender: string;
	greeting: string;
	closing: string;
	body: string;
	stickers: string;
	music: string;
	expiry: string;
	revealAt: string;
	readOnce: boolean;
	isPublic: boolean;
	allowComments: boolean;
}

export function defaultFormValues(occasionId: string, designId?: string | null): FormValues {
	const o = getOccasion(occasionId);
	return {
		occasion: o.id,
		design: designId && isDesignId(designId) ? designId : defaultDesignFor(o.id),
		recipient: '',
		sender: '',
		greeting: o.greeting,
		closing: o.closing,
		body: '',
		stickers: 'design',
		music: '',
		expiry: 'never',
		revealAt: '',
		readOnce: false,
		isPublic: false,
		allowComments: true
	};
}

export type FieldErrors = Partial<Record<keyof LetterInput | 'form' | 'voice' | 'photos', string>>;

/** Collapse runs of whitespace on a single line and trim. */
function cleanLine(v: unknown): string {
	return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
}

/** Normalise newlines, strip control characters, trim, and cap blank lines at one. */
export function cleanBody(v: unknown): string {
	if (typeof v !== 'string') return '';
	return (
		v
			.replace(/\r\n?/g, '\n')
			// eslint-disable-next-line no-control-regex
			.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
			.replace(/[ \t]+$/gm, '')
			.replace(/\n{3,}/g, '\n\n')
			.trim()
	);
}

/** Splits a body into paragraphs of lines, for rendering as text (never HTML). */
export function toParagraphs(body: string): string[][] {
	return cleanBody(body)
		.split(/\n{2,}/)
		.map((p) => p.split('\n'));
}

/** The greeting template uses {name}; fill it for display. */
export function fillGreeting(greeting: string, recipient: string): string {
	return greeting.replace(/\{name\}/g, recipient.trim() || '…');
}

/** Expiry counts from when the letter can first be opened (now, or the reveal time). */
export function expiryToTime(expiry: ExpiryValue, from: number): number | null {
	const opt = EXPIRY_OPTIONS.find((o) => o.value === expiry);
	if (!opt || opt.days === null) return null;
	return from + opt.days * 24 * 60 * 60 * 1000;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Parses user stickers from JSON. Only emoji text is accepted from users (never SVG). */
export function parseStickers(raw: string): Sticker[] | null | 'invalid' {
	if (!raw || raw === 'design') return null;
	let arr: unknown;
	try {
		arr = JSON.parse(raw);
	} catch {
		return 'invalid';
	}
	if (!Array.isArray(arr) || arr.length > LIMITS.stickers) return 'invalid';
	const out: Sticker[] = [];
	for (const k of arr) {
		if (!k || typeof k !== 'object') return 'invalid';
		const { emoji, ref, x, y, size, rotate } = k as Record<string, unknown>;
		const isRef = Number.isInteger(ref) && (ref as number) >= 0 && (ref as number) < 6;
		if (!isRef && (typeof emoji !== 'string' || !emoji || [...emoji].length > 4 || /[<>&"']/.test(emoji)))
			return 'invalid';
		if (![x, y, size].every((n) => typeof n === 'number' && Number.isFinite(n))) return 'invalid';
		out.push({
			...(isRef ? { ref: ref as number } : { emoji: emoji as string }),
			x: clamp(x as number, 0, 100),
			y: clamp(y as number, 0, 100),
			size: clamp(size as number, 18, 80),
			rotate: typeof rotate === 'number' && Number.isFinite(rotate) ? clamp(rotate, -40, 40) : 0,
			style: 'diecut'
		});
	}
	return out;
}

/**
 * Parses and validates the write/edit form.
 * In edit mode an empty passcode field keeps the current passcode unless `removePasscode` is checked.
 */
export function parseLetterForm(
	form: FormData,
	mode: 'create' | 'edit' = 'create',
	now = Date.now()
):
	| { ok: true; value: LetterInput }
	| { ok: false; errors: FieldErrors; values: Record<string, string> } {
	const get = (k: string) => {
		const v = form.get(k);
		return typeof v === 'string' ? v : '';
	};
	const on = (k: string) => get(k) === 'on' || get(k) === 'true';
	const errors: FieldErrors = {};

	const occasionRaw = get('occasion');
	const occasion = isOccasion(occasionRaw) ? occasionRaw : 'thinking';
	const designRaw = get('design');
	const design = isDesignId(designRaw) ? designRaw : defaultDesignFor(occasion);

	const recipient = cleanLine(get('recipient'));
	const sender = cleanLine(get('sender'));
	const greeting = cleanLine(get('greeting')) || getOccasion(occasion).greeting;
	const closing = cleanLine(get('closing'));
	const body = cleanBody(get('body'));

	if (!recipient) errors.recipient = 'Who is this letter for?';
	else if (recipient.length > LIMITS.recipient)
		errors.recipient = `Keep it under ${LIMITS.recipient} characters.`;
	if (sender.length > LIMITS.sender) errors.sender = `Keep it under ${LIMITS.sender} characters.`;
	if (greeting.length > LIMITS.greeting)
		errors.greeting = `Keep it under ${LIMITS.greeting} characters.`;
	if (closing.length > LIMITS.closing)
		errors.closing = `Keep it under ${LIMITS.closing} characters.`;
	if (!body) errors.body = 'Your letter is empty. Even a few lines are enough.';
	else if (body.length > LIMITS.body)
		errors.body = `That’s a long one! Please keep it under ${LIMITS.body} characters.`;

	const stickers = parseStickers(get('stickers'));
	if (stickers === 'invalid') errors.stickers = 'Those stickers didn’t come through. Try again.';

	const musicRaw = get('music');
	const music = musicRaw && isTrackId(musicRaw) ? musicRaw : null;

	const isPublic = on('isPublic');
	const readOnce = !isPublic && on('readOnce');
	const allowComments = isPublic ? on('allowComments') : false;

	let passcode: string | null | undefined;
	const passRaw = get('passcode');
	if (isPublic) passcode = null;
	else if (mode === 'edit' && on('removePasscode')) passcode = null;
	else if (passRaw) {
		if (passRaw.length < LIMITS.passcodeMin || passRaw.length > LIMITS.passcodeMax)
			errors.passcode = `Use ${LIMITS.passcodeMin}–${LIMITS.passcodeMax} characters.`;
		passcode = passRaw;
	} else passcode = mode === 'edit' ? undefined : null;

	let expiry: ExpiryValue | undefined;
	const expiryRaw = get('expiry');
	if (EXPIRY_OPTIONS.some((o) => o.value === expiryRaw)) expiry = expiryRaw as ExpiryValue;
	else if (expiryRaw === 'keep' && mode === 'edit') expiry = undefined;
	else expiry = 'never';

	let revealAt: number | null | undefined;
	const revealRaw = get('revealAt');
	if (revealRaw === 'keep' && mode === 'edit') revealAt = undefined;
	else if (!revealRaw) revealAt = null;
	else {
		const t = Date.parse(revealRaw);
		if (!Number.isFinite(t)) errors.revealAt = 'Pick a date and time.';
		else if (t < now + 60_000 && mode === 'create')
			errors.revealAt = 'Pick a time in the future, or turn off scheduling.';
		else if (t > now + 2 * 366 * 24 * 3600_000) errors.revealAt = 'Pick a date within 2 years.';
		else revealAt = t;
	}

	if (Object.keys(errors).length) {
		const values: Record<string, string> = {};
		for (const k of [
			'recipient', 'sender', 'greeting', 'closing', 'occasion', 'design', 'body', 'stickers',
			'music', 'expiry', 'revealAt', 'readOnce', 'isPublic', 'allowComments'
		])
			values[k] = get(k);
		return { ok: false, errors, values };
	}

	return {
		ok: true,
		value: {
			recipient,
			sender: sender || null,
			greeting,
			closing: closing || null,
			occasion,
			design,
			body,
			stickers: stickers as Sticker[] | null,
			music,
			passcode,
			expiry,
			revealAt,
			readOnce,
			isPublic,
			allowComments
		}
	};
}

export function parseComment(form: FormData):
	| { ok: true; name: string | null; body: string }
	| { ok: false; error: string } {
	const name = cleanLine(form.get('name'));
	const body = cleanBody(form.get('comment'));
	if (!body) return { ok: false, error: 'Write a few words first.' };
	if (body.length > LIMITS.comment) return { ok: false, error: `Keep it under ${LIMITS.comment} characters.` };
	if (name.length > LIMITS.commentName) return { ok: false, error: 'That name is a bit long.' };
	return { ok: true, name: name || null, body };
}

export const REPORT_REASONS = {
	harassment: 'Harassment or bullying',
	threat: 'Threats or violence',
	spam: 'Spam or scam',
	sexual: 'Sexual content',
	other: 'Something else'
} as const;
