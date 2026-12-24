<script lang="ts">
	import DesignedEnvelope from '$lib/components/DesignedEnvelope.svelte';
	import DesignedPaper from '$lib/components/DesignedPaper.svelte';
	import { resolveStickers, type Design } from '$lib/designs/render';
	import PhotoFrame from '$lib/components/photos/PhotoFrame.svelte';
	import { getTrack } from '$lib/music';
	import type { HeroScene } from './types';
	import { onMount } from 'svelte';

	interface Props {
		scenes: HeroScene[];
		designs: Design[];
		index?: number;
	}
	let { scenes, designs, index = $bindable(0) }: Props = $props();

	type Phase = 'sealed' | 'opening' | 'letter' | 'leaving';
	// SSR shows the letter already out, so the first paint is the finished picture (no layout shift).
	let phase = $state<Phase>('letter');
	let paused = $state(false);
	let visible = $state(true);
	let reduce = $state(false);
	let stage: HTMLElement;

	const byId = $derived(new Map(designs.map((d) => [d.id, d])));
	const scene = $derived(scenes[index]);
	const design = $derived(byId.get(scene.design)!);
	const stickers = $derived(scene.stickers?.length ? [...resolveStickers(design, null), ...scene.stickers] : null);
	const extras = $derived(
		[
			scene.voice ? `🎙️ Voice note` : '',
			scene.photos?.length ? `📷 ${scene.photos.length === 1 ? 'A photo' : `${scene.photos.length} photos`}` : '',
			scene.music ? `🎵 ${getTrack(scene.music)?.title ?? 'Music'}` : ''
		].filter(Boolean)
	);
	const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

	const DURATION: Record<Phase, number> = {
		sealed: 1300,
		opening: 1500,
		letter: 5200,
		leaving: 650
	};
	const NEXT: Record<Phase, Phase> = {
		sealed: 'opening',
		opening: 'letter',
		letter: 'leaving',
		leaving: 'sealed'
	};

	$effect(() => {
		if (reduce || paused || !visible) return;
		const p = phase;
		const t = setTimeout(() => {
			if (p === 'leaving') index = (index + 1) % scenes.length;
			phase = NEXT[p];
		}, DURATION[p]);
		return () => clearTimeout(t);
	});

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduce = mq.matches;
		const onMq = () => (reduce = mq.matches);
		mq.addEventListener('change', onMq);
		const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.15 });
		io.observe(stage);
		const onVis = () => (visible = document.visibilityState === 'visible');
		document.addEventListener('visibilitychange', onVis);
		// Start the first loop from a sealed envelope after the page has settled.
		if (!reduce) {
			const t = setTimeout(() => (phase = 'leaving'), 2600);
			return () => {
				clearTimeout(t);
				mq.removeEventListener('change', onMq);
				io.disconnect();
				document.removeEventListener('visibilitychange', onVis);
			};
		}
		return () => {
			mq.removeEventListener('change', onMq);
			io.disconnect();
			document.removeEventListener('visibilitychange', onVis);
		};
	});

	function show(i: number) {
		if (i === index) return;
		index = i;
		phase = reduce ? 'letter' : 'sealed';
	}
</script>

<div
	bind:this={stage}
	class="stage"
	data-phase={phase}
	role="group"
	aria-roledescription="carousel"
	aria-label="Example letters"
	onpointerenter={() => (paused = true)}
	onpointerleave={() => (paused = false)}
	onfocusin={() => (paused = true)}
	onfocusout={() => (paused = false)}
