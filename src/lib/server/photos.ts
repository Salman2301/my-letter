// Photo attachments: parsing the editor's form fields, validation, privacy (EXIF stripping) and R2 storage.
// Serving goes through /l/[slug]/photo/[n], behind the same token + state checks as voice notes.

import { PHOTO_LIMITS, cleanMeta, type PhotoView, type StoredPhoto } from '$lib/photos';

const MAGIC: [string, (b: Uint8Array) => boolean][] = [
	['image/jpeg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
	['image/png', (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47],
	['image/webp', (b) => String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP']
];

/** Sniffs the real type from the bytes (never trust the browser's label). */
export function sniffImage(bytes: Uint8Array): string | null {
	return MAGIC.find(([, test]) => bytes.length > 12 && test(bytes))?.[0] ?? null;
}

/**
 * Drops APP1..APP15 (EXIF, XMP, GPS…) and COM segments from a JPEG, keeping APP0 (JFIF) and image data.
 * The editor re-encodes through a canvas, which already drops metadata; this is the server-side guarantee.
 */
export function stripJpegMetadata(b: Uint8Array): Uint8Array {
	if (b[0] !== 0xff || b[1] !== 0xd8) return b;
	const out: Uint8Array[] = [b.subarray(0, 2)];
	let i = 2;
	while (i + 4 <= b.length) {
		if (b[i] !== 0xff) return b; // malformed: leave untouched, it's still sniffed as JPEG
		const marker = b[i + 1];
		if (marker === 0xda) {
			out.push(b.subarray(i)); // start of scan: the rest is image data
			break;
		}
		if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
			out.push(b.subarray(i, i + 2));
			i += 2;
			continue;
		}
		const len = (b[i + 2] << 8) | b[i + 3];
		if (len < 2 || i + 2 + len > b.length) return b;
		const drop = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
		if (!drop) out.push(b.subarray(i, i + 2 + len));
		i += 2 + len;
	}
	const total = out.reduce((n, p) => n + p.length, 0);
	const merged = new Uint8Array(total);
	let o = 0;
	for (const p of out) {
		merged.set(p, o);
		o += p.length;
	}
	return merged;
}

export interface NewPhoto {
	bytes: Uint8Array;
	type: string;
	w: number;
	h: number;
}

/** A parsed photo list: kept entries refer to existing photos by index, new ones carry bytes. */
export type PhotoPlanEntry = (StoredPhoto & { src: 'keep' }) | (Omit<StoredPhoto, 'key' | 'type'> & { src: 'new'; upload: NewPhoto });

const dim = (v: unknown) => {
	const n = Math.round(Number(v));
	return Number.isFinite(n) && n > 0 ? Math.min(n, 10000) : 0;
};

/**
 * Reads `photos` (JSON) and `photo_0..2` (files).
 * Returns undefined when the form has no `photos` field (nothing to change), or an error message.
 */
export async function parsePhotoForm(
	form: FormData,
	existing: StoredPhoto[]
): Promise<{ plan: PhotoPlanEntry[] } | { error: string } | undefined> {
	const raw = form.get('photos');
	if (typeof raw !== 'string') return undefined;
	let list: unknown;
	try {
		list = JSON.parse(raw || '[]');
	} catch {
		return { error: 'Something went wrong with your photos. Please try again.' };
	}
	if (!Array.isArray(list)) return { error: 'Something went wrong with your photos. Please try again.' };
	if (list.length > PHOTO_LIMITS.max) return { error: `You can add up to ${PHOTO_LIMITS.max} photos.` };

	const plan: PhotoPlanEntry[] = [];
	const usedFiles = new Set<number>();
	const usedKeeps = new Set<number>();
	for (const entry of list) {
		if (!entry || typeof entry !== 'object') continue;
		const e = entry as Record<string, unknown>;
		const meta = cleanMeta(e);
		if (e.src === 'keep') {
			const index = Number(e.index);
			const old = Number.isInteger(index) ? existing[index] : undefined;
			if (!old || usedKeeps.has(index)) continue;
			usedKeeps.add(index);
			plan.push({ ...old, ...meta, src: 'keep' });
		} else if (e.src === 'new') {
			const n = Number(e.file);
			if (!Number.isInteger(n) || n < 0 || n >= PHOTO_LIMITS.max || usedFiles.has(n)) continue;
			const file = form.get(`photo_${n}`);
			if (!(file instanceof File) || file.size === 0) continue;
			if (file.size > PHOTO_LIMITS.maxBytes) return { error: 'One photo is too large. Please try a smaller one.' };
			let bytes: Uint8Array = new Uint8Array(await file.arrayBuffer());
			const type = sniffImage(bytes);
			if (!type) return { error: 'That photo format isn’t supported. Please use a JPEG, PNG or WebP image.' };
			if (type === 'image/jpeg') bytes = stripJpegMetadata(bytes);
			usedFiles.add(n);
			const w = dim(e.w) || 1200;
			const h = dim(e.h) || 1200;
			plan.push({ ...meta, w, h, src: 'new', upload: { bytes, type, w, h } });
		}
	}
	return { plan };
}

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
function randomId(length = 32): string {
	let out = '';
	while (out.length < length) {
		for (const b of crypto.getRandomValues(new Uint8Array(length * 2))) {
			if (b < 248) out += BASE62[b % 62];
			if (out.length === length) break;
		}
	}
	return out;
}

/** Uploads the new photos and returns what to store, plus the keys of existing photos that were dropped. */
export async function commitPhotos(
	bucket: R2Bucket,
	plan: PhotoPlanEntry[],
	existing: StoredPhoto[]
): Promise<{ stored: StoredPhoto[]; removed: string[] }> {
	const stored: StoredPhoto[] = [];
	for (const p of plan) {
		if (p.src === 'keep') {
			const { src: _src, ...rest } = p;
			stored.push(rest);
		} else {
			const key = `photo/${randomId()}`;
			await bucket.put(key, p.upload.bytes, { httpMetadata: { contentType: p.upload.type } });
			stored.push({ key, type: p.upload.type, w: p.w, h: p.h, frame: p.frame, filter: p.filter, caption: p.caption, rotate: p.rotate });
		}
	}
	const kept = new Set(stored.map((s) => s.key));
	return { stored, removed: existing.map((e) => e.key).filter((k) => !kept.has(k)) };
}

export async function deletePhotos(bucket: R2Bucket, keys: string[]): Promise<void> {
	const safe = keys.filter((k) => k.startsWith('photo/'));
	if (safe.length) await bucket.delete(safe).catch(() => {});
}

/** Parses the letters.photos column. */
export function storedPhotos(json: string | null): StoredPhoto[] {
	if (!json) return [];
	try {
		const v = JSON.parse(json);
		if (!Array.isArray(v)) return [];
		return v
			.filter((p) => p && typeof p.key === 'string' && p.key.startsWith('photo/'))
			.slice(0, PHOTO_LIMITS.max)
			.map((p) => ({ key: p.key, type: String(p.type || 'image/jpeg'), w: dim(p.w) || 1200, h: dim(p.h) || 1200, ...cleanMeta(p) }));
	} catch {
		return [];
	}
}

/** Public view: URLs with the access token, no storage keys. */
export function photoViews(slug: string, photos: StoredPhoto[], token: string): PhotoView[] {
	return photos.map((p, n) => ({
		url: `/l/${slug}/photo/${n}?t=${token}&v=${p.key.slice(6, 14)}`,
		w: p.w,
		h: p.h,
		frame: p.frame,
		filter: p.filter,
		caption: p.caption,
		rotate: p.rotate
	}));
}
