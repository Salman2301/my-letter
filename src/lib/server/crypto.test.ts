import { describe, expect, it } from 'vitest';
import { hashPasscode, newSlug, newToken, safeEqualHex, sha256, verifyPasscode } from './crypto';

describe('crypto helpers', () => {
	it('makes valid, distinct slugs', () => {
		const a = newSlug();
		expect(a).toMatch(/^[A-Za-z0-9]{14}$/);
		expect(new Set(Array.from({ length: 200 }, () => newSlug())).size).toBe(200);
	});
	it('hashes and verifies passcodes', async () => {
		const h = await hashPasscode('blue door');
		expect(h).not.toContain('blue door');
		expect(await verifyPasscode('blue door', h)).toBe(true);
		expect(await verifyPasscode('red door', h)).toBe(false);
		expect(await verifyPasscode('x', 'garbage')).toBe(false);
	});
	it('compares token hashes in constant time', () => {
		const t = newToken();
		expect(safeEqualHex(sha256(t), sha256(t))).toBe(true);
		expect(safeEqualHex(sha256(t), sha256(t + 'x'))).toBe(false);
		expect(safeEqualHex('', '')).toBe(false);
	});
});
