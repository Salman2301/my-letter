<script lang="ts">
	import { filterCss, type PhotoMeta } from '$lib/photos';

	/** One attached photo, shown as a Polaroid, snapshot, taped print, stamp, film frame or plain print. */
	interface Props {
		src: string;
		w: number;
		h: number;
		meta: PhotoMeta;
		size?: 'sm' | 'md' | 'lg';
		alt?: string;
	}
	let { src, w, h, meta, size = 'md', alt }: Props = $props();

	const ratio = $derived(w > 0 && h > 0 ? `${w} / ${h}` : '4 / 5');
	const caption = $derived((meta.caption ?? '').trim());
	const altText = $derived(alt ?? (caption || 'Attached photo'));
	const tilt = $derived(Number.isFinite(meta.rotate) ? meta.rotate : 0);
	// Captions sit inside the polaroid; the other frames write them underneath, like a note on the paper.
	const captionBelow = $derived(!!caption && meta.frame !== 'polaroid');
</script>

<figure class="pf size-{size} frame-{meta.frame}" style:--tilt="{tilt}deg">
	<div class="pf-card">
		{#if meta.frame === 'taped'}
			<span class="tape tape-a" aria-hidden="true"></span>
			<span class="tape tape-b" aria-hidden="true"></span>
		{/if}
		<div class="paper">
			<div class="window" style:aspect-ratio={ratio}>
				<img
					{src}
					alt={altText}
					width={w || undefined}
					height={h || undefined}
					loading="lazy"
					decoding="async"
					draggable="false"
					style:filter={filterCss(meta.filter)}
				/>
				{#if meta.frame === 'polaroid' || meta.frame === 'snapshot'}
					<span class="sheen" aria-hidden="true"></span>
				{/if}
			</div>
			{#if meta.frame === 'polaroid'}
				<div class="pol-cap">{caption}</div>
			{:else if meta.frame === 'film'}
				<span class="film-mark film-mark-top" aria-hidden="true">◂ 12 &nbsp;&nbsp;&nbsp;&nbsp; 12A</span>
				<span class="film-mark film-mark-bottom" aria-hidden="true">13 ▸ &nbsp;&nbsp;&nbsp;&nbsp; 13A</span>
			{:else if meta.frame === 'stamp'}
				<span class="stamp-value" aria-hidden="true">♥</span>
			{/if}
		</div>
	</div>
	{#if captionBelow}
		<figcaption class="below">{caption}</figcaption>
	{/if}
</figure>

<style>
	.pf {
		--pw: 260px;
		display: inline-block;
		width: var(--pw);
		max-width: 100%;
		margin: 0;
		vertical-align: top;
		transform: rotate(var(--tilt, 0deg));
		container-type: inline-size;
	}
	.size-sm {
		--pw: 128px;
	}
	.size-lg {
		--pw: 340px;
	}
	.pf-card {
		position: relative;
	}
	.window {
		position: relative;
		overflow: hidden;
		background: #e9e2d6;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		user-select: none;
		-webkit-user-select: none;
	}
	.sheen {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(125deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 38%),
			radial-gradient(120% 90% at 50% 40%, transparent 60%, rgba(30, 20, 10, 0.12));
		mix-blend-mode: soft-light;
	}

	/* ── Polaroid: thick white card, deep bottom, handwritten caption ─────────────── */
	.frame-polaroid .paper {
		background: #fdfcf8;
		background-image: linear-gradient(180deg, #fffefb, #f6f3ec);
		padding: 5.5cqw 5.5cqw 0;
		border-radius: 2px;
		box-shadow:
			0 1px 1px rgba(40, 28, 15, 0.08),
			0 4px 10px -2px rgba(40, 28, 15, 0.18),
			0 18px 32px -14px rgba(40, 28, 15, 0.35);
	}
	.frame-polaroid .window {
		box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
	}
	.pol-cap {
		min-height: 22cqw;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2cqw 3cqw 3cqw;
		font-family: var(--font-hand);
		font-weight: 600;
		font-size: max(13px, 9.5cqw);
		line-height: 1;
		color: #2f3a56;
		text-align: center;
		overflow-wrap: anywhere;
	}
	.size-sm .pol-cap {
		font-size: max(11px, 10cqw);
	}

	/* ── Snapshot: thin border, rounded corners, glossy ───────────────────────────── */
	.frame-snapshot .paper {
		background: #fff;
		padding: 3cqw;
		border-radius: 3.5cqw;
		box-shadow:
			0 1px 2px rgba(40, 28, 15, 0.1),
			0 10px 24px -10px rgba(40, 28, 15, 0.38);
	}
	.frame-snapshot .window {
		border-radius: 2cqw;
	}

	/* ── Taped: a print held on with two strips of washi tape ─────────────────────── */
	.frame-taped .pf-card {
		padding: 4cqw 2cqw;
	}
	.frame-taped .paper {
		background: #fbf9f4;
		padding: 2.5cqw;
		box-shadow:
			0 1px 1px rgba(40, 28, 15, 0.08),
			0 8px 18px -8px rgba(40, 28, 15, 0.32);
	}
	.tape {
		position: absolute;
		z-index: 2;
		width: 34cqw;
		height: 10cqw;
		background-color: rgba(233, 176, 160, 0.62);
		background-image: repeating-linear-gradient(
			-45deg,
			rgba(255, 255, 255, 0.28) 0 2.2cqw,
			rgba(255, 255, 255, 0) 2.2cqw 4.4cqw
		);
		box-shadow: 0 1px 2px rgba(60, 40, 20, 0.12);
		clip-path: polygon(
			0% 6%,
			3% 0%,
			6% 8%,
			3% 18%,
			6% 30%,
			2% 44%,
			6% 58%,
			3% 72%,
			6% 86%,
			2% 100%,
			97% 100%,
			94% 90%,
			98% 78%,
			94% 64%,
			98% 50%,
			94% 36%,
			98% 22%,
			94% 10%,
			98% 0%,
			6% 0%
		);
		backdrop-filter: saturate(1.1);
	}
	.tape-a {
		top: 0.5cqw;
		left: -4cqw;
		transform: rotate(-38deg);
		transform-origin: center;
		translate: 0 2cqw;
	}
	.tape-b {
		top: 0.5cqw;
		right: -4cqw;
		transform: rotate(38deg);
		translate: 0 2cqw;
		background-color: rgba(168, 196, 178, 0.66);
	}

	/* ── Stamp: perforated postage stamp ──────────────────────────────────────────── */
	.frame-stamp .pf-card {
		filter: drop-shadow(0 1px 1px rgba(40, 28, 15, 0.12)) drop-shadow(0 6px 10px rgba(40, 28, 15, 0.2));
	}
	.frame-stamp .paper {
		--r: max(3px, 2.2cqw);
		position: relative;
		background: #fffdf7;
		padding: calc(var(--r) * 2.6);
		padding-bottom: calc(var(--r) * 4.4);
		-webkit-mask:
			radial-gradient(var(--r), #0000 97%, #000) round calc(var(--r) * -1.5) calc(var(--r) * -1.5) /
				calc(var(--r) * 3) calc(var(--r) * 3),
			linear-gradient(#000 0 0) no-repeat 50% / calc(100% - var(--r) * 3) calc(100% - var(--r) * 3);
		mask:
			radial-gradient(var(--r), #0000 97%, #000) round calc(var(--r) * -1.5) calc(var(--r) * -1.5) /
				calc(var(--r) * 3) calc(var(--r) * 3),
			linear-gradient(#000 0 0) no-repeat 50% / calc(100% - var(--r) * 3) calc(100% - var(--r) * 3);
	}
	.frame-stamp .window {
		outline: 1px solid rgba(120, 80, 50, 0.18);
		outline-offset: 1.2cqw;
	}
	.stamp-value {
		position: absolute;
		right: calc(var(--r) * 2.6);
		bottom: calc(var(--r) * 0.9);
		font-family: var(--font-display);
		font-size: max(10px, 6.5cqw);
		line-height: 1;
		color: var(--color-wax, #a8473a);
	}

	/* ── Film: a frame of 35mm negative strip ─────────────────────────────────────── */
	.frame-film .paper {
		--hole-h: 4cqw;
		position: relative;
		background-color: #1d1a18;
		background-image:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='14'%3E%3Crect x='5' y='2' width='10' height='10' rx='2.2' fill='%23f4ede2'/%3E%3C/svg%3E"),
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='14'%3E%3Crect x='5' y='2' width='10' height='10' rx='2.2' fill='%23f4ede2'/%3E%3C/svg%3E"),
			linear-gradient(90deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0.05));
		background-repeat: round no-repeat, round no-repeat, no-repeat;
		background-size:
			auto max(9px, 5.6cqw),
			auto max(9px, 5.6cqw),
			100% 100%;
		background-position:
			0 2cqw,
			0 calc(100% - 2cqw),
			0 0;
		padding: 11cqw 3cqw;
		border-radius: 1cqw;
		box-shadow: 0 10px 22px -10px rgba(20, 12, 6, 0.5);
	}
	.frame-film .window {
		border-radius: 1.2cqw;
		box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.6);
	}
	.film-mark {
		position: absolute;
		left: 6cqw;
		right: 6cqw;
		font: 600 max(7px, 3.4cqw) / 1 ui-monospace, 'SFMono-Regular', Menlo, monospace;
		letter-spacing: 0.12em;
		color: #e39a3b;
		opacity: 0.85;
		white-space: nowrap;
		overflow: hidden;
	}
	.film-mark-top {
		top: 7.4cqw;
	}
	.film-mark-bottom {
		bottom: 7.2cqw;
		text-align: right;
	}

	/* ── Plain: just the print ────────────────────────────────────────────────────── */
	.frame-plain .window {
		border-radius: 3px;
		box-shadow:
			0 1px 2px rgba(40, 28, 15, 0.12),
			0 12px 26px -12px rgba(40, 28, 15, 0.42);
	}

	/* Caption written on the letter, under the photo */
	.below {
		margin-top: 2.5cqw;
		padding: 0 4cqw;
		font-family: var(--font-hand);
		font-weight: 600;
		font-size: max(13px, 8.5cqw);
		line-height: 1.05;
		text-align: center;
		color: #33405f;
		overflow-wrap: anywhere;
	}
	.size-sm .below {
		font-size: max(11px, 9.5cqw);
	}
	.frame-taped .below {
		margin-top: 0;
	}
</style>
