import { describe, expect, it } from 'vitest';
import { parsePhotoForm, photoViews, sniffImage, storedPhotos, stripJpegMetadata } from './photos';
import type { StoredPhoto } from '$lib/photos';

const seg = (marker: number, payload: number[]) => [0xff, marker, (payload.length + 2) >> 8, (payload.length + 2) & 255, ...payload];
// SOI, APP0 (JFIF), APP1 (EXIF with "GPS"), COM, DQT, SOS + data, EOI
const jpeg = new Uint8Array([
	0xff, 0xd8,
	...seg(0xe0, [0x4a, 0x46, 0x49, 0x46, 0]),
	...seg(0xe1, [0x45, 0x78, 0x69, 0x66, 0, 0, 0x47, 0x50, 0x53]),
	...seg(0xfe, [0x68, 0x69]),
	...seg(0xdb, [1, 2, 3]),
	0xff, 0xda, 0, 4, 9, 9, 0x11, 0x22, 0xff, 0xd9
]);

describe('photos (server)', () => {
	it('sniffs real image types', () => {
		expect(sniffImage(jpeg)).toBe('image/jpeg');
		expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0, 0]))).toBe('image/png');
		expect(sniffImage(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toBeNull();
	});

	it('strips EXIF and comments but keeps JFIF, tables and image data', () => {
		const out = stripJpegMetadata(jpeg);
		const hex = (a: Uint8Array) => Array.from(a).map((x) => x.toString(16).padStart(2, '0')).join('');
		expect(hex(out)).not.toContain('ffe1');
		expect(hex(out)).not.toContain('fffe');
		expect(hex(out)).toContain('ffe0');
		expect(hex(out)).toContain('ffdb');
		expect(hex(out).endsWith('ffda0004090911 22ffd9'.replace(' ', ''))).toBe(true);
		expect(out.length).toBe(jpeg.length - 13 - 6);
	});

	it('parses new and kept photos and drops bad entries', async () => {
		const existing: StoredPhoto[] = [
			{ key: 'photo/aaaaaaaaaaaa', type: 'image/jpeg', w: 800, h: 600, frame: 'polaroid', filter: 'none', caption: '', rotate: 0 },
			{ key: 'photo/bbbbbbbbbbbb', type: 'image/jpeg', w: 800, h: 600, frame: 'taped', filter: 'mono', caption: 'x', rotate: 2 }
		];
		const form = new FormData();
		form.set('photos', JSON.stringify([
			{ src: 'keep', index: 1, frame: 'film', filter: 'warm', caption: '  us  ', rotate: 99 },
			{ src: 'new', file: 0, w: 1200, h: 900, frame: 'nope', filter: 'vivid', caption: 'beach' },
			{ src: 'keep', index: 1 }
		]));
		form.set('photo_0', new File([jpeg], 'a.jpg', { type: 'image/jpeg' }));
		const r = await parsePhotoForm(form, existing);
		if (!r || 'error' in r) throw new Error('expected a plan: ' + JSON.stringify(r));
		expect(r.plan).toHaveLength(2);
		expect(r.plan[0]).toMatchObject({ src: 'keep', key: 'photo/bbbbbbbbbbbb', frame: 'film', filter: 'warm', caption: 'us', rotate: 8 });
		expect(r.plan[1]).toMatchObject({ src: 'new', w: 1200, h: 900, frame: 'polaroid', filter: 'vivid', caption: 'beach' });
	});

	it('rejects non-images and too many photos; no field means no change', async () => {
		const form = new FormData();
		form.set('photos', JSON.stringify([{ src: 'new', file: 0 }]));
		form.set('photo_0', new File(['<svg onload=alert(1)>'], 'x.jpg', { type: 'image/jpeg' }));
		expect(await parsePhotoForm(form, [])).toHaveProperty('error');
		const many = new FormData();
		many.set('photos', JSON.stringify([{}, {}, {}, {}]));
		expect(await parsePhotoForm(many, [])).toHaveProperty('error');
		expect(await parsePhotoForm(new FormData(), [])).toBeUndefined();
	});

	it('only exposes photo/ keys and never leaks keys in views', () => {
		const list = storedPhotos(JSON.stringify([{ key: 'voice/evil' }, { key: 'photo/abcdefghijkl', w: 10, h: 20, frame: 'stamp' }]));
		expect(list).toHaveLength(1);
		const [view] = photoViews('slug123', list, 'tok');
		expect(view.url).toBe('/l/slug123/photo/0?t=tok&v=abcdefgh');
		expect(JSON.stringify(view)).not.toContain('photo/abcdefghijkl');
	});
});
