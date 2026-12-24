// Web Crypto only, so this runs on Cloudflare Workers, Node and browsers alike.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const enc = new TextEncoder();
// Cloudflare Workers cap PBKDF2 at 100k iterations.
const PBKDF2_ITERATIONS = 100_000;

function b64url(bytes: Uint8Array): string {
	let s = '';
	for (const b of bytes) s += String.fromCharCode(b);
	return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64url(s: string): Uint8Array {
	const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
	return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
function hex(bytes: ArrayBuffer): string {
	return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Unbiased random index via rejection sampling. */
function randomIndex(n: number): number {
	const limit = 256 - (256 % n);
	const buf = new Uint8Array(1);
	for (;;) {
		crypto.getRandomValues(buf);
		if (buf[0] < limit) return buf[0] % n;
	}
}

/** 14 chars from a 57-symbol alphabet ≈ 81 bits: unguessable, still short enough to share. */
export function newSlug(length = 14): string {
	let s = '';
	for (let i = 0; i < length; i++) s += ALPHABET[randomIndex(ALPHABET.length)];
	return s;
}

export function newToken(): string {
	return b64url(crypto.getRandomValues(new Uint8Array(24)));
}

export async function sha256(value: string): Promise<string> {
	return hex(await crypto.subtle.digest('SHA-256', enc.encode(value)));
}

/** Constant-time comparison of two equal-length strings. */
export function safeEqual(a: string, b: string): boolean {
	if (a.length !== b.length || a.length === 0) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

async function pbkdf2(passcode: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
	const key = await crypto.subtle.importKey(
		'raw',
		enc.encode(passcode.normalize('NFKC')),
		'PBKDF2',
		false,
		['deriveBits']
	);
	const bits = await crypto.subtle.deriveBits(
		{ name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
		key,
		256
	);
	return new Uint8Array(bits);
}

/** pbkdf2-sha256$<iterations>$<salt>$<hash>, base64url. */
export async function hashPasscode(passcode: string): Promise<string> {
	const salt = crypto.getRandomValues(new Uint8Array(16));
	const hash = await pbkdf2(passcode, salt, PBKDF2_ITERATIONS);
	return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${b64url(salt)}$${b64url(hash)}`;
}

export async function verifyPasscode(passcode: string, stored: string): Promise<boolean> {
	const [scheme, iter, salt, hash] = stored.split('$');
	const iterations = Number(iter);
	if (
		scheme !== 'pbkdf2-sha256' ||
		!salt ||
		!hash ||
		!Number.isInteger(iterations) ||
		iterations < 1 ||
		iterations > PBKDF2_ITERATIONS
	)
		return false;
	const actual = await pbkdf2(passcode, fromB64url(salt), iterations);
	return safeEqual(b64url(actual), hash);
}
