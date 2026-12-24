<script lang="ts">
	import { thumbUrl } from '$lib/designs/render';
	import type { UpcomingFestival } from './types';

	let { festivals }: { festivals: UpcomingFestival[] } = $props();

	const when = (d: number) => (d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d} days`);
	const fmt = (iso: string) =>
		new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', {
			day: 'numeric',
			month: 'short',
			timeZone: 'UTC'
		});
</script>

{#if festivals.length}
	<ul class="row -mx-4 px-4 sm:mx-0 sm:px-0">
		{#each festivals as f, i (f.id)}
			<li>
				<a
					href="/write?occasion={f.id}{f.design ? `&design=${f.design}` : ''}"
					class={['card-f', { soon: i === 0 }]}
				>
					{#if f.design}
						<span class="thumb">
							<img
								src={thumbUrl(f.design)}
								alt=""
								width="390"
								height="640"
								loading="lazy"
								decoding="async"
							/>
						</span>
					{/if}
					<span class="min-w-0 flex-1">
						<span class="when">{when(f.daysAway)} · {fmt(f.date)}</span>
						<span class="name"><span aria-hidden="true">{f.emoji}</span> {f.name}</span>
						<span class="blurb">{f.blurb}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.row {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(258px, 80%);
		gap: 12px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: 16px;
		scrollbar-width: none;
		padding-bottom: 6px;
	}
	.row::-webkit-scrollbar {
		display: none;
	}
	@media (min-width: 640px) {
		.row {
			grid-auto-flow: row;
			grid-template-columns: repeat(2, 1fr);
			overflow: visible;
		}
	}
	@media (min-width: 1024px) {
		.row {
			grid-template-columns: repeat(4, 1fr);
		}
	}
	li {
		scroll-snap-align: start;
	}
	.card-f {
		display: flex;
		gap: 14px;
		align-items: center;
		height: 100%;
		padding: 10px 14px 10px 10px;
		border-radius: 20px;
		background: rgb(255 255 255 / 0.7);
		border: 1px solid color-mix(in srgb, var(--color-line) 80%, transparent);
		transition:
			transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1),
			box-shadow 0.25s,
			background 0.25s;
	}
	.card-f:hover {
		transform: translateY(-2px);
		background: #fff;
		box-shadow: 0 16px 30px -18px rgb(110 60 30 / 0.45);
	}
	.soon {
		background: #fff;
		border-color: color-mix(in srgb, var(--color-wax) 35%, var(--color-line));
	}
	.thumb {
		flex: none;
		width: 62px;
		height: 82px;
		border-radius: 12px;
		overflow: hidden;
		background: var(--color-cream-deep);
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.05);
	}
	.thumb img {
		width: 100%;
		height: auto;
		display: block;
		transform: translateY(-4%) scale(1.25);
		transform-origin: 50% 0;
	}
	.when {
		display: block;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-wax);
	}
	.name {
		display: block;
		margin-top: 2px;
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 600;
		line-height: 1.1;
		color: var(--color-ink);
	}
	.blurb {
		display: block;
		margin-top: 3px;
		font-size: 13px;
		line-height: 1.35;
		color: var(--color-ink-soft);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
</style>