>
	<div
		class="glow"
		style="--c1:{design.envelope.body};--c2:{design.paper.accent}"
		aria-hidden="true"
	></div>
	{#key index}
		<div class="env-wrap" aria-hidden="true">
			<DesignedEnvelope
				{design}
				recipient={scene.recipient}
				sender={scene.sender}
				opening={phase !== 'sealed'}
			/>
		</div>
		<div class="paper-wrap" data-design={design.id}>
			<DesignedPaper
				{design}
				greeting={scene.greeting}
				body={scene.body}
				closing={scene.closing}
				sender={scene.sender}
				{stickers}
				minHeight="100%"
				label="Example {scene.label.toLowerCase()} letter to {scene.recipient}"
			/>
			{#if scene.photos?.[0]}
				<div class="tucked" aria-hidden="true">
					<PhotoFrame src={scene.photos[0].url} w={scene.photos[0].w} h={scene.photos[0].h} meta={scene.photos[0]} size="sm" alt="" />
				</div>
			{/if}
			{#if scene.voice}
				<div class="vn" aria-hidden="true">
					<span class="play">▶</span>
					<span class="wave">{#each Array(14) as _, i (i)}<i style="--h:{30 + ((i * 37) % 70)}%"></i>{/each}</span>
					<span class="t">{fmt(scene.voice.seconds)}</span>
				</div>
			{/if}
		</div>
	{/key}
</div>

<div class="mt-1 flex flex-col items-center gap-3">
	<div class="flex flex-wrap justify-center gap-1.5" role="tablist" aria-label="Choose an example">
		{#each scenes as s, i (s.design)}
			<button
				type="button"
				role="tab"
				aria-selected={i === index}
				class={['tab', { on: i === index }]}
				onclick={() => show(i)}
			>
				<span aria-hidden="true">{s.emoji}</span>
				<span class="lbl">{s.label}</span>
				{#if i === index && !reduce && !paused && phase === 'letter'}
					<span class="bar" aria-hidden="true" style="--d:{DURATION.letter}ms"></span>
				{/if}
			</button>
		{/each}
	</div>
	{#if extras.length}
		<p class="extras">Tucked inside: {extras.join(' · ')}</p>
	{/if}
	<a
		href="/write?occasion={scene.occasion}&design={scene.design}"
		class="text-wax hover:text-wax-deep text-sm font-medium underline-offset-4 hover:underline"
	>
		Write one like this <span aria-hidden="true">→</span>
	</a>
</div>

<style>
	.stage {
		--pw: 316px;
		--ph: 420px;
		position: relative;
		width: 100%;
		max-width: 400px;
		height: calc(var(--ph) + 118px);
		margin-inline: auto;
		isolation: isolate;
	}
	@media (min-width: 768px) {
		.stage {
			--pw: 344px;
			--ph: 452px;
			max-width: 460px;
		}
	}
	.glow {
		position: absolute;
		inset: 4% -6% 0;
		z-index: -1;
		border-radius: 50%;
		background:
			radial-gradient(closest-side, color-mix(in srgb, var(--c1) 70%, transparent), transparent),
			radial-gradient(
				40% 40% at 70% 30%,
				color-mix(in srgb, var(--c2) 22%, transparent),
				transparent
			);
		filter: blur(28px);
		opacity: 0.85;
		transition: background 1s ease;
	}

	.env-wrap {
		position: absolute;
		left: 50%;
		top: calc(var(--ph) * 0.36);
		translate: -50% 0;
		transition:
			top 0.9s cubic-bezier(0.2, 0.8, 0.2, 1),
			transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 0.5s ease;
		transform-origin: 50% 100%;
		animation: env-in 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.env-wrap :global(.envelope) {
		--w: min(78vw, 300px);
	}
	.paper-wrap {
		position: absolute;
		left: 50%;
		top: 0;
		width: var(--pw);
		height: var(--ph);
		translate: -50% 0;
		z-index: 2;
		transition:
			transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 0.6s ease,
			filter 0.6s ease;
		transform-origin: 50% 100%;
		filter: drop-shadow(0 24px 30px rgba(60, 35, 15, 0.2));
	}
	.paper-wrap :global(.dl-paper) {
		height: 100%;
	}

	/* sealed: envelope centred, letter tucked inside */
	[data-phase='sealed'] .paper-wrap,
	[data-phase='opening'] .paper-wrap {
		transform: translateY(180px) scale(0.6);
		opacity: 0;
	}
	[data-phase='opening'] .paper-wrap {
		transition-delay: 0s;
	}
	/* letter out: envelope drops behind, peeking under the paper */
	[data-phase='letter'] .env-wrap,
	[data-phase='leaving'] .env-wrap {
		top: calc(var(--ph) - 108px);
		transform: rotate(-4deg) scale(0.9);
	}
	[data-phase='leaving'] .paper-wrap {
		transform: translateY(-14px) scale(0.98);
		opacity: 0;
		filter: blur(4px);
	}
	[data-phase='leaving'] .env-wrap {
		opacity: 0;
	}

	@keyframes env-in {
		from {
			opacity: 0;
			transform: translateY(16px) scale(0.96);
		}
	}
	[data-phase='letter'] .env-wrap {
		animation: none;
	}

	.tab {
		position: relative;
		overflow: hidden;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 36px;
		padding: 0 12px;
		border-radius: 999px;
		font-size: 13px;
		font-weight: 500;
		color: var(--color-ink-soft);
		background: rgb(255 255 255 / 0.5);
		border: 1px solid var(--color-line);
		transition:
			background 0.2s,
			color 0.2s,
			border-color 0.2s;
	}
	@media (max-width: 639px) {
		.tab:not(.on) {
			padding: 0 10px;
		}
		.tab:not(.on) .lbl {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
	.tab:hover {
		background: #fff;
	}
	.tab.on {
		color: var(--color-ink);
		background: #fff;
		border-color: color-mix(in srgb, var(--color-wax) 40%, var(--color-line));
		box-shadow: 0 4px 14px -8px rgb(120 60 30 / 0.45);
	}
	.bar {
		position: absolute;
		left: 0;
		bottom: 0;
		height: 2px;
		width: 100%;
		background: var(--color-wax);
		transform-origin: left;
		animation: grow var(--d) linear both;
	}
	@keyframes grow {
		from {
			transform: scaleX(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.env-wrap,
		.paper-wrap {
			transition: opacity 0.2s ease !important;
		}
	}
	.tucked {
		position: absolute;
		right: -14px;
		bottom: 46px;
		width: 104px;
		z-index: 3;
		filter: drop-shadow(0 10px 14px rgba(40, 20, 5, 0.25));
		animation: tuck 0.7s 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.tucked :global(figure) {
		width: 100%;
		margin: 0;
	}
	.vn {
		position: absolute;
		left: -10px;
		bottom: 22px;
		z-index: 3;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 7px 12px 7px 7px;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.94);
		box-shadow: 0 10px 24px -8px rgba(40, 20, 5, 0.35);
		font: 600 12px/1 system-ui, sans-serif;
		color: #4a3426;
		animation: tuck 0.6s 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.vn .play {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		background: var(--color-wax, #b0473a);
		color: #fff;
		font-size: 10px;
		padding-left: 2px;
	}
	.vn .wave {
		display: flex;
		align-items: center;
		gap: 2px;
		height: 18px;
	}
	.vn .wave i {
		width: 3px;
		height: var(--h);
		border-radius: 2px;
		background: currentColor;
		opacity: 0.55;
	}
	@keyframes tuck {
		from {
			opacity: 0;
			transform: translateY(10px) scale(0.9);
		}
	}
	.extras {
		font-size: 13px;
		color: var(--color-ink-soft, #6b5a4e);
		text-align: center;
		margin: 0;
	}
	@media (min-width: 768px) {
		.tucked {
			right: -46px;
			width: 124px;
		}
		.vn {
			left: -40px;
		}
	}
</style>
