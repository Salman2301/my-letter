// Photos people attach to a letter. The crop is baked into the uploaded JPEG; the frame, filter,
// caption and tilt are stored as metadata and applied when the letter is shown (so they stay editable).

export const PHOTO_LIMITS = {
	max: 3,
	/** longest edge of the exported JPEG */
	maxEdge: 1600,
	/** upload limit per photo after client-side export */
	maxBytes: 3 * 1024 * 1024,
	caption: 60
} as const;

export const FILTERS = [
	{ id: 'none', label: 'Original', css: 'none' },
	{ id: 'warm', label: 'Warm', css: 'sepia(0.25) saturate(1.25) brightness(1.04) hue-rotate(-8deg)' },
	{ id: 'golden', label: 'Golden hour', css: 'sepia(0.35) saturate(1.4) contrast(1.05) brightness(1.06)' },
	{ id: 'vintage', label: 'Vintage', css: 'sepia(0.45) contrast(0.9) brightness(1.08) saturate(0.85)' },
	{ id: 'fade', label: 'Faded film', css: 'contrast(0.82) brightness(1.12) saturate(0.8)' },
	{ id: 'vivid', label: 'Vivid', css: 'saturate(1.55) contrast(1.1)' },
	{ id: 'cool', label: 'Cool', css: 'saturate(1.1) hue-rotate(12deg) brightness(1.03)' },
	{ id: 'rose', label: 'Rosy', css: 'sepia(0.2) saturate(1.3) hue-rotate(-20deg) brightness(1.05)' },
	{ id: 'mono', label: 'Black & white', css: 'grayscale(1) contrast(1.08)' },
	{ id: 'noir', label: 'Noir', css: 'grayscale(1) contrast(1.45) brightness(0.92)' }
] as const;
export type FilterId = (typeof FILTERS)[number]['id'];

export const FRAMES = [
	{ id: 'polaroid', label: 'Polaroid' },
	{ id: 'snapshot', label: 'Snapshot' },
	{ id: 'taped', label: 'Taped' },
	{ id: 'stamp', label: 'Stamp' },
	{ id: 'film', label: 'Film strip' },
	{ id: 'plain', label: 'Plain' }
] as const;
export type FrameId = (typeof FRAMES)[number]['id'];

export interface PhotoMeta {
	frame: FrameId;
	filter: FilterId;
	caption: string;
	/** tilt in degrees, -8..8 */
	rotate: number;
}

/** What a stored photo looks like (letters.photos JSON array). */
export interface StoredPhoto extends PhotoMeta {
	key: string;
	type: string;
	w: number;
	h: number;
}

/** What the reader/editor gets: no storage key, a URL instead. */
export interface PhotoView extends PhotoMeta {
	url: string;
	w: number;
	h: number;
}

export const DEFAULT_META: PhotoMeta = { frame: 'polaroid', filter: 'none', caption: '', rotate: 0 };

export const isFilter = (v: unknown): v is FilterId => FILTERS.some((f) => f.id === v);
export const isFrame = (v: unknown): v is FrameId => FRAMES.some((f) => f.id === v);
export const filterCss = (id: string) => FILTERS.find((f) => f.id === id)?.css ?? 'none';

/** Cleans user metadata (used on both sides). */
export function cleanMeta(raw: unknown): PhotoMeta {
	const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
	const rotate = typeof r.rotate === 'number' && Number.isFinite(r.rotate) ? Math.max(-8, Math.min(8, r.rotate)) : 0;
	const caption = typeof r.caption === 'string' ? r.caption.replace(/\s+/g, ' ').trim().slice(0, PHOTO_LIMITS.caption) : '';
	return {
		frame: isFrame(r.frame) ? r.frame : 'polaroid',
		filter: isFilter(r.filter) ? r.filter : 'none',
		caption,
		rotate: Math.round(rotate * 10) / 10
	};
}

/**
 * Form protocol (editor → server):
 * - `photos`: JSON array, one entry per photo in display order:
 *     { src: 'new', file: 0..2, w, h, ...PhotoMeta }   a new upload in field `photo_<file>`
 *     { src: 'keep', index: n, ...PhotoMeta }         an existing photo (edit mode), metadata may change
 * - `photo_0`, `photo_1`, `photo_2`: the JPEG files for new uploads.
 * Existing photos not listed are deleted.
 */
export type PhotoFormEntry =
	| ({ src: 'new'; file: number; w: number; h: number } & PhotoMeta)
	| ({ src: 'keep'; index: number } & PhotoMeta);
