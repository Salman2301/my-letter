// Voice notes: validation and R2 storage. Server-only.
// Serving goes through serveR2 from $lib/server/media, behind the letter's access checks.

export const VOICE_MAX_BYTES = 4 * 1024 * 1024;
export const VOICE_MAX_SECONDS = 180;

const ALLOWED_TYPES = new Set(['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg']);
const EXT_TYPES: Record<string, string> = {
	webm: 'audio/webm',
	m4a: 'audio/mp4',
	mp4: 'audio/mp4',
	ogg: 'audio/ogg'
};

/** Normalises the uploaded type ("audio/webm;codecs=opus" → "audio/webm"); null if not allowed. */
function voiceType(file: File): string | null {
	const base = file.type.split(';')[0].trim().toLowerCase();
	if (base) return ALLOWED_TYPES.has(base) ? base : null;
	const ext = /\.([a-z0-9]+)$/i.exec(file.name)?.[1]?.toLowerCase();
	return (ext && EXT_TYPES[ext]) || null;
}

/**
 * Reads the `voice` file and `voice_seconds` fields.
 * Returns null when no file was sent, 'invalid' when the file is the wrong type or too large.
 */
export function parseVoiceUpload(form: FormData): { file: File; seconds: number } | null | 'invalid' {
	const file = form.get('voice');
	if (!(file instanceof File) || file.size === 0) return null;
	if (file.size > VOICE_MAX_BYTES) return 'invalid';
	const type = voiceType(file);
	if (!type) return 'invalid';
	const raw = Math.round(Number(form.get('voice_seconds')));
	const seconds = Number.isFinite(raw) ? Math.min(VOICE_MAX_SECONDS, Math.max(1, raw)) : 1;
	const typed = file.type.split(';')[0].trim().toLowerCase() === type ? file : new File([file], file.name, { type });
	return { file: typed, seconds };
}

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

function randomId(length = 32): string {
	let out = '';
	while (out.length < length) {
		const bytes = crypto.getRandomValues(new Uint8Array(length * 2));
		for (const b of bytes) {
			// 248 = 62 * 4: reject the tail to keep the distribution uniform.
			if (b < 248) out += BASE62[b % 62];
			if (out.length === length) break;
		}
	}
	return out;
}

/** Stores the voice note under voice/<id>. */
export async function saveVoice(bucket: R2Bucket, file: File): Promise<{ key: string; type: string }> {
	const type = voiceType(file) ?? 'audio/webm';
	const key = `voice/${randomId()}`;
	await bucket.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: type } });
	return { key, type };
}

export async function deleteVoice(bucket: R2Bucket, key: string): Promise<void> {
	if (!key.startsWith('voice/')) return;
	await bucket.delete(key);
}
