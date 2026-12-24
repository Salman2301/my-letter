<script lang="ts">
	// Background-music picker for the letter editor. A native radio group ("No music" + tracks
	// suggested for the occasion, with the rest of the library under "More"), each track with a
	// small preview button. Only one preview plays at a time; it stops when the picker unmounts.
	import { onDestroy } from 'svelte';
	import { GROUPS, TRACKS, formatDuration, musicUrl, tracksFor, type Track } from '$lib/music';

	let { occasion, value = $bindable(null) }: { occasion: string; value: string | null } = $props();

	const uid = $props.id();
	const name = `music-${uid}`;

	const suggested = $derived(tracksFor(occasion));
	const others = $derived.by(() => {
		const shown = new Set(suggested.map((t) => t.id));
		return GROUPS.map((g) => ({
			...g,
			tracks: TRACKS.filter((t) => t.group === g.id && !shown.has(t.id))
		})).filter((g) => g.tracks.length);
	});

	// Open "More" when the chosen track isn't among the suggestions (e.g. the occasion changed).
	let moreOpen = $state(false);
	$effect(() => {
		if (value && !suggested.some((t) => t.id === value)) moreOpen = true;
	});

	// ---- preview ----
	let audio: HTMLAudioElement | null = null;
	let previewId = $state<string | null>(null);
	let loading = $state(false);

	function stopPreview() {
		audio?.pause();
		previewId = null;
		loading = false;
	}

	function togglePreview(t: Track) {
		if (previewId === t.id) return stopPreview();
		if (!audio) {
			audio = new Audio();
			audio.preload = 'none';
			audio.volume = 0.6;
			audio.addEventListener('playing', () => (loading = false));
			audio.addEventListener('ended', () => (previewId = null));
			audio.addEventListener('error', () => stopPreview());
		}
		audio.pause();
		audio.src = musicUrl(t.id);
		previewId = t.id;
		loading = true;
		audio.play().catch(() => {
			if (previewId === t.id) stopPreview();
		});
	}

	onDestroy(() => {
		if (audio) {
			audio.pause();
			audio.removeAttribute('src');
			audio.load();
			audio = null;
		}
	});
</script>

{#snippet row(t: Track)}
	<div class={['row', { checked: value === t.id }]}>
		<label class="pick">
			<input type="radio" {name} value={t.id} bind:group={value} class="sr-only" />
			<span class="dot" aria-hidden="true"></span>
			<span class="min-w-0 flex-1">
				<span class="text-ink block truncate text-[15px]">{t.title}</span>
				<span class="text-ink-faint block truncate text-[12.5px]">
					{formatDuration(t.seconds)} · {t.artist.split(/[;(]/)[0].trim()}
				</span>
			</span>
		</label>
		<button
			type="button"
			class={['preview', { on: previewId === t.id }]}
			aria-pressed={previewId === t.id}
			aria-label={previewId === t.id ? `Stop preview of ${t.title}` : `Preview ${t.title}`}
			onclick={() => togglePreview(t)}
		>
			{#if previewId === t.id && loading}
				<svg viewBox="0 0 24 24" class="size-4 animate-spin" aria-hidden="true">
					<circle
						cx="12"
						cy="12"
						r="8"
						fill="none"
						stroke="currentColor"
						stroke-width="2.5"
						stroke-dasharray="36 50"
					/>
				</svg>
			{:else if previewId === t.id}
				<svg viewBox="0 0 24 24" class="size-3.5" aria-hidden="true">
					<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
				</svg>
			{:else}
				<svg viewBox="0 0 24 24" class="size-4" aria-hidden="true">
					<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
				</svg>
			{/if}
		</button>
	</div>
{/snippet}

<div class="picker" role="radiogroup" aria-label="Background music">
	<div class={['row', { checked: value === null }]}>
		<label class="pick">
			<input type="radio" {name} value={null} bind:group={value} class="sr-only" />
			<span class="dot" aria-hidden="true"></span>
			<span class="text-ink flex-1 text-[15px]">No music</span>
		</label>
	</div>

	<p class="text-ink-faint mt-3 mb-1 px-1 text-[12px] font-medium tracking-wide uppercase">
		Suggested
	</p>
	{#each suggested as t (t.id)}
		{@render row(t)}
	{/each}

	<button
		type="button"
		class="more"
		aria-expanded={moreOpen}
		onclick={() => (moreOpen = !moreOpen)}
	>
		<span>{moreOpen ? 'Fewer tracks' : `More tracks (${TRACKS.length - suggested.length})`}</span>
		<svg
			viewBox="0 0 24 24"
			class={['size-4 transition-transform', { 'rotate-180': moreOpen }]}
			aria-hidden="true"
		>
			<path
				d="m6 9 6 6 6-6"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</button>

	{#if moreOpen}
		{#each others as g (g.id)}
			<div role="group" aria-label={g.label}>
				<p class="text-ink-faint mt-3 mb-1 px-1 text-[12px] font-medium tracking-wide uppercase">
					{g.label}
				</p>
				{#each g.tracks as t (t.id)}
					{@render row(t)}
				{/each}
			</div>
		{/each}
	{/if}
</div>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		border: 1px solid transparent;
		border-radius: 0.9rem;
		background: rgb(255 255 255 / 0.5);
		transition:
			background-color 0.15s,
			border-color 0.15s;
	}
	.row:hover {
		background: rgb(255 255 255 / 0.85);
	}
	.row.checked {
		border-color: color-mix(in srgb, var(--color-wax) 45%, transparent);
		background: #fff;
	}
	.pick {
		display: flex;
		min-width: 0;
		min-height: 3.25rem;
		flex: 1;
		cursor: pointer;
		align-items: center;
		gap: 0.75rem;
		padding: 0.5rem 0.25rem 0.5rem 0.85rem;
		border-radius: 0.9rem;
	}
	.pick:has(:focus-visible) {
		outline: 2px solid var(--color-wax);
		outline-offset: 2px;
	}
	.dot {
		flex: none;
		width: 1.1rem;
		height: 1.1rem;
		border-radius: 999px;
		border: 1.5px solid var(--color-ink-faint);
		transition:
			border-color 0.15s,
			box-shadow 0.15s;
	}
	.checked .dot {
		border-color: var(--color-wax);
		box-shadow:
			inset 0 0 0 3.5px #fff,
			inset 0 0 0 10px var(--color-wax);
	}
	.preview {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		margin-right: 0.4rem;
		border-radius: 999px;
		color: var(--color-ink-soft);
		background: var(--color-cream);
		transition:
			background-color 0.15s,
			color 0.15s;
	}
	.preview:hover {
		background: var(--color-cream-deep);
		color: var(--color-ink);
	}
	.preview.on {
		background: var(--color-wax);
		color: #fff;
	}
	.more {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.35rem;
		min-height: 2.75rem;
		margin-top: 0.35rem;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 500;
		color: var(--color-wax-deep);
	}
	.more:hover {
		background: rgb(255 255 255 / 0.6);
	}
</style>
