<script lang="ts">
	// Background music on the reader's letter page: a small floating pill with equalizer bars, the
	// track title, play/pause and a "♪ credits" disclosure (CC-BY requires attribution). Plays softly
	// (fade in to ~0.35), loops. Browsers only allow sound after a user gesture, so call play() from
	// the "Open your letter" tap, or mount with autoplayAfterGesture right after it. A blocked play
	// fails silently and leaves the pill paused.
	import { onDestroy, onMount } from 'svelte';
	import { creditFor, getTrack, musicUrl } from '$lib/music';

	let {
		trackId,
		autoplayAfterGesture = false
	}: { trackId: string; autoplayAfterGesture?: boolean } = $props();

	const VOLUME = 0.35;
	const FADE_IN_MS = 2000;
	const FADE_OUT_MS = 300;

	const track = $derived(getTrack(trackId));
	const uid = $props.id();

	let audio = $state<HTMLAudioElement>();
	let playing = $state(false);
	let creditsOpen = $state(false);
	let fadeFrame = 0;

	function fadeTo(target: number, ms: number, done?: () => void) {
		if (!audio) return;
		cancelAnimationFrame(fadeFrame);
		const el = audio;
		const from = el.volume;
		const start = performance.now();
		const step = (now: number) => {
			const k = Math.min(1, (now - start) / ms);
			try {
				el.volume = from + (target - from) * k;
			} catch {
				/* volume is read-only on iOS */
			}
			if (k < 1) fadeFrame = requestAnimationFrame(step);
			else done?.();
		};
		fadeFrame = requestAnimationFrame(step);
	}

	/** Starts (or resumes) playback with a fade-in. Never throws; resolves false if blocked. */
	export async function play(): Promise<boolean> {
		if (!audio || !track) return false;
		cancelAnimationFrame(fadeFrame);
		try {
			audio.volume = 0;
		} catch {
			/* iOS */
		}
		try {
			await audio.play();
			fadeTo(VOLUME, FADE_IN_MS);
			return true;
		} catch {
			playing = false;
			return false;
		}
	}

	export function pause() {
		if (!audio || audio.paused) return;
		const el = audio;
		fadeTo(0, FADE_OUT_MS, () => el.pause());
		playing = false;
	}

	function toggle() {
		if (playing) pause();
		else play();
	}

	onMount(() => {
		if (autoplayAfterGesture) play();
	});

	onDestroy(() => {
		cancelAnimationFrame(fadeFrame);
		audio?.pause();
	});

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && creditsOpen) creditsOpen = false;
	}
</script>

<svelte:window {onkeydown} />

{#if track}
	<audio
		bind:this={audio}
		src={musicUrl(track.id)}
		loop
		preload="auto"
		onplay={() => (playing = true)}
		onpause={() => (playing = false)}
	></audio>

	<div class="dock">
		{#if creditsOpen}
			<div id="credits-{uid}" class="credits" role="note">
				<p class="text-ink mb-1 font-medium">♪ {track.title}</p>
				<p class="break-words">{creditFor(track)}</p>
			</div>
		{/if}
		<div class="pill">
			<button
				type="button"
				class="toggle"
				aria-label={playing ? `Pause music: ${track.title}` : `Play music: ${track.title}`}
				onclick={toggle}
			>
				{#if playing}
					<svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
						<rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" />
						<rect x="13.7" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" />
					</svg>
				{:else}
					<svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
						<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
					</svg>
				{/if}
			</button>
			<span class={['bars', { live: playing }]} aria-hidden="true">
				<i></i><i></i><i></i><i></i>
			</span>
			<span class="title" title={track.title}>{track.title}</span>
			<button
				type="button"
				class="credit-btn"
				aria-expanded={creditsOpen}
				aria-controls="credits-{uid}"
				onclick={() => (creditsOpen = !creditsOpen)}
			>
				♪ credits
			</button>
		</div>
	</div>
{/if}

<style>
	.dock {
		position: fixed;
		z-index: 40;
		left: 50%;
		bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		width: max-content;
		max-width: calc(100vw - 2rem);
	}
	.pill {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		max-width: 100%;
		padding: 0.3rem 0.4rem 0.3rem 0.3rem;
		border: 1px solid var(--color-line);
		border-radius: 999px;
		background: rgb(255 255 255 / 0.82);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		box-shadow: 0 8px 24px -10px rgb(43 38 34 / 0.35);
		color: var(--color-ink);
	}
	.toggle {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 999px;
		background: var(--color-wax);
		color: #fff;
		transition: background-color 0.15s;
	}
	.toggle:hover {
		background: var(--color-wax-deep);
	}
	.title {
		min-width: 0;
		max-width: 11rem;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		font-size: 13.5px;
		font-weight: 500;
	}
	.credit-btn {
		flex: none;
		min-height: 2.25rem;
		padding: 0 0.6rem;
		border-radius: 999px;
		font-size: 12px;
		color: var(--color-ink-soft);
		white-space: nowrap;
	}
	.credit-btn:hover,
	.credit-btn[aria-expanded='true'] {
		background: var(--color-cream);
		color: var(--color-ink);
	}
	.credits {
		max-width: min(22rem, calc(100vw - 2rem));
		padding: 0.7rem 0.85rem;
		border: 1px solid var(--color-line);
		border-radius: 0.9rem;
		background: rgb(255 255 255 / 0.95);
		box-shadow: 0 8px 24px -12px rgb(43 38 34 / 0.35);
		font-size: 12px;
		line-height: 1.45;
		color: var(--color-ink-soft);
	}

	/* equalizer */
	.bars {
		display: flex;
		flex: none;
		align-items: flex-end;
		gap: 2px;
		height: 14px;
	}
	.bars i {
		display: block;
		width: 3px;
		height: 4px;
		border-radius: 2px;
		background: var(--color-wax);
		transition: height 0.3s;
	}
	.bars.live i {
		animation: eq 1s ease-in-out infinite;
	}
	.bars.live i:nth-child(2) {
		animation-delay: -0.35s;
		animation-duration: 0.85s;
	}
	.bars.live i:nth-child(3) {
		animation-delay: -0.6s;
		animation-duration: 1.15s;
	}
	.bars.live i:nth-child(4) {
		animation-delay: -0.2s;
		animation-duration: 0.95s;
	}
	@keyframes eq {
		0%,
		100% {
			height: 4px;
		}
		50% {
			height: 14px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bars.live i {
			animation: none;
		}
		.bars.live i:nth-child(1) {
			height: 8px;
		}
		.bars.live i:nth-child(2) {
			height: 13px;
		}
		.bars.live i:nth-child(3) {
			height: 6px;
		}
		.bars.live i:nth-child(4) {
			height: 10px;
		}
	}
</style>
