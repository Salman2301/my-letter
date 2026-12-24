<script lang="ts">
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import { thumbUrl } from '$lib/designs/render';
	import { getOccasion } from '$lib/occasions';

	let { data } = $props();
</script>

<svelte:head>
	<title>Open letters · my letter</title>
	<meta name="description" content="Letters people chose to share with the world: thank-yous, farewells, love notes and more." />
</svelte:head>

<SiteHeader />

<main class="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
	<h1 class="font-display mt-2 text-4xl font-semibold sm:text-5xl">Open letters</h1>
	<p class="text-ink-soft mt-2 mb-8 max-w-xl">Letters people chose to share with the world. Read one, leave a kind note, or write your own.</p>

	{#if data.letters.length}
		<ul class="grid">
			{#each data.letters as l (l.slug)}
				<li>
					<a href="/l/{l.slug}" class="item">
						<img src={thumbUrl(l.design)} alt="" width="120" height="197" loading="lazy" />
						<div>
							<p class="occ">{getOccasion(l.occasion).emoji} {getOccasion(l.occasion).name}</p>
							<h2>To {l.recipient}</h2>
							<p class="ex">{l.excerpt}{l.excerpt.length >= 220 ? '…' : ''}</p>
							{#if l.sender}<p class="by">— {l.sender}</p>{/if}
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<div class="empty">
			<p>No open letters yet. Be the first: choose “Open letter” when you seal yours.</p>
			<a href="/write" class="btn-primary">Write an open letter</a>
		</div>
	{/if}
</main>

<style>
	.grid {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
		gap: 14px;
	}
	.item {
		display: flex;
		gap: 14px;
		padding: 14px;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.7);
		border: 1px solid var(--color-line);
		height: 100%;
	}
	.item img {
		width: 90px;
		height: auto;
		aspect-ratio: 390/640;
		object-fit: cover;
		border-radius: 10px;
		flex: none;
		align-self: flex-start;
	}
	.item > div {
		min-width: 0;
	}
	.occ {
		font-size: 12.5px;
		color: var(--color-ink-faint);
		margin: 0;
	}
	h2 {
		font-family: var(--font-display);
		font-size: 24px;
		font-weight: 600;
		margin: 2px 0 4px;
	}
	.ex {
		font-family: var(--font-serif);
		font-size: 15px;
		line-height: 1.55;
		color: var(--color-ink-soft);
		margin: 0;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.by {
		font-family: var(--font-hand);
		font-size: 22px;
		margin: 6px 0 0;
	}
	.empty {
		text-align: center;
		padding: 40px 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		color: var(--color-ink-soft);
	}
</style>
