import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

/** 14 chars from a 57-symbol alphabet ≈ 81 bits: unguessable, still short enough to share. */
export function newSlug(length = 14): string {
	let s = '';
	for (let i = 0; i < length; i++) s += ALPHABET[randomInt(ALPHABET.length)];
	return s;
}

export function newToken(): string {
	return randomBytes(24).toString('base64url');
}

export function sha256(value: string): string {
	return createHash('sha256').update(value).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
	const ab = Buffer.from(a, 'hex');
	const bb = Buffer.from(b, 'hex');
	return ab.length === bb.length && ab.length > 0 && timingSafeEqual(ab, bb);
}

/** scrypt$<salt>$<hash>, all base64url. */
export async function hashPasscode(passcode: string): Promise<string> {
	const salt = randomBytes(16);
	const hash = await scryptAsync(passcode.normalize('NFKC'), salt, 32);
	return `scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

export async function verifyPasscode(passcode: string, stored: string): Promise<boolean> {
	const [scheme, saltB64, hashB64] = stored.split('$');
	if (scheme !== 'scrypt' || !saltB64 || !hashB64) return false;
	const expected = Buffer.from(hashB64, 'base64url');
	const actual = await scryptAsync(
		passcode.normalize('NFKC'),
		Buffer.from(saltB64, 'base64url'),
		expected.length
	);
	return timingSafeEqual(expected, actual);
}
