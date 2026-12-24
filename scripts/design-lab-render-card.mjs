// Shared renderer: turns one design spec into a self-contained HTML card (letter + envelope).
// Used by render.mjs (screenshots) and by the swipe viewer.

export const FONTS = [
	'Cormorant Garamond', 'EB Garamond', 'Lora', 'Playfair Display', 'Libre Baskerville', 'Crimson Pro',
	'Fraunces', 'DM Serif Display', 'Cinzel', 'Spectral', 'Alegreya', 'Abril Fatface', 'Bodoni Moda',
	'Great Vibes', 'Dancing Script', 'Parisienne', 'Pinyon Script', 'Allura', 'Sacramento',
	'Caveat', 'Homemade Apple', 'Reenie Beanie', 'Shadows Into Light', 'Indie Flower', 'Patrick Hand', 'Kalam', 'Gochi Hand',
	'Courier Prime', 'Special Elite', 'IBM Plex Mono',
	'Inter', 'DM Sans', 'Nunito', 'Quicksand', 'Josefin Sans', 'Poppins', 'Outfit', 'Fredoka', 'Baloo 2'
];

// Everyday moments people write letters for.
export const MOMENTS = ['apology', 'thanks', 'love', 'anniversary', 'farewell', 'birthday', 'congrats', 'getwell', 'missyou', 'thinking', 'sympathy', 'holiday',
	// home & work
	'newhome', 'newjob', 'leavingjob', 'retirement', 'promotion', 'coworker', 'welcome', 'welcomeback', 'newbusiness', 'teacher',
	// life milestones
	'graduation', 'wedding', 'engagement', 'newbaby', 'babyshower', 'proposal', 'exams', 'goodluck', 'milestone', 'bonvoyage',
	// heart
	'friendship', 'encouragement', 'newpet', 'petloss', 'heartbreak', 'justbecause', 'secretadmirer', 'invitation', 'remembrance', 'longdistance'];
// Festivals and holidays (10 designs each).
export const FESTIVALS = ['christmas', 'newyear', 'diwali', 'holi', 'eid', 'ramadan', 'lunarnewyear', 'valentines', 'easter', 'thanksgiving', 'halloween',
	'hanukkah', 'mothersday', 'fathersday', 'rakhi', 'navratri', 'pongal', 'ganesh'];
export const OCCASIONS = [...MOMENTS, ...FESTIVALS];
export const MOODS = ['romantic', 'calm', 'warm', 'bold', 'festive', 'classic', 'night', 'playful', 'botanical', 'seasonal', 'minimal'];
export const SEALS = ['wax', 'stamp', 'ribbon', 'sticker', 'none'];

