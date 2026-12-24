<script lang="ts">
	import { GROUPS, OCCASION_LIST, type OccasionGroup } from '$lib/occasions';

	let group = $state<OccasionGroup>('feelings');
	let query = $state('');

	const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ’']/g, '');

	const results = $derived.by(() => {
		const q = norm(query.trim());
		if (!q) return OCCASION_LIST.filter((o) => o.group === group);
		return OCCASION_LIST.filter((o) =>
			[o.name, o.blurb, ...o.keywords].some((t) => norm(t).includes(q))
		);
	});
	const active = $derived(GROUPS.find((g) => g.id === group)!);
</script>

<div class="picker">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div class="tabs -mx-4 px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Occasion groups">
			{#each GROUPS as g (g.id)}
				<button
					type="button"
					role="tab"
					aria-selected={!query && g.id === group}
					class={['gtab', { on: !query && g.id === group }]}
					onclick={() => ((group = g.id), (query = ''))}
				>
					{g.name}
				</button>
			{/each}
		</div>
		<label class="search">
			<span class="sr-only">Search occasions</span>
			<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
				<circle cx="9" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="1.8" /><path
					d="m13.5 13.5 4 4"
					stroke="currentColor"
					stroke-width="1.8"
					stroke-linecap="round"
				/>
			</svg>
			<input type="search" placeholder="Search: wedding, Diwali, sorry…" bind:value={query} />
		</label>
	</div>

	<p class="text-ink-faint mt-4 min-h-5 text-sm" aria-live="polite">
		{#if query.trim()}
			{results.length
				? `${results.length} ${results.length === 1 ? 'occasion' : 'occasions'} for “${query.trim()}”`
				: `Nothing for “${query.trim()}” yet. Try another word, or write one just because.`}
		{:else}
			{active.blurb}
		{/if}
	</p>

	<ul class="mt-3 flex flex-wrap gap-2 sm:gap-2.5">
		{#each results as o (o.id)}
			<li>
				<a href="/write?occasion={o.id}" class="chip" title={o.blurb}>
					<span class="emoji" aria-hidden="true">{o.emoji}</span>
					<span>{o.name}</span>
				</a>
			</li>
		{/each}
		{#if query.trim() && !results.length}
			<li>
				<a href="/write?occasion=justbecause" class="chip">
					<span class="emoji" aria-hidden="true">💌</span><span>Just because</span>
				</a>
			</li>
		{/if}
	</ul>
</div>

<style>
	.tabs {
		display: flex;
		gap: 6px;
		overflow-x: auto;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
	}
	.tabs::-webkit-scrollbar {
		display: none;
	}
	.gtab {
		flex: none;
		min-height: 38px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 500;
		color: var(--color-ink-soft);
		white-space: nowrap;
		transition:
			background 0.2s,
			color 0.2s;
	}
	.gtab:hover {
		color: var(--color-ink);
		background: rgb(255 255 255 / 0.6);
	}
	.gtab.on {
		color: #fff;
		background: var(--color-ink);
	}
	.search {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 14px;
		border-radius: 999px;
		border: 1px solid var(--color-line);
		background: rgb(255 255 255 / 0.75);
		color: var(--color-ink-faint);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}
	.search:focus-within {
		border-color: color-mix(in srgb, var(--color-wax) 50%, var(--color-line));
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-wax) 12%, transparent);
	}
	.search input {
		width: 100%;
		min-width: 0;
		background: transparent;
		border: 0;
		outline: 0;
		font-size: 16px;
		color: var(--color-ink);
	}
	@media (min-width: 640px) {
		.search {
			width: 290px;
		}
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 46px;
		padding: 0 16px 0 12px;
		border-radius: 999px;
		background: #fff;
		border: 1px solid color-mix(in srgb, var(--color-line) 70%, transparent);
		box-shadow:
			0 1px 0 rgb(0 0 0 / 0.03),
			0 8px 20px -14px rgb(90 50 20 / 0.45);
		font-size: 15px;
		font-weight: 500;
		color: var(--color-ink);
		transition:
			transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1),
			box-shadow 0.2s;
		animation: pop 0.35s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.chip:hover {
		transform: translateY(-2px);
		box-shadow:
			0 1px 0 rgb(0 0 0 / 0.03),
			0 14px 26px -14px rgb(150 60 40 / 0.5);
	}
	.emoji {
		font-size: 20px;
		line-height: 1;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(6px) scale(0.97);
		}
	}
</style>
