// Letter designs: types, the catalog index and the CSS that turns a design into stationery.
// The catalog was made in the design lab (scripts/design-lab-render-card.mjs is its validator) and
// reviewed by hand; only designs that passed review are in catalog.json.
import indexJson from './index.json';

export interface Sticker {
	emoji?: string;
	svg?: string;
	/** user stickers may point at one of the design's own drawn stickers by index */
	ref?: number;
	/** percent of the paper box, sticker centre */
	x: number;
	y: number;
	size: number;
	rotate?: number;
	style?: 'diecut' | 'soft' | 'plain';
}

export interface Design {
	id: string;
	name: string;
	mood: string;
	occasions: string[];
	round?: number;
	notes?: string;
	paper: {
		bg: string;
		ink: string;
		muted: string;
		accent: string;
		headingColor?: string;
		backgroundImage?: string;
		backgroundSize?: string;
		border?: string;
		frame?: string;
		radius?: number;
		padding?: string;
	};
	fonts: {
		heading: string;
		body: string;
		signature: string;
		bodySize?: number;
		headingSize?: number;
		headingWeight?: number;
		signatureSize?: number;
		leading?: number;
	};
	ornament?: {
		top?: string;
		corner?: string;
		divider?: string;
		topHeight?: number;
		cornerSize?: number;
		dividerHeight?: number;
	};
	envelope: {
		body: string;
		flap: string;
		liner?: string;
		pattern?: string;
		seal: string;
		sealStyle?: 'wax' | 'stamp' | 'ribbon' | 'sticker' | 'none';
		sealEmoji?: string;
		ink?: string;
		backdrop?: string;
	};
	stickers?: Sticker[];
	sample?: { greeting?: string; body?: string[]; closing?: string };
}

export interface DesignSummary {
	id: string;
	name: string;
	mood: string;
	occasions: string[];
	bg: string;
	accent: string;
	stickers: number;
}

export const DESIGN_INDEX = indexJson as DesignSummary[];
const IDS = new Set(DESIGN_INDEX.map((d) => d.id));
export const isDesignId = (id: unknown): id is string => typeof id === 'string' && IDS.has(id);

/** Designs made for an occasion first (its own designs), then ones that list it as a fit. */
export function designsFor(occasion: string): DesignSummary[] {
	const primary = DESIGN_INDEX.filter((d) => d.occasions[0] === occasion);
	const fits = DESIGN_INDEX.filter((d) => d.occasions[0] !== occasion && d.occasions.includes(occasion));
	return [...primary, ...fits];
}

export function defaultDesignFor(occasion: string): string {
	return designsFor(occasion)[0]?.id ?? DESIGN_INDEX[0].id;
}

export const thumbUrl = (id: string) => `/designs/${id}.jpg`;

export function fontHref(designs: Pick<Design, 'fonts'>[]): string {
	const fams = new Set<string>();
	for (const d of designs) for (const k of ['heading', 'body', 'signature'] as const) fams.add(d.fonts[k]);
	const q = [...fams]
		.map((f) => 'family=' + f.replace(/ /g, '+') + ':ital,wght@0,400;0,600;1,400')
		.join('&');
	return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Design values come only from our own reviewed catalog, never from user input.
const css = (v: string | number | undefined, fallback: string) =>
	v === undefined || v === '' ? fallback : String(v).replace(/[<>{}]/g, '');

/** Scoped CSS for one design. Markup: an element with data-design="<id>" wrapping .dl-paper / .dl-env. */
export function designCss(d: Design): string {
	const p = d.paper, f = d.fonts, o = d.ornament ?? {}, e = d.envelope;
	const s = `[data-design="${d.id}"]`;
	const frame = p.frame && p.frame !== 'none' ? p.frame + ',' : '';
	return `
${s}{--bg:${p.bg};--ink:${p.ink};--muted:${p.muted};--accent:${p.accent};--env:${e.body};--env-flap:${e.flap};--seal:${e.seal}}
${s} .dl-paper,.dl-paper${s}{position:relative;box-sizing:border-box;background-color:${p.bg};background-image:${css(p.backgroundImage, 'none')};background-size:${css(p.backgroundSize, 'auto')};color:${p.ink};border:${css(p.border, 'none')};border-radius:${p.radius ?? 6}px;box-shadow:${frame}0 1px 1px rgba(0,0,0,.04),0 18px 40px -18px rgba(40,25,10,.4);padding:${css(p.padding, '34px 28px 30px')};overflow:hidden;overflow-wrap:anywhere}
${s} .dl-orn-top{display:block;margin:0 auto 10px;height:${o.topHeight ?? 34}px;max-width:70%}
${s} .dl-corner{position:absolute;width:${o.cornerSize ?? 54}px;height:${o.cornerSize ?? 54}px;pointer-events:none}
${s} .dl-corner.tl{top:6px;left:6px}${s} .dl-corner.tr{top:6px;right:6px;transform:scaleX(-1)}
${s} .dl-corner.bl{bottom:6px;left:6px;transform:scaleY(-1)}${s} .dl-corner.br{bottom:6px;right:6px;transform:scale(-1,-1)}
${s} .dl-greet{font-family:'${f.heading}',serif;font-size:${f.headingSize ?? 1.6}em;font-weight:${f.headingWeight ?? 600};line-height:1.15;margin:0 0 .6em;color:${p.headingColor ?? p.ink}}
${s} .dl-body{font-family:'${f.body}',serif;font-size:${f.bodySize ?? 16}px;line-height:${f.leading ?? 1.7}}
${s} .dl-body p{margin:0 0 .8em}
${s} .dl-div{display:block;margin:6px auto 4px;height:${o.dividerHeight ?? 18}px;max-width:50%}
${s} .dl-sign{text-align:right;margin-top:.6em}
${s} .dl-closing{font-family:'${f.body}',serif;font-style:italic;color:${p.muted};font-size:${(f.bodySize ?? 16) * 0.95}px}
${s} .dl-sender{font-family:'${f.signature}',cursive;font-size:${f.signatureSize ?? 30}px;color:${p.accent};line-height:1.1}
${s} .dl-env-body{background:${e.body}}
${s} .dl-env-flap{background:${e.flap}}
${s} .dl-env-liner{background:${css(e.liner, e.flap)}}
${s} .dl-env-pat{background:${css(e.pattern, 'none')}}
${s} .dl-env-ink{color:${e.ink ?? p.ink};font-family:'${f.signature}',cursive}
${s} .dl-backdrop{background:${css(e.backdrop, `linear-gradient(180deg, ${e.body} 0%, #f6efe3 100%)`)}}
`;
}

/** Resolves `ref` stickers to the design's drawn sticker. */
export function resolveStickers(d: Design, list: Sticker[] | null | undefined): Sticker[] {
	if (!list) return d.stickers ?? [];
	return list
		.map((k) => (k.ref != null ? { ...k, svg: d.stickers?.[k.ref]?.svg, emoji: d.stickers?.[k.ref]?.emoji } : k))
		.filter((k) => k.svg || k.emoji);
}

/** The greeting with the recipient's name, from the design's sample or "Dear …,". */
export function greetingFor(d: Design | null, recipient: string): string {
	const name = recipient.trim() || '…';
	return d?.sample?.greeting ? d.sample.greeting.replace('{name}', name) : `Dear ${name},`;
}
