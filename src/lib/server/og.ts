import { read } from '$app/server';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import caveatUrl from './fonts/caveat-latin-600-normal.woff';
import cormorantUrl from './fonts/cormorant-garamond-latin-600-normal.woff';
import interUrl from './fonts/inter-latin-500-normal.woff';
import { PAPERS, type PaperId } from '$lib/occasions';

type Font = { name: string; data: ArrayBuffer; weight: 500 | 600; style: 'normal' };
let fonts: Promise<Font[]> | undefined;

function loadFonts(): Promise<Font[]> {
	fonts ??= Promise.all([
		read(caveatUrl).arrayBuffer(),
		read(cormorantUrl).arrayBuffer(),
		read(interUrl).arrayBuffer()
	]).then(([caveat, cormorant, inter]) => [
		{ name: 'Caveat', data: caveat, weight: 600, style: 'normal' },
		{ name: 'Cormorant', data: cormorant, weight: 600, style: 'normal' },
		{ name: 'Inter', data: inter, weight: 500, style: 'normal' }
	]);
	return fonts;
}

// Minimal hyperscript for satori's element format.
type Node = { type: string; props: Record<string, unknown> };
function h(
	type: string,
	style: Record<string, unknown>,
	...children: (Node | string | null)[]
): Node {
	const kids = children.filter((c) => c !== null);
	return {
		type,
		props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids }
	};
}

const W = 1200;
const H = 630;

/** A sealed envelope addressed to the recipient. Never includes the letter body. */
export async function renderEnvelopeOg(opts: {
	recipient: string;
	sender: string | null;
	paper: PaperId;
	headline?: string;
}) {
	const p = PAPERS[opts.paper];
	const envW = 760;
	const envH = 440;
	const initial = opts.sender?.trim()[0]?.toUpperCase() ?? '♥';
	const name = opts.recipient.length > 22 ? opts.recipient.slice(0, 21) + '…' : opts.recipient;

	const tree = h(
		'div',
		{
			width: W,
			height: H,
			alignItems: 'center',
			justifyContent: 'center',
			flexDirection: 'column',
			background: `linear-gradient(180deg, ${p.envelope} 0%, #f6efe3 100%)`,
			fontFamily: 'Inter'
		},
		h(
			'div',
			{
				position: 'relative',
				width: envW,
				height: envH,
				borderRadius: 18,
				background: p.envelope,
				boxShadow: '0 30px 60px rgba(70,45,20,0.25)',
				overflow: 'hidden',
				alignItems: 'flex-end',
				justifyContent: 'center'
			},
			// flap (drawn as an SVG triangle)
			{
				type: 'svg',
				props: {
					width: envW,
					height: envH,
					viewBox: `0 0 ${envW} ${envH}`,
					style: { position: 'absolute', top: 0, left: 0 },
					children: [
						{
							type: 'path',
							props: {
								d: `M0 ${envH} L${envW / 2} ${envH * 0.5} L${envW} ${envH}`,
								fill: 'none',
								stroke: p.envelopeDark,
								'stroke-width': 3
							}
						},
						{
							type: 'path',
							props: { d: `M0 0 L${envW} 0 L${envW / 2} ${envH * 0.56} Z`, fill: p.envelopeDark }
						}
					]
				}
			},
			h(
				'div',
				{
					position: 'absolute',
					left: envW / 2 - 52,
					top: envH * 0.56 - 70,
					width: 104,
					height: 104,
					borderRadius: 52,
					background: p.accent,
					border: `6px solid rgba(0,0,0,0.12)`,
					alignItems: 'center',
					justifyContent: 'center',
					color: 'rgba(255,255,255,0.92)',
					fontFamily: 'Cormorant',
					fontSize: 54
				},
				initial
			),
			h(
				'div',
				{ flexDirection: 'column', alignItems: 'center', marginBottom: 40, color: p.ink },
				h('div', { fontFamily: 'Cormorant', fontSize: 30, opacity: 0.7 }, 'for'),
				h('div', { fontFamily: 'Caveat', fontSize: 84, lineHeight: 1 }, name)
			)
		),
		h(
			'div',
			{ marginTop: 34, fontFamily: 'Cormorant', fontSize: 40, color: '#2b2622' },
			opts.headline ??
				(opts.sender ? `${opts.sender} wrote you a letter` : 'Someone wrote you a letter')
		)
	);

	const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
		width: W,
		height: H,
		fonts: await loadFonts()
	});
	return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}
