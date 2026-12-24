import { expect, test, type Page } from '@playwright/test';

const SHOTS = process.env.SHOTS_DIR;

async function shot(page: Page, name: string) {
	if (SHOTS)
		await page.screenshot({
			path: `${SHOTS}/${test.info().project.name}-${name}.png`,
			fullPage: true
		});
}

async function writeLetter(
	page: Page,
	opts: { recipient: string; body: string; passcode?: string }
) {
	await page.goto('/write?occasion=thanks');
	await page.evaluate(() => localStorage.clear());
	await page.reload({ waitUntil: 'networkidle' });
	await page.getByLabel('Dear…').fill(opts.recipient);
	await page.getByLabel('Your letter').fill(opts.body);
	await page.getByRole('button', { name: /What it changed for you/ }).click();
	await page.keyboard.type('smile more.');
	await page.getByLabel(/Your name/).fill('Playwright');
	const kraft = page.getByRole('button', { name: 'Kraft paper' });
	await expect(async () => {
		await kraft.click();
		await expect(kraft).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
	}).toPass();
	if (opts.passcode) {
		await page.getByLabel('Lock it with a passcode').check();
		await page.getByRole('textbox', { name: 'Passcode' }).fill(opts.passcode);
	}
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth > window.innerWidth
	);
	expect(overflow).toBe(false);
	await shot(page, 'write');
	await page.getByRole('button', { name: 'Seal & get link' }).click();
	await expect(page).toHaveURL(/\/e\/[A-Za-z0-9]+\?k=/);
	await expect(
		page.getByRole('heading', { name: `Your letter to ${opts.recipient} is ready` })
	).toBeVisible();
	const shareUrl = await page.getByLabel('Share link').inputValue();
	return { shareUrl, manageUrl: page.url() };
}

async function deleteLetter(page: Page, manageUrl: string) {
	await page.goto(manageUrl);
	page.once('dialog', (d) => d.accept());
	await page.getByRole('button', { name: 'Delete letter' }).click();
	await expect(page).toHaveURL(/\/\?deleted=1/);
}

test('landing page shows occasions and opens the example', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toContainText(
		'Say what you’ve been meaning'
	);
	await expect(page.getByRole('link', { name: /I’m sorry/ })).toBeVisible();
	await shot(page, 'landing');
	await page.getByRole('button', { name: 'Open an example' }).click();
	await expect(page.getByText('So, thank you. For showing up.')).toBeVisible();
	// No horizontal scroll at any width.
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth > window.innerWidth
	);
	expect(overflow).toBe(false);
});

test('write, share, open and delete a letter', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, {
		recipient: 'Ada',
		body: 'Thank you for everything.\n\nIt meant <b>a lot</b>.'
	});
	await shot(page, 'manage');
	await expect(page.getByText('Not opened yet')).toBeVisible();

	// Recipient opens it in a fresh context (no owner cookie).
	const ctx = await browser.newContext({ userAgent: 'Mozilla/5.0 (recipient test)' });
	const reader = await ctx.newPage();
	await reader.goto(shareUrl);
	await expect(reader.getByText('Playwright wrote you a letter')).toBeVisible();
	await expect(reader.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		/\/og\/kraft\.png$/
	);
	await shot(reader, 'envelope');
	await reader.getByRole('button', { name: 'Open your letter' }).click();
	await expect(reader.getByText('Dear Ada,')).toBeVisible();
	await expect(reader.getByText('It meant <b>a lot</b>.')).toBeVisible(); // rendered as text, not HTML
	await expect(reader.getByText('Because of you, I smile more.')).toBeVisible();
	await expect(reader.getByRole('link', { name: 'Write back to Playwright' })).toBeVisible();
	await shot(reader, 'letter');
	const overflow = await reader.evaluate(
		() => document.documentElement.scrollWidth > window.innerWidth
	);
	expect(overflow).toBe(false);
	await ctx.close();

	await page.goto(manageUrl);
	await expect(page.getByText('Opened')).toBeVisible();

	// Edit
	await page.getByRole('button', { name: 'Edit letter' }).click();
	await page.getByLabel('Your letter').fill('Edited body.');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Changes saved.')).toBeVisible();
	await expect(page.getByText('Edited body.')).toBeVisible();

	await deleteLetter(page, manageUrl);
	const gone = await page.goto(shareUrl);
	expect(gone?.status()).toBe(404);
});

test('passcode-protected letter', async ({ page, browser }) => {
	const { shareUrl, manageUrl } = await writeLetter(page, {
		recipient: 'Grace',
		body: 'A secret thank-you.',
		passcode: 'blue door'
	});
	const ctx = await browser.newContext();
	const reader = await ctx.newPage();
	await reader.goto(shareUrl);
	await expect(reader.getByText('A secret thank-you.')).toHaveCount(0);
	expect(await reader.content()).not.toContain('A secret thank-you.');
	await reader.getByLabel(/locked/).fill('wrong');
	await reader.getByRole('button', { name: 'Unlock' }).click();
	await expect(reader.getByRole('alert')).toContainText('not quite');
	await reader.getByLabel(/locked/).fill('blue door');
	await reader.getByRole('button', { name: 'Unlock' }).click();
	await expect(reader.getByText('A secret thank-you.')).toBeVisible();
	await ctx.close();
	await deleteLetter(page, manageUrl);
});

test('og image, bad links and owner page protection', async ({ request }) => {
	const home = await request.get('/og/home.png');
	expect(home.status()).toBe(200);
	expect(home.headers()['content-type']).toBe('image/png');
	expect((await request.get('/l/doesnotexist123')).status()).toBe(404);
	expect((await request.get('/l/../../etc')).status()).toBe(404);
	expect((await request.get('/e/doesnotexist123?k=nope')).status()).toBe(404);
});
