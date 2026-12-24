import { describe, expect, it } from 'vitest';
import { cleanBody, expiryToTime, fillGreeting, parseLetterForm, parseStickers, toParagraphs } from './letter';
import { designsFor } from './designs/render';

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

describe('expiryToTime', () => {
	it('returns null for never and adds days otherwise', () => {
		const from = Date.parse('2026-01-01T00:00:00Z');
		expect(expiryToTime('never', from)).toBeNull();
		expect(new Date(expiryToTime('7', from)!).toISOString()).toBe('2026-01-08T00:00:00.000Z');
	});
});

describe('fillGreeting', () => {
	it('puts the name into the template', () => {
		expect(fillGreeting('Happy Diwali, {name}!', 'Asha')).toBe('Happy Diwali, Asha!');
	});
});

describe('parseStickers', () => {
	it('keeps emoji and design refs, clamps positions and rejects markup', () => {
		expect(parseStickers('design')).toBeNull();
		expect(parseStickers('[{"emoji":"😘","x":120,"y":-5,"size":200}]')).toEqual([{ emoji: '😘', x: 100, y: 0, size: 80, rotate: 0, style: 'diecut' }]);
		expect(parseStickers('[{"ref":1,"x":5,"y":5,"size":30}]')).toEqual([{ ref: 1, x: 5, y: 5, size: 30, rotate: 0, style: 'diecut' }]);
		expect(parseStickers('[{"emoji":"<img>","x":1,"y":1,"size":30}]')).toBe('invalid');
		expect(parseStickers('[{"svg":"<svg/>","x":1,"y":1,"size":30}]')).toBe('invalid');
	});
});

describe('parseLetterForm', () => {
	it('accepts a valid letter and fills style defaults from the occasion', () => {
		const r = parseLetterForm(fd({ recipient: '  Sam  ', body: 'Thank you.', occasion: 'thanks' }));
		expect(r.ok).toBe(true);
		if (r.ok) {
			expect(r.value.recipient).toBe('Sam');
			expect(r.value.design).toBe(designsFor('thanks')[0].id);
			expect(r.value.greeting).toContain('{name}');
			expect(r.value.passcode).toBeNull();
			expect(r.value.expiry).toBe('never');
		}
	});
	it('rejects missing recipient/body and short passcodes', () => {
		const r = parseLetterForm(fd({ recipient: '', body: ' ', passcode: 'ab' }));
		expect(r.ok).toBe(false);
		if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['body', 'passcode', 'recipient']);
	});
	it('ignores unknown occasion/design/music values', () => {
		const r = parseLetterForm(fd({ recipient: 'A', body: 'B', occasion: 'evil', design: 'x', music: 'nope' }));
		expect(r.ok && r.value.occasion).toBe('thinking');
		expect(r.ok && r.value.design).toBe(designsFor('thinking')[0].id);
		expect(r.ok && r.value.music).toBeNull();
	});
	it('open letters cannot be read-once or passcode-locked', () => {
		const r = parseLetterForm(fd({ recipient: 'A', body: 'B', isPublic: 'on', readOnce: 'on', passcode: 'secret', allowComments: 'on' }));
		expect(r.ok && r.value.isPublic).toBe(true);
		expect(r.ok && r.value.readOnce).toBe(false);
		expect(r.ok && r.value.passcode).toBeNull();
		expect(r.ok && r.value.allowComments).toBe(true);
	});
	it('validates the reveal time', () => {
		const now = Date.parse('2026-06-01T00:00:00Z');
		const past = parseLetterForm(fd({ recipient: 'A', body: 'B', revealAt: '2026-05-01T00:00:00Z' }), 'create', now);
		expect(past.ok).toBe(false);
		const ok = parseLetterForm(fd({ recipient: 'A', body: 'B', revealAt: '2026-07-01T09:00:00Z' }), 'create', now);
		expect(ok.ok && ok.value.revealAt).toBe(Date.parse('2026-07-01T09:00:00Z'));
	});
	it('in edit mode keeps passcode/expiry unless changed', () => {
		const keep = parseLetterForm(fd({ recipient: 'A', body: 'B', expiry: 'keep', revealAt: 'keep' }), 'edit');
		expect(keep.ok && keep.value.passcode).toBeUndefined();
		expect(keep.ok && keep.value.expiry).toBeUndefined();
		expect(keep.ok && keep.value.revealAt).toBeUndefined();
		const remove = parseLetterForm(fd({ recipient: 'A', body: 'B', removePasscode: 'on' }), 'edit');
		expect(remove.ok && remove.value.passcode).toBeNull();
	});
});
