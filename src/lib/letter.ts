import {
	OCCASIONS,
	isOccasion,
	isPaper,
	isScript,
	type OccasionId,
	type PaperId,
	type ScriptId
} from './occasions';

export const LIMITS = {
	recipient: 60,
	sender: 60,
	closing: 40,
	body: 8000,
	passcodeMin: 4,
	passcodeMax: 64
} as const;

export const EXPIRY_OPTIONS = [
	{ value: 'never', label: 'Never', days: null },
	{ value: '1', label: '24 hours', days: 1 },
	{ value: '7', label: '7 days', days: 7 },
	{ value: '30', label: '30 days', days: 30 }
] as const;
export type ExpiryValue = (typeof EXPIRY_OPTIONS)[number]['value'];

/** What the reader sees. Never contains secrets. */
export interface PublicLetter {
	slug: string;
	recipient: string;
	sender: string | null;
	closing: string | null;
	occasion: OccasionId;
	paper: PaperId;
	script: ScriptId;
	createdAt: string;
}

export interface LetterInput {
	recipient: string;
	sender: string | null;
	closing: string | null;
	occasion: OccasionId;
	paper: PaperId;
	script: ScriptId;
	body: string;
	/** undefined = keep existing (edit), null = none, string = set */
	passcode: string | null | undefined;
	/** undefined = keep existing (edit) */
	expiry: ExpiryValue | undefined;
}

/** Raw form state used by the write/edit form. */
export interface FormValues {
	occasion: OccasionId;
	recipient: string;
	sender: string;
	closing: string;
	body: string;
	paper: PaperId;
	script: ScriptId;
	expiry: string;
}

export function defaultFormValues(occasion: OccasionId): FormValues {
	const o = OCCASIONS[occasion];
	return {
		occasion,
		recipient: '',
		sender: '',
		closing: o.closing,
		body: '',
		paper: o.paper,
		script: o.script,
		expiry: 'never'
	};
}

export type FieldErrors = Partial<Record<keyof LetterInput | 'form', string>>;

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

export function expiryToDate(expiry: ExpiryValue, now = new Date()): Date | null {
	const opt = EXPIRY_OPTIONS.find((o) => o.value === expiry);
	if (!opt || opt.days === null) return null;
	return new Date(now.getTime() + opt.days * 24 * 60 * 60 * 1000);
}

/**
 * Parses and validates the write/edit form.
 * In edit mode an empty passcode field keeps the current passcode unless `removePasscode` is checked.
 */
export function parseLetterForm(
	form: FormData,
	mode: 'create' | 'edit' = 'create'
):
	| { ok: true; value: LetterInput }
	| { ok: false; errors: FieldErrors; values: Record<string, string> } {
	const get = (k: string) => {
		const v = form.get(k);
		return typeof v === 'string' ? v : '';
	};
	const errors: FieldErrors = {};

	const occasionRaw = get('occasion');
	const occasion: OccasionId = isOccasion(occasionRaw) ? occasionRaw : 'thinking';
	const paperRaw = get('paper');
	const paper: PaperId = isPaper(paperRaw) ? paperRaw : OCCASIONS[occasion].paper;
	const scriptRaw = get('script');
	const script: ScriptId = isScript(scriptRaw) ? scriptRaw : OCCASIONS[occasion].script;

	const recipient = cleanLine(get('recipient'));
	const sender = cleanLine(get('sender'));
	const closing = cleanLine(get('closing'));
	const body = cleanBody(get('body'));

	if (!recipient) errors.recipient = 'Who is this letter for?';
	else if (recipient.length > LIMITS.recipient)
		errors.recipient = `Keep it under ${LIMITS.recipient} characters.`;
	if (sender.length > LIMITS.sender) errors.sender = `Keep it under ${LIMITS.sender} characters.`;
	if (closing.length > LIMITS.closing)
		errors.closing = `Keep it under ${LIMITS.closing} characters.`;
	if (!body) errors.body = 'Your letter is empty. Even a few lines are enough.';
	else if (body.length > LIMITS.body)
		errors.body = `That’s a long one! Please keep it under ${LIMITS.body} characters.`;

	let passcode: string | null | undefined;
	const passRaw = get('passcode');
	if (mode === 'edit' && get('removePasscode') === 'on') passcode = null;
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

	if (Object.keys(errors).length) {
		const values: Record<string, string> = {};
		for (const k of [
			'recipient',
			'sender',
			'closing',
			'occasion',
			'paper',
			'script',
			'body',
			'expiry'
		])
			values[k] = get(k);
		return { ok: false, errors, values };
	}

	return {
		ok: true,
		value: {
			recipient,
			sender: sender || null,
			closing: closing || null,
			occasion,
			paper,
			script,
			body,
			passcode,
			expiry
		}
	};
}

export const REPORT_REASONS = {
	harassment: 'Harassment or bullying',
	threat: 'Threats or violence',
	spam: 'Spam or scam',
	sexual: 'Sexual content',
	other: 'Something else'
} as const;
