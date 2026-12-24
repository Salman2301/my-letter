// Renders a thumbnail for every catalog design to static/designs/<id>.jpg (the picker and landing page use them).
// Usage: node scripts/gen-design-thumbs.mjs [--force]
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { fontHref, renderCard } from './design-lab-render-card.mjs';

const designs = JSON.parse(readFileSync('src/lib/designs/catalog.json', 'utf8'));
const force = process.argv.includes('--force');
mkdirSync('static/designs', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 640 }, deviceScaleFactor: 0.8 });
let n = 0;
for (const d of designs) {
	const out = `static/designs/${d.id}.jpg`;
	if (!force && existsSync(out)) continue;
	const { css, html } = renderCard(d, 'card');
	await page.setContent(
		`<!doctype html><html><head><link rel="stylesheet" href="${fontHref([d])}"><style>html,body{margin:0;height:100%}${css}</style></head><body>${html}</body></html>`,
		{ waitUntil: 'networkidle' }
	);
	await page.evaluate(() => document.fonts.ready);
	await page.screenshot({ path: out, type: 'jpeg', quality: 74 });
	n++;
}
await browser.close();
console.log(`rendered ${n} thumbnails`);
