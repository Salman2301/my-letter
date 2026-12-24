import { describe, expect, it } from 'vitest';
import { cleanBody, expiryToDate, parseLetterForm, toParagraphs } from './letter';

function fd(o: Record<string, string>) {
	const f = new FormData();
	for (const [k, v] of Object.entries(o)) f.set(k, v);
	return f;
}

describe('cleanBody', () => {
	it('normalises newlines, strips control chars and collapses blank lines', () => {
		expect(cleanBody('Hi\r\n\r\n\r\n\r\nthere\u0007  \n')).toBe('Hi\n\nthere');
	});
});

describe('toParagraphs', () => {
	it('splits on blank lines and keeps single line breaks', () => {
		expect(toParagraphs('a\nb\n\nc')).toEqual([['a', 'b'], ['c']]);
	});
	it('never interprets HTML', () => {
		expect(toParagraphs('<script>x</script>')).toEqual([['<script>x</script>']]);
	});
});

describe('expiryToDate', () => {
	it('returns null for never and adds days otherwise', () => {
		const now = new Date('2026-01-01T00:00:00Z');
		expect(expiryToDate('never', now)).toBeNull();
		expect(expiryToDate('7', now)?.toISOString()).toBe('2026-01-08T00:00:00.000Z');
	});
});

describe('parseLetterForm', () => {
	it('accepts a valid letter and fills style defaults from the occasion', () => {
		const r = parseLetterForm(fd({ recipient: '  Sam  ', body: 'Thank you.', occasion: 'thanks' }));
		expect(r.ok).toBe(true);
		if (r.ok) {
			expect(r.value.recipient).toBe('Sam');
			expect(r.value.paper).toBe('sage');
			expect(r.value.passcode).toBeNull();
			expect(r.value.expiry).toBe('never');
		}
	});
	it('rejects missing recipient/body and short passcodes', () => {
		const r = parseLetterForm(fd({ recipient: '', body: ' ', passcode: 'ab' }));
		expect(r.ok).toBe(false);
		if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['body', 'passcode', 'recipient']);
	});
	it('ignores unknown occasion/paper values', () => {
		const r = parseLetterForm(fd({ recipient: 'A', body: 'B', occasion: 'evil', paper: 'x' }));
		expect(r.ok && r.value.occasion).toBe('thinking');
		expect(r.ok && r.value.paper).toBe('midnight');
	});
	it('in edit mode keeps passcode/expiry unless changed', () => {
		const keep = parseLetterForm(fd({ recipient: 'A', body: 'B', expiry: 'keep' }), 'edit');
		expect(keep.ok && keep.value.passcode).toBeUndefined();
		expect(keep.ok && keep.value.expiry).toBeUndefined();
		const remove = parseLetterForm(fd({ recipient: 'A', body: 'B', removePasscode: 'on' }), 'edit');
		expect(remove.ok && remove.value.passcode).toBeNull();
	});
});
