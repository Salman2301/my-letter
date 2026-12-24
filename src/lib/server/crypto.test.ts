import { describe, expect, it } from 'vitest';
import { hashPasscode, newSlug, newToken, safeEqual, sha256, verifyPasscode } from './crypto';

describe('crypto helpers', () => {
	it('makes valid, distinct slugs', () => {
		expect(newSlug()).toMatch(/^[A-Za-z0-9]{14}$/);
		expect(new Set(Array.from({ length: 200 }, () => newSlug())).size).toBe(200);
	});
	it('hashes and verifies passcodes', async () => {
		const h = await hashPasscode('blue door');
		expect(h).not.toContain('blue door');
		expect(h.startsWith('pbkdf2-sha256$100000$')).toBe(true);
		expect(await verifyPasscode('blue door', h)).toBe(true);
		expect(await verifyPasscode('red door', h)).toBe(false);
		expect(await verifyPasscode('x', 'garbage')).toBe(false);
	});
	it('hashes tokens and compares in constant time', async () => {
		const t = newToken();
		expect(t).toMatch(/^[A-Za-z0-9_-]{32}$/);
		expect(await sha256('abc')).toBe(
			'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
		);
		expect(safeEqual(await sha256(t), await sha256(t))).toBe(true);
		expect(safeEqual(await sha256(t), await sha256(t + 'x'))).toBe(false);
		expect(safeEqual('', '')).toBe(false);
	});
});