export function fontHref(designs) {
	const fams = new Set();
	for (const d of designs) for (const k of ['heading', 'body', 'signature']) fams.add(d.fonts[k]);
	const q = [...fams].filter((f) => FONTS.includes(f)).map((f) => 'family=' + f.replace(/ /g, '+') + ':ital,wght@0,400;0,600;1,400').join('&');
	return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const svgUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export const SAMPLE = {
	recipient: 'Ada',
	body: [
		'I’ve been meaning to write this for a while. Some things are easier to say on paper, where I can take my time and get the words right.',
		'Thank you for the late-night calls, the terrible jokes, and for showing up every single time it mattered. You make ordinary days feel like something worth remembering.'
	],
	closing: 'With love,',
	sender: 'Sam'
};

/** Returns { css, html } for one design. `scope` is a unique class prefix so many cards can share a page. */
export function renderCard(d, scope = 'c', sample = SAMPLE) {
	const p = d.paper, f = d.fonts, o = d.ornament || {}, e = d.envelope;
	const s = `.${scope}`;
	const css = `
${s}{--bg:${p.bg};--ink:${p.ink};--muted:${p.muted};--accent:${p.accent};position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:18px;padding:28px 18px 24px;box-sizing:border-box;background:${e.backdrop || `linear-gradient(180deg, ${e.body} 0%, #f6efe3 100%)`};overflow:hidden}
${s} .env{position:relative;width:62%;max-width:250px;aspect-ratio:1.42;border-radius:8px;background:${e.body};box-shadow:0 14px 24px -10px rgba(40,25,10,.35);flex:none}
${s} .env .liner{position:absolute;inset:0;border-radius:8px;background:${e.liner || e.flap};clip-path:polygon(0 0,100% 0,50% 50%)}
${s} .env .flap{position:absolute;inset:0;border-radius:8px;background:${e.flap};clip-path:polygon(4% 0,96% 0,50% 46%)}
${s} .env .pat{position:absolute;inset:0;border-radius:8px;background:${e.pattern || 'none'};opacity:.9;clip-path:polygon(0 0,50% 47%,100% 0,100% 100%,0 100%)}
${s} .env .seal{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:38px;height:38px;display:grid;place-items:center;color:#fff;font:600 17px/1 '${f.heading}',serif}
${s} .env .seal.wax{border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,${e.seal} 65%,white),${e.seal} 55%,color-mix(in srgb,${e.seal} 70%,black));box-shadow:inset 0 0 0 3px color-mix(in srgb,${e.seal} 75%,black),0 2px 4px rgba(0,0,0,.3)}
${s} .env .seal.stamp{width:34px;height:40px;border-radius:2px;background:${e.seal};outline:3px dotted #fff;outline-offset:-3px;box-shadow:0 1px 3px rgba(0,0,0,.25)}
${s} .env .seal.ribbon{width:100%;left:0;transform:translateY(-50%);height:12px;border-radius:0;background:${e.seal}}
${s} .env .seal.sticker{border-radius:50%;background:${e.seal};box-shadow:0 0 0 3px #fff,0 2px 5px rgba(0,0,0,.25)}
${s} .env .seal.none{display:none}
${s} .to{position:absolute;bottom:10%;left:0;right:0;text-align:center;color:${e.ink || p.ink};font:600 26px/1 '${f.signature}',cursive}
${s} .paper{position:relative;width:100%;flex:1;min-height:0;box-sizing:border-box;background-color:${p.bg};background-image:${p.backgroundImage || 'none'};background-size:${p.backgroundSize || 'auto'};color:${p.ink};border:${p.border || 'none'};border-radius:${p.radius ?? 6}px;box-shadow:${p.frame && p.frame !== 'none' ? p.frame + ',' : ''}0 18px 36px -18px rgba(40,25,10,.45);padding:${p.padding || '34px 28px 30px'};overflow:hidden}
${s} .orn-top{display:block;margin:0 auto 10px;height:${o.topHeight || 34}px;max-width:70%}
${s} .corner{position:absolute;width:${o.cornerSize || 54}px;height:${o.cornerSize || 54}px;pointer-events:none}
${s} .corner.tl{top:6px;left:6px}${s} .corner.tr{top:6px;right:6px;transform:scaleX(-1)}
${s} .corner.bl{bottom:6px;left:6px;transform:scaleY(-1)}${s} .corner.br{bottom:6px;right:6px;transform:scale(-1,-1)}
${s} .greet{font-family:'${f.heading}',serif;font-size:${f.headingSize || 1.6}em;font-weight:${f.headingWeight || 600};line-height:1.15;margin:0 0 .6em;color:${p.headingColor || p.ink}}
${s} .body{font-family:'${f.body}',serif;font-size:${f.bodySize || 16}px;line-height:${f.leading || 1.7}}
${s} .body p{margin:0 0 .8em}
${s} .div{display:block;margin:6px auto 4px;height:${o.dividerHeight || 18}px;max-width:50%}
${s} .sign{text-align:right;margin-top:.6em}
${s} .closing{font-family:'${f.body}',serif;font-style:italic;color:${p.muted};font-size:${(f.bodySize || 16) * 0.95}px}
${s} .stk{position:absolute;z-index:3;line-height:1;pointer-events:none;transform:translate(-50%,-50%) rotate(var(--r,0deg));user-select:none}
${s} .stk.diecut{filter:drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 2px 3px rgba(0,0,0,.28))}
${s} .stk.soft{filter:drop-shadow(0 2px 3px rgba(0,0,0,.22))}
${s} .stk img{display:block;width:100%;height:100%}
${s} .env .seal .emo{font-size:22px;line-height:1}
${s} .sender{font-family:'${f.signature}',cursive;font-size:${f.signatureSize || 30}px;color:${p.accent};line-height:1.1}
`;
	const greet = d.sample?.greeting ? d.sample.greeting.replace('{name}', sample.recipient) : `Dear ${sample.recipient},`;
	const body = d.sample?.body?.length ? d.sample.body : sample.body;
	const closing = d.sample?.closing || sample.closing;
	const stickers = (d.stickers || []).map((k) => {
		const st = `left:${k.x}%;top:${k.y}%;--r:${k.rotate || 0}deg;${k.svg ? `width:${k.size}px;height:${k.size}px` : `font-size:${k.size}px`}`;
		const inner = k.svg ? `<img alt="" src="${svgUrl(k.svg)}">` : esc(k.emoji);
		return `<span class="stk ${k.style || 'diecut'}" style="${st}" aria-hidden="true">${inner}</span>`;
	}).join('');
	const sealInner = e.sealEmoji ? `<span class="emo">${esc(e.sealEmoji)}</span>` : e.sealStyle === 'wax' || e.sealStyle === 'sticker' ? 'S' : '';
	const img = (svg, cls) => (svg ? `<img class="${cls}" alt="" src="${svgUrl(svg)}">` : '');
	const html = `<div class="${scope}">
<div class="env"><div class="liner"></div><div class="pat"></div><div class="flap"></div><div class="seal ${e.sealStyle || 'wax'}">${sealInner}</div><div class="to">${esc(sample.recipient)}</div></div>
<div class="paper">
${o.corner ? ['tl', 'tr', 'bl', 'br'].map((c) => img(o.corner, 'corner ' + c)).join('') : ''}
${img(o.top, 'orn-top')}
<p class="greet">${esc(greet)}</p>
<div class="body">${body.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
${img(o.divider, 'div')}
<div class="sign"><div class="closing">${esc(closing)}</div><div class="sender">${esc(sample.sender)}</div></div>
${stickers}
</div></div>`;
	return { css, html };
}

const HEX = /^#[0-9a-fA-F]{6}$/;
/** Returns a list of problems (empty = valid). */
export function validate(d) {
	const errs = [];
	const need = (cond, msg) => cond || errs.push(`${d?.id ?? '?'}: ${msg}`);
	need(d && typeof d === 'object', 'not an object');
	if (!d || typeof d !== 'object') return errs;
	need(/^[a-z0-9-]{3,40}$/.test(d.id || ''), 'id must be kebab-case 3-40 chars');
	need(typeof d.name === 'string' && d.name.length >= 3 && d.name.length <= 32, 'name 3-32 chars');
	need(MOODS.includes(d.mood), 'mood must be one of ' + MOODS.join(','));
	need(Array.isArray(d.occasions) && d.occasions.length >= 1 && d.occasions.every((x) => OCCASIONS.includes(x)), 'occasions must be from ' + OCCASIONS.join(','));
	const p = d.paper || {};
	for (const k of ['bg', 'ink', 'muted', 'accent']) need(HEX.test(p[k] || ''), `paper.${k} must be #rrggbb`);
	if (p.backgroundImage && p.backgroundImage !== 'none') need(!/url\((?!["']?data:image\/svg\+xml)/.test(p.backgroundImage), 'paper.backgroundImage may only use gradients or data:image/svg+xml urls');
	const f = d.fonts || {};
	for (const k of ['heading', 'body', 'signature']) need(FONTS.includes(f[k]), `fonts.${k} must be one of the allowed fonts`);
	need(f.bodySize === undefined || (f.bodySize >= 14 && f.bodySize <= 26), 'fonts.bodySize 14-26');
	const e = d.envelope || {};
	for (const k of ['body', 'flap', 'seal']) need(HEX.test(e[k] || ''), `envelope.${k} must be #rrggbb`);
	need(SEALS.includes(e.sealStyle || 'wax'), 'envelope.sealStyle must be one of ' + SEALS.join(','));
	for (const k of ['top', 'corner', 'divider']) {
		const svg = d.ornament?.[k];
		if (svg == null) continue;
		need(typeof svg === 'string' && svg.trim().startsWith('<svg') && svg.includes('xmlns="http://www.w3.org/2000/svg"'), `ornament.${k} must be an <svg> with xmlns="http://www.w3.org/2000/svg"`);
		need(!/script|on\w+=|href=["']?(?!#)/i.test(svg || ''), `ornament.${k} must not contain scripts, event handlers or external hrefs`);
		need((svg || '').length < 4000, `ornament.${k} must be under 4000 chars`);
	}
	const svgOk = (svg, label, max) => {
		need(typeof svg === 'string' && svg.trim().startsWith('<svg') && svg.includes('xmlns="http://www.w3.org/2000/svg"'), `${label} must be an <svg> with xmlns="http://www.w3.org/2000/svg"`);
		need(!/script|on\w+=|href=["']?(?!#)/i.test(svg || ''), `${label} must not contain scripts, event handlers or external hrefs`);
		need((svg || '').length < max, `${label} must be under ${max} chars`);
	};
	if (e.sealEmoji != null) need(typeof e.sealEmoji === 'string' && [...e.sealEmoji].length <= 4, 'envelope.sealEmoji must be one emoji');
	if (d.stickers != null) {
		need(Array.isArray(d.stickers) && d.stickers.length <= 6, 'stickers must be an array of at most 6');
		(Array.isArray(d.stickers) ? d.stickers : []).forEach((k, i) => {
			const L = `stickers[${i}]`;
			need(!!k.emoji !== !!k.svg, `${L} needs exactly one of emoji or svg`);
			if (k.emoji) need(typeof k.emoji === 'string' && [...k.emoji].length <= 4, `${L}.emoji must be a single emoji`);
			if (k.svg) svgOk(k.svg, `${L}.svg`, 3000);
			need(k.x >= 0 && k.x <= 100 && k.y >= 0 && k.y <= 100, `${L}.x/y are percents 0-100 of the paper`);
			need(k.size >= 18 && k.size <= 80, `${L}.size 18-80 px`);
			need(k.rotate === undefined || (k.rotate >= -40 && k.rotate <= 40), `${L}.rotate -40..40`);
			need(['diecut', 'soft', 'plain', undefined].includes(k.style), `${L}.style diecut|soft|plain`);
		});
	}
	if (d.sample != null) {
		const sm = d.sample;
		need(sm.greeting === undefined || (typeof sm.greeting === 'string' && sm.greeting.length <= 40 && sm.greeting.includes('{name}')), 'sample.greeting max 40 chars and must contain {name}');
		need(sm.body === undefined || (Array.isArray(sm.body) && sm.body.length >= 1 && sm.body.length <= 3 && sm.body.every((t) => typeof t === 'string' && t.length <= 260)), 'sample.body 1-3 paragraphs, each max 260 chars');
		need(sm.closing === undefined || (typeof sm.closing === 'string' && sm.closing.length <= 30), 'sample.closing max 30 chars');
	}
	return errs;
}
