// Renders the link-preview images into static/og/ (one per paper, plus the home page).
// Run with `npm run og` after changing papers or this design. Output is committed.
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const font = (f) => readFileSync(join(root, 'scripts/fonts', f));
const fonts = [
	{ name: 'Caveat', data: font('caveat-latin-600-normal.woff'), weight: 600, style: 'normal' },
	{
		name: 'Cormorant',
		data: font('cormorant-garamond-latin-600-normal.woff'),
		weight: 600,
		style: 'normal'
	},
	{ name: 'Inter', data: font('inter-latin-500-normal.woff'), weight: 500, style: 'normal' }
];

// Keep in sync with src/lib/occasions.ts (envelope, envelopeDark, accent, ink).
const PAPERS = {
	ivory: ['#eadcc4', '#d9c6a6', '#a8473a', '#2b2622'],
	blush: ['#f2cfd3', '#e7b4bb', '#bf3f66', '#3a2328'],
	sage: ['#d5e2cf', '#bfd2b7', '#4d7a58', '#24302a'],
	sky: ['#d3e0f0', '#b9cce5', '#3b6aa8', '#1f2b3d'],
	kraft: ['#d8bf94', '#c6a777', '#9a5b25', '#3b2e1e'],
	midnight: ['#2c3352', '#232942', '#d1a85e', '#efe8d8']
};

const h = (type, style, ...children) => {
	const kids = children.filter((c) => c !== null);
	return {
		type,
		props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids }
	};
};

const W = 1200,
	H = 630,
	EW = 760,
	EH = 440;
const heart = {
	type: 'svg',
	props: {
		width: 50,
		height: 50,
		viewBox: '0 0 24 24',
		fill: 'rgba(255,255,255,0.92)',
		children: [
			{
				type: 'path',
				props: {
					d: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z'
				}
			}
		]
	}
};

async function render([env, envDark, accent, ink], name, headline, out) {
	const tree = h(
		'div',
		{
			width: W,
			height: H,
			alignItems: 'center',
			justifyContent: 'center',
			flexDirection: 'column',
			background: `linear-gradient(180deg, ${env} 0%, #f6efe3 100%)`,
			fontFamily: 'Inter'
		},
		h(
			'div',
			{
				position: 'relative',
				width: EW,
				height: EH,
				borderRadius: 18,
				background: env,
				boxShadow: '0 30px 60px rgba(70,45,20,0.25)',
				overflow: 'hidden',
				alignItems: 'flex-end',
				justifyContent: 'center'
			},
			{
				type: 'svg',
				props: {
					width: EW,
					height: EH,
					viewBox: `0 0 ${EW} ${EH}`,
					style: { position: 'absolute', top: 0, left: 0 },
					children: [
						{
							type: 'path',
							props: {
								d: `M0 ${EH} L${EW / 2} ${EH * 0.47} L${EW} ${EH}`,
								fill: 'none',
								stroke: envDark,
								'stroke-width': 3
							}
						},
						{ type: 'path', props: { d: `M0 0 L${EW} 0 L${EW / 2} ${EH * 0.5} Z`, fill: envDark } }
					]
				}
			},
			h(
				'div',
				{
					position: 'absolute',
					left: EW / 2 - 52,
					top: EH * 0.5 - 72,
					width: 104,
					height: 104,
					borderRadius: '50%',
					background: accent,
					border: '6px solid rgba(0,0,0,0.12)',
					alignItems: 'center',
					justifyContent: 'center'
				},
				heart
			),
			h(
				'div',
				{ flexDirection: 'column', alignItems: 'center', marginBottom: 34, color: ink },
				h('div', { fontFamily: 'Cormorant', fontSize: 30, opacity: 0.7 }, 'for'),
				h('div', { fontFamily: 'Caveat', fontSize: 84, lineHeight: 1 }, name)
			)
		),
		h('div', { marginTop: 34, fontFamily: 'Cormorant', fontSize: 42, color: '#2b2622' }, headline)
	);
	const svg = await satori(tree, { width: W, height: H, fonts });
	writeFileSync(out, new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng());
	console.log('wrote', out.replace(root + '/', ''));
}

const dir = join(root, 'static/og');
mkdirSync(dir, { recursive: true });
for (const [id, colors] of Object.entries(PAPERS))
	await render(colors, 'you', 'Someone wrote you a letter', join(dir, `${id}.png`));
await render(
	PAPERS.blush,
	'someone special',
	'Say what you’ve been meaning to say',
	join(dir, 'home.png')
);
