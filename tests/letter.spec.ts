import { expect, test, type Browser, type Page } from '@playwright/test';
import { shot as boardShot } from './vibeboard';

const SHOTS = process.env.SHOTS_DIR;

/** A named screen: goes on the vibeboard board, and to SHOTS_DIR when it is set. */
async function shot(page: Page, name: string) {
	await boardShot(page, test.info(), name);
	if (SHOTS)
		await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png`, fullPage: true });
}

async function noOverflow(page: Page) {
	expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
}

interface WriteOpts {
	recipient: string;
	body: string;
	occasion?: string;
	passcode?: string;
	readOnce?: boolean;
	open?: boolean;
	revealInMinutes?: number;
	sticker?: boolean;
	music?: boolean;
	screens?: boolean;
}

async function writeLetter(page: Page, o: WriteOpts) {
	await page.goto(`/write?occasion=${o.occasion ?? 'thanks'}`);
	await page.evaluate(() => localStorage.clear());
	await page.reload({ waitUntil: 'networkidle' });
	const to = page.getByPlaceholder('their name');
	// Wait for hydration: typing must update the live greeting.
	await expect(async () => {
		await to.fill(o.recipient);
		await expect(page.getByLabel('Greeting')).toHaveValue(new RegExp(o.recipient), { timeout: 500 });
	}).toPass();
	await page.getByRole('textbox', { name: 'Your letter' }).fill(o.body);
	await page.getByLabel('Your name').fill('Playwright');
	await page.locator('.strip .tile').nth(1).click();
	if (o.sticker) {
		await page.getByRole('tab', { name: /Stickers/ }).click();
		await page.getByRole('button', { name: 'Add 😘' }).click();
	}
	if (o.music) {
		await page.getByRole('tab', { name: /Music/ }).click();
		await page.locator('.panel input[type=radio]').nth(1).check({ force: true });
	}
	if (o.passcode) {
		await page.getByText('Passcode', { exact: true }).click();
		await page.getByRole('textbox', { name: 'Passcode' }).fill(o.passcode);
	}
	if (o.open) await page.getByText('Open letter', { exact: true }).click();
	if (o.revealInMinutes) {
		await page.getByText('On a date', { exact: true }).click();
		const d = new Date(Date.now() + o.revealInMinutes * 60_000);
		const pad = (n: number) => String(n).padStart(2, '0');
		await page.getByLabel('Opens on').fill(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
	}
	if (o.readOnce) await page.getByLabel(/Read once/).check();
	await noOverflow(page);
	if (o.screens) await shot(page, 'write');
	await page.getByRole('button', { name: 'Seal & get link' }).click();
	await expect(page).toHaveURL(/\/e\/[A-Za-z0-9]+\?k=/);
	await expect(page.getByRole('heading', { name: `Your letter to ${o.recipient} is ready` })).toBeVisible();
	const shareUrl = await page.getByLabel('Share link').inputValue();
	return { shareUrl, manageUrl: page.url() };
}

async function asReader(browser: Browser) {
	const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (recipient test)', viewport: { width: 390, height: 844 } });
	return { ctx, page: await ctx.newPage() };
}

async function deleteLetter(page: Page, manageUrl: string) {
	await page.goto(manageUrl);
	page.once('dialog', (d) => d.accept());
	await page.getByRole('button', { name: 'Delete letter' }).click();
	await expect(page).toHaveURL(/\/letters\?deleted=1/);
}

test('landing page loads and leads to writing', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await noOverflow(page);
	await shot(page, 'landing');
	await expect(page.getByText(/Tucked inside: .*photo/i)).toBeVisible();
	// The example letter carries a voice note, a photo and music.
	await page.getByRole('button', { name: /example/i }).first().click();
	await page.getByRole('button', { name: 'Open the envelope' }).click();
	const ex = page.getByRole('dialog', { name: 'Example letter' });
	await expect(ex.locator('.spread figure img').first()).toBeVisible();
	// Sample voice notes are only shown when a real recording exists for them.
	const voice = await ex.locator('audio[src*="sample-voice"]').first().getAttribute('src', { timeout: 500 }).catch(() => null);
	if (voice) expect((await page.request.get(voice, { headers: { range: 'bytes=0-99' } })).status()).toBe(206);
	await shot(page, 'landing-example');
	await page.keyboard.press('Escape');
	await page.getByRole('link', { name: /write a letter/i }).first().click();
	await expect(page).toHaveURL(/\/write/);
});

test('write with stickers and music, share, open, edit and delete', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, {
		recipient: 'Ada',
		body: 'Thank you for everything.\n\nIt meant <b>a lot</b>.',
		sticker: true,
		music: true,
		screens: true
	});
	await shot(page, 'manage');
	await expect(page.getByText('Not opened yet.')).toBeVisible();

	const r = await asReader(browser);
	await r.page.goto(shareUrl);
	await expect(r.page.getByText('Playwright wrote you a letter')).toBeVisible();
	await shot(r.page, 'envelope');
	await r.page.getByRole('button', { name: 'Open your letter' }).click();
	await expect(r.page.getByText('Thank you for everything.')).toBeVisible();
	await expect(r.page.getByText('It meant <b>a lot</b>.')).toBeVisible(); // text, never HTML
	await expect(r.page.getByRole('link', { name: 'Write back to Playwright' })).toBeVisible();
	await expect(r.page.getByText('😘')).toBeVisible();
	await shot(r.page, 'letter');
	await noOverflow(r.page);
	await r.ctx.close();

	await page.goto(manageUrl);
	await expect(page.getByText(/Opened once/)).toBeVisible();
	await page.getByRole('button', { name: 'Edit letter' }).click();
	await page.getByRole('textbox', { name: 'Your letter' }).fill('Edited body.');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Changes saved.')).toBeVisible();

	await page.goto('/letters');
	await expect(page.getByRole('heading', { name: 'To Ada' })).toBeVisible();
	await shot(page, 'my-letters');

	await deleteLetter(page, manageUrl);
	expect((await page.goto(shareUrl))?.status()).toBe(404);
});

test('passcode-protected letter', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, { recipient: 'Grace', body: 'A secret thank-you.', passcode: 'blue door' });
	const r = await asReader(browser);
	await r.page.goto(shareUrl);
	expect(await r.page.content()).not.toContain('A secret thank-you.');
	await shot(r.page, 'locked-letter');
	await r.page.getByLabel(/locked/).fill('wrong');
	await r.page.getByRole('button', { name: 'Unlock' }).click();
	await expect(r.page.getByRole('alert')).toContainText('not quite');
	await r.page.getByLabel(/locked/).fill('blue door');
	await r.page.getByRole('button', { name: 'Unlock' }).click();
	await expect(r.page.getByText('A secret thank-you.')).toBeVisible();
	await r.ctx.close();
	await deleteLetter(page, manageUrl);
});

test('read-once letter vanishes after it is read', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, { recipient: 'Lin', body: 'Only for this moment.', readOnce: true });
	const r = await asReader(browser);
	await r.page.goto(shareUrl);
	expect(await r.page.content()).not.toContain('Only for this moment.');
	await expect(r.page.getByText('This letter can be read only once.')).toBeVisible();
	await r.page.getByRole('button', { name: 'I’m ready, open it' }).click();
	await expect(r.page.getByText('Only for this moment.')).toBeVisible();
	await r.page.reload();
	await expect(r.page.getByRole('heading', { name: 'This letter has been read' })).toBeVisible();
	await r.ctx.close();
	await page.goto(manageUrl);
	await expect(page.getByText(/The words are gone now/)).toBeVisible();
	await deleteLetter(page, manageUrl);
});

test('scheduled letter stays sealed until its date', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, { recipient: 'Mo', body: 'Happy birthday, in advance!', occasion: 'birthday', revealInMinutes: 60 * 24 * 3 });
	await expect(page.getByText(/Sealed until/)).toBeVisible();
	const r = await asReader(browser);
	await r.page.goto(shareUrl);
	await expect(r.page.getByRole('timer')).toBeVisible();
	expect(await r.page.content()).not.toContain('Happy birthday, in advance!');
	await shot(r.page, 'scheduled-letter');
	await r.ctx.close();
	await deleteLetter(page, manageUrl);
});

test('open letter with comments and share buttons', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, { recipient: 'my old school', body: 'Thank you to every teacher who stayed late.', occasion: 'teacher', open: true });
	await expect(page.getByRole('link', { name: /LinkedIn/ })).toBeVisible();
	const r = await asReader(browser);
	await r.page.goto(shareUrl);
	await r.page.getByRole('button', { name: 'Open your letter' }).click();
	await expect(r.page.getByRole('link', { name: /X/ }).first()).toHaveAttribute('href', /x\.com\/intent/);
	await r.page.getByLabel('Your note').fill('This made me cry. Thank you.');
	await r.page.getByLabel(/Your name/).fill('Ravi');
	await r.page.getByRole('button', { name: 'Post' }).click();
	await expect(r.page.getByText('This made me cry. Thank you.')).toBeVisible();
	await shot(r.page, 'open-letter');
	await r.ctx.close();
	await page.goto('/open');
	await expect(page.getByRole('heading', { name: 'To my old school' }).first()).toBeVisible();
	await deleteLetter(page, manageUrl);
});

test('designs api, music, bad links and owner page protection', async ({ request }) => {
	expect((await request.get('/api/designs/nope')).status()).toBe(404);
	const music = await request.get('/music/vadodora.mp3', { headers: { range: 'bytes=0-99' } });
	expect(music.status()).toBe(206);
	expect((await request.get('/l/doesnotexist123')).status()).toBe(404);
	expect((await request.get('/l/../../etc')).status()).toBe(404);
	expect((await request.get('/e/doesnotexist123?k=nope')).status()).toBe(404);
});

test('photo attachments: crop, filter, frame, caption, read and remove', async ({ page, browser }) => {
	await page.goto('/write?occasion=birthday');
	await page.evaluate(() => localStorage.clear());
	await page.reload({ waitUntil: 'networkidle' });
	const to = page.getByPlaceholder('their name');
	await expect(async () => {
		await to.fill('Noor');
		await expect(page.getByLabel('Greeting')).toHaveValue(/Noor/, { timeout: 500 });
	}).toPass();
	await page.getByRole('textbox', { name: 'Your letter' }).fill('Remember this day?');
	await page.getByLabel('Your name').fill('Playwright');

	await page.getByRole('tab', { name: /Photos/ }).click();
	await page.locator('input[type=file][accept="image/*"]').setInputFiles('tests/fixtures/photo.jpg');
	const editor = page.getByRole('dialog');
	await editor.getByRole('tab', { name: 'Filter' }).click();
	await editor.getByRole('radio', { name: 'Black & white' }).click();
	await editor.getByRole('tab', { name: 'Frame' }).click();
	await editor.getByRole('radio', { name: 'Taped' }).click();
	await editor.getByLabel(/Caption/).fill('The lake, 2019');
	await shot(page, 'photo-editor');
	await editor.getByRole('button', { name: 'Done' }).click();
	await expect(page.getByRole('button', { name: 'Edit photo 1' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Edit photo 2' })).toHaveCount(0);
	// Live preview: the photo sits on the letter, with its filter.
	const onLetter = page.getByLabel('Letter preview').getByRole('img', { name: 'The lake, 2019' });
	await expect(onLetter).toBeVisible();
	expect(await onLetter.evaluate((el) => getComputedStyle(el).filter)).toContain('grayscale');
	await noOverflow(page);
	await shot(page, 'write-photos');

	// Draft: a reload brings the words and the photo back.
	await page.waitForTimeout(1200);
	await page.reload({ waitUntil: 'networkidle' });
	await expect(page.getByText('We kept your draft.')).toBeVisible();
	await expect(page.getByLabel('Letter preview').getByRole('img', { name: 'The lake, 2019' })).toBeVisible();
	// Tapping the photo on the letter opens it in the photo editor.
	await page.getByRole('button', { name: /Photo 1 on the letter/ }).click();
	await expect(page.getByRole('dialog').getByRole('tab', { name: 'Frame' })).toBeVisible();
	await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

	await page.getByRole('button', { name: 'Seal & get link' }).click();
	await expect(page).toHaveURL(/\/e\/[A-Za-z0-9]+\?k=/);
	await expect(page.getByText('📷 1 photo')).toBeVisible();
	const shareUrl = await page.getByLabel('Share link').inputValue();
	const manageUrl = page.url();

	const r = await asReader(browser);
	await r.page.goto(shareUrl);
	await expect(r.page.getByText(/A photo inside/)).toBeVisible();
	await r.page.getByRole('button', { name: 'Open your letter' }).click();
	const img = r.page.getByRole('img', { name: 'The lake, 2019' }).first();
	await expect(img).toBeVisible();
	await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
	expect(await img.evaluate((el) => getComputedStyle(el).filter)).toContain('grayscale');
	const src = (await img.getAttribute('src'))!;
	const res = await r.page.request.get(src);
	expect(res.status()).toBe(200);
	expect(res.headers()['content-type']).toBe('image/jpeg');
	expect((await res.body()).toString('latin1')).not.toContain('GPS-SECRET');
	expect((await r.page.request.get(src.replace(/t=[^&]+/, 't=nope'))).status()).toBe(404);
	await shot(r.page, 'letter-photos');
	await r.page.getByRole('button', { name: /View The lake, 2019 larger/ }).click();
	await expect(r.page.getByRole('dialog', { name: 'Photo viewer' })).toBeVisible();
	await r.page.keyboard.press('Escape');
	await noOverflow(r.page);
	await r.ctx.close();

	// Remove the photo while editing: it is deleted from storage too.
	await page.goto(manageUrl);
	await page.getByRole('button', { name: 'Edit letter' }).click();
	await page.getByRole('tab', { name: /Photos/ }).click();
	await page.getByRole('button', { name: 'Remove photo 1' }).click();
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Changes saved.')).toBeVisible();
	await expect(page.getByText('📷 1 photo')).toHaveCount(0);
	expect((await page.request.get(new URL(src, shareUrl).toString())).status()).toBe(404);

	await deleteLetter(page, manageUrl);
});
