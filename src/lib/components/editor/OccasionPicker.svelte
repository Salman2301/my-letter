<script lang="ts">
	import { GROUPS, OCCASION_LIST, getOccasion } from '$lib/occasions';
	import Sheet from './Sheet.svelte';

	let { value, onpick }: { value: string; onpick: (id: string) => void } = $props();
	let open = $state(false);
	let query = $state('');
	const current = $derived(getOccasion(value));
	const matches = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return null;
		return OCCASION_LIST.filter(
			(o) => o.name.toLowerCase().includes(q) || o.keywords.some((k) => k.toLowerCase().includes(q)) || o.blurb.toLowerCase().includes(q)
		);
	});
	function choose(id: string) {
		onpick(id);
		open = false;
		query = '';
	}
</script>

<button type="button" class="current" onclick={() => (open = true)} aria-haspopup="dialog">
	<span class="emoji" aria-hidden="true">{current.emoji}</span>
	<span class="txt"><small>Occasion</small>{current.name}</span>
	<span class="change">Change</span>
</button>

{#snippet item(o: (typeof OCCASION_LIST)[number])}
	<button type="button" class={['occ', { on: o.id === value }]} onclick={() => choose(o.id)} aria-pressed={o.id === value}>
		<span class="emoji" aria-hidden="true">{o.emoji}</span>
		<span class="name">{o.name}</span>
	</button>
{/snippet}

<Sheet bind:open title="What’s the occasion?">
	<input class="field" type="search" placeholder="Search: housewarming, Diwali, sorry…" bind:value={query} aria-label="Search occasions" />
	{#if matches}
		<div class="list">
			{#each matches as o (o.id)}{@render item(o)}{:else}<p class="none">No match. Try “Thinking of you”.</p>{/each}
		</div>
	{:else}
		{#each GROUPS as g (g.id)}
			<section>
				<h3>{g.name}</h3>
				<div class="list">
					{#each OCCASION_LIST.filter((o) => o.group === g.id) as o (o.id)}{@render item(o)}{/each}
				</div>
			</section>
		{/each}
	{/if}
</Sheet>

<style>
	.current {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 10px 14px;
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.7);
		border: 1px solid var(--color-line);
		text-align: left;
	}
	.current .emoji {
		font-size: 26px;
	}
	.txt {
		flex: 1;
		display: flex;
		flex-direction: column;
		font-weight: 600;
		font-size: 16px;
		line-height: 1.2;
	}
	.txt small {
		font-size: 11.5px;
		font-weight: 500;
		color: var(--color-ink-faint);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.change {
		font-size: 14px;
		color: var(--color-wax-deep);
		font-weight: 500;
	}
	section {
		margin-top: 16px;
	}
	h3 {
		font-size: 12.5px;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-ink-faint);
		margin: 0 0 8px;
	}
	.list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 8px;
		margin-top: 10px;
	}
	section .list {
		margin-top: 0;
	}
	.occ {
		display: flex;
		align-items: center;
		gap: 9px;
		padding: 10px 12px;
		border-radius: 14px;
		background: rgba(255, 255, 255, 0.7);
		border: 1px solid var(--color-line);
		text-align: left;
		font-size: 14.5px;
		line-height: 1.2;
	}
	.occ .emoji {
		font-size: 20px;
	}
	.occ.on {
		border-color: var(--color-wax);
		background: #fff;
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-wax) 15%, transparent);
	}
	.none {
		color: var(--color-ink-faint);
	}
</style>
