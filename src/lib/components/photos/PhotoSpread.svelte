<script lang="ts">
	import type { PhotoView } from '$lib/photos';
	import PhotoFrame from './PhotoFrame.svelte';

	/** The photos tucked into a letter: laid out like prints on the paper; tap one to see it large. */
	let {
		photos,
		sender = null,
		onselect
	}: { photos: PhotoView[]; sender?: string | null; /** if set, tapping a photo calls this instead of enlarging it */ onselect?: (i: number) => void } = $props();

	let dialog = $state<HTMLDialogElement>();
	let current = $state(0);
	const shown = $derived(photos[current]);

	function show(i: number) {
		current = i;
		dialog?.showModal();
	}
	function step(d: number) {
		current = (current + d + photos.length) % photos.length;
	}
	const alt = (p: PhotoView, i: number) => p.caption || `Photo ${i + 1}${sender ? ` from ${sender}` : ''}`;
</script>

{#if photos.length}
	<div class="spread n{photos.length}" aria-label="Photos">
		{#each photos as p, i (p.url)}
			<button type="button" class="print" style:--i={i} onclick={() => (onselect ? onselect(i) : show(i))} aria-label={onselect ? `Photo ${i + 1} on the letter: tap to change it` : `View ${alt(p, i)} larger`}>
				<PhotoFrame src={p.url} w={p.w} h={p.h} meta={p} size={photos.length === 1 ? 'lg' : 'md'} alt={alt(p, i)} />
			</button>
		{/each}
	</div>

	<dialog
		bind:this={dialog}
		class="lightbox"
		aria-label="Photo viewer"
		onclick={(e) => e.target === dialog && dialog?.close()}
		onkeydown={(e) => {
			if (e.key === 'ArrowRight') step(1);
			if (e.key === 'ArrowLeft') step(-1);
		}}
	>
		{#if shown}
			<div class="stage">
				<PhotoFrame src={shown.url} w={shown.w} h={shown.h} meta={{ ...shown, rotate: 0 }} size="lg" alt={alt(shown, current)} />
			</div>
		{/if}
		<div class="bar">
			{#if photos.length > 1}
				<button type="button" onclick={() => step(-1)} aria-label="Previous photo">‹</button>
				<span>{current + 1} / {photos.length}</span>
				<button type="button" onclick={() => step(1)} aria-label="Next photo">›</button>
			{/if}
			<button type="button" class="close" onclick={() => dialog?.close()}>Close</button>
		</div>
	</dialog>
{/if}

<style>
	.spread {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: flex-start;
		gap: 10px 4px;
		margin: 26px auto 6px;
		position: relative;
		z-index: 4;
	}
	.print {
		all: unset;
		cursor: zoom-in;
		flex: 0 1 auto;
		border-radius: 4px;
		transition: transform 0.25s ease;
	}
	.n2 .print,
	.n3 .print {
		width: min(46%, 220px);
	}
	.n3 .print:nth-child(2) {
		margin-top: 18px;
	}
	.n1 .print {
		width: min(80%, 320px);
	}
	.print:hover {
		transform: translateY(-3px) scale(1.02);
	}
	.print:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 6px;
	}
	.print :global(figure) {
		width: 100%;
		margin: 0;
	}
	.lightbox {
		border: 0;
		padding: 0;
		background: transparent;
		max-width: 100vw;
		max-height: 100dvh;
		width: 100vw;
		height: 100dvh;
		color: #fff;
	}
	.lightbox::backdrop {
		background: rgb(10 8 6 / 0.82);
		backdrop-filter: blur(4px);
	}
	.lightbox[open] {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 16px;
	}
	.stage {
		width: min(92vw, 560px);
		max-height: 78dvh;
		display: flex;
		justify-content: center;
	}
	.stage :global(figure) {
		width: 100%;
		margin: 0;
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 14px;
		font: 500 15px/1 system-ui, sans-serif;
	}
	.bar button {
		background: rgb(255 255 255 / 0.14);
		color: #fff;
		border: 0;
		border-radius: 999px;
		min-width: 44px;
		height: 44px;
		font-size: 22px;
		cursor: pointer;
	}
	.bar .close {
		font-size: 15px;
		padding: 0 18px;
	}
</style>
