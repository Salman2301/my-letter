<script lang="ts">
	import { DESIGN_INDEX, designsFor, thumbUrl, type DesignSummary } from '$lib/designs/render';
	import { OCCASION_LIST, getOccasion } from '$lib/occasions';
	import Sheet from './Sheet.svelte';

	interface Props {
		occasion: string;
		value: string;
		onpick: (id: string) => void;
	}
	let { occasion, value, onpick }: Props = $props();

	let all = $state(false);
	let filter = $state<string>('');
	let query = $state('');

	const suggested = $derived(designsFor(occasion).slice(0, 18));
	// Keep the chosen design visible in the strip even when it belongs to another occasion.
	const strip = $derived(
		suggested.some((d) => d.id === value)
			? suggested
			: [DESIGN_INDEX.find((d) => d.id === value), ...suggested].filter((d): d is DesignSummary => !!d)
	);
	const occasionsWithDesigns = OCCASION_LIST.filter((o) => DESIGN_INDEX.some((d) => d.occasions[0] === o.id));

	const listed = $derived.by(() => {
		const q = query.trim().toLowerCase();
		let list = filter ? designsFor(filter) : DESIGN_INDEX;
		if (q)
			list = list.filter(
				(d) => d.name.toLowerCase().includes(q) || d.mood.includes(q) || d.occasions.some((o) => o.includes(q))
			);
		return list;
	});

	function choose(id: string) {
		onpick(id);
		all = false;
	}
	$effect(() => {
		if (all) filter = occasion;
	});
</script>

<div class="picker">
	<div class="head">
		<span class="label">Stationery</span>
		<button type="button" class="more" onclick={() => (all = true)}>All {DESIGN_INDEX.length} designs →</button>
	</div>
	<div class="strip" role="radiogroup" aria-label="Choose a design">
		{#each strip as d (d.id)}
			<button
				type="button"
				role="radio"
				aria-checked={d.id === value}
				aria-label={d.name}
				class={['tile', { on: d.id === value }]}
				onclick={() => onpick(d.id)}
			>
				<img src={thumbUrl(d.id)} alt="" width="78" height="128" loading="lazy" decoding="async" />
				<span>{d.name}</span>
			</button>
		{/each}
	</div>
</div>

<Sheet bind:open={all} title="Choose your stationery">
	<div class="filters">
		<input class="field search" type="search" placeholder="Search designs (gold, floral, night…)" bind:value={query} aria-label="Search designs" />
		<div class="chips" role="group" aria-label="Filter by occasion">
			<button type="button" class={['chip', { on: !filter }]} onclick={() => (filter = '')}>All</button>
			{#each occasionsWithDesigns as o (o.id)}
				<button type="button" class={['chip', { on: filter === o.id }]} onclick={() => (filter = o.id)}>{o.emoji} {o.name}</button>
			{/each}
		</div>
	</div>
	<p class="count">{listed.length} designs{filter ? ` for ${getOccasion(filter).name}` : ''}</p>
	<div class="grid">
		{#each listed as d (d.id)}
			<button type="button" class={['card', { on: d.id === value }]} onclick={() => choose(d.id)} aria-pressed={d.id === value}>
				<img src={thumbUrl(d.id)} alt="" width="195" height="320" loading="lazy" decoding="async" />
				<span>{d.name}</span>
			</button>
		{/each}
	</div>
</Sheet>

<style>
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-bottom: 8px;
	}
	.label {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-ink-faint);
	}
	.more {
		font-size: 14px;
		color: var(--color-wax-deep);
		font-weight: 500;
	}
	.strip {
		display: flex;
		gap: 10px;
		overflow-x: auto;
		scroll-snap-type: x proximity;
		padding: 4px 2px 10px;
		margin: 0 -2px;
		scrollbar-width: none;
	}
	.strip::-webkit-scrollbar {
		display: none;
	}
	.tile {
		flex: none;
		width: 78px;
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		gap: 5px;
		text-align: left;
	}
	.tile img,
	.card img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 390 / 640;
		object-fit: cover;
		border-radius: 10px;
		box-shadow: 0 4px 12px -6px rgba(40, 25, 10, 0.35);
		outline: 2px solid transparent;
		outline-offset: 2px;
		transition: outline-color 0.15s, transform 0.15s;
		background: var(--color-cream-deep);
	}
	.tile span,
	.card span {
		font-size: 11.5px;
		line-height: 1.2;
		color: var(--color-ink-soft);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.on img {
		outline-color: var(--color-wax);
		transform: translateY(-2px);
	}
	.filters {
		position: sticky;
		top: -14px;
		background: var(--color-cream);
		padding: 2px 0 8px;
		z-index: 1;
	}
	.search {
		margin-bottom: 10px;
	}
	.chips {
		display: flex;
		gap: 6px;
		overflow-x: auto;
		scrollbar-width: none;
		padding-bottom: 2px;
	}
	.chip {
		flex: none;
		font-size: 13px;
		padding: 6px 11px;
		border-radius: 99px;
		border: 1px solid var(--color-line);
		background: rgba(255, 255, 255, 0.6);
		white-space: nowrap;
	}
	.chip.on {
		background: var(--color-ink);
		color: #fff;
		border-color: var(--color-ink);
	}
	.count {
		font-size: 13px;
		color: var(--color-ink-faint);
		margin: 6px 0 10px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
		gap: 14px 10px;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 6px;
		text-align: left;
	}
</style>
