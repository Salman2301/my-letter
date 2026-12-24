<script lang="ts">
	import { DESIGN_INDEX, thumbUrl, type DesignSummary } from '$lib/designs/render';

	const PER_ROW = 12;
	// A mixed, stable pick: one design from every few, so each row spans many occasions.
	const step = Math.floor(DESIGN_INDEX.length / (PER_ROW * 3));
	const picked: DesignSummary[] = Array.from(
		{ length: PER_ROW * 3 },
		(_, i) => DESIGN_INDEX[(i * step * 7 + i) % DESIGN_INDEX.length]
	);
	const rows = [0, 1, 2].map((r) => picked.filter((_, i) => i % 3 === r));

	let paused = $state(false);
</script>

<div class={['marquee', { paused }]}>
	{#each rows as row, r (r)}
		<div class="track-wrap">
			<ul class={['track', { rev: r === 1 }]} style="--dur:{70 + r * 12}s">
				{#each [0, 1] as copy (copy)}
					{#each row as d (d.id + copy)}
						<li aria-hidden={copy === 1 ? 'true' : undefined}>
							<a
								href="/write?occasion={d.occasions[0]}&design={d.id}"
								class="tile"
								tabindex={copy === 1 ? -1 : undefined}
							>
								<img
									src={thumbUrl(d.id)}
									alt=""
									width="390"
									height="640"
									loading="lazy"
									decoding="async"
								/>
								<span class="cap">{d.name}</span>
								<span class="sr-only">Write with the {d.name} design</span>
							</a>
						</li>
					{/each}
				{/each}
			</ul>
		</div>
	{/each}
	<button type="button" class="pause" onclick={() => (paused = !paused)} aria-pressed={paused}>
		{#if paused}
			<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
				<path d="M4 2.5v11l9-5.5z" fill="currentColor" />
			</svg>
			Play
		{:else}
			<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
				<rect x="3" y="2.5" width="3.5" height="11" rx="1" fill="currentColor" /><rect
					x="9.5"
					y="2.5"
					width="3.5"
					height="11"
					rx="1"
					fill="currentColor"
				/>
			</svg>
			Pause
		{/if}
		<span class="sr-only">the moving gallery</span>
	</button>
</div>

<style>
	.marquee {
		position: relative;
		display: grid;
		gap: 14px;
		-webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
		mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
		padding-bottom: 52px;
	}
	.track-wrap {
		overflow: hidden;
	}
	.track {
		display: flex;
		gap: 14px;
		width: max-content;
		animation: scroll var(--dur) linear infinite;
	}
	.track.rev {
		animation-direction: reverse;
	}
	.marquee:hover .track,
	.marquee:focus-within .track,
	.paused .track {
		animation-play-state: paused;
	}
	@keyframes scroll {
		to {
			transform: translateX(calc(-50% - 7px));
		}
	}
	.tile {
		position: relative;
		display: block;
		width: 132px;
		aspect-ratio: 390 / 640;
		border-radius: 16px;
		overflow: hidden;
		background: var(--color-cream-deep);
		box-shadow:
			0 1px 0 rgb(0 0 0 / 0.04),
			0 14px 28px -16px rgb(80 45 20 / 0.45);
		transition:
			transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1),
			box-shadow 0.3s;
	}
	@media (min-width: 768px) {
		.tile {
			width: 168px;
		}
	}
	.tile img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.tile:hover,
	.tile:focus-visible {
		transform: translateY(-4px) rotate(-0.6deg);
		box-shadow: 0 22px 36px -18px rgb(120 50 30 / 0.55);
	}
	.cap {
		position: absolute;
		inset: auto 0 0;
		padding: 22px 10px 9px;
		font-size: 12px;
		font-weight: 600;
		color: #fff;
		background: linear-gradient(transparent, rgb(30 20 15 / 0.7));
		opacity: 0;
		transform: translateY(6px);
		transition:
			opacity 0.25s,
			transform 0.25s;
	}
	.tile:hover .cap,
	.tile:focus-visible .cap {
		opacity: 1;
		transform: none;
	}
	.pause {
		position: absolute;
		left: 50%;
		bottom: 0;
		translate: -50% 0;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 36px;
		padding: 0 14px;
		border-radius: 999px;
		font-size: 13px;
		font-weight: 500;
		color: var(--color-ink-soft);
		background: rgb(255 255 255 / 0.7);
		border: 1px solid var(--color-line);
	}
	.pause:hover {
		background: #fff;
		color: var(--color-ink);
	}

	@media (prefers-reduced-motion: reduce) {
		.marquee {
			-webkit-mask-image: none;
			mask-image: none;
			padding-bottom: 0;
		}
		.track-wrap {
			overflow-x: auto;
			scrollbar-width: thin;
		}
		.track {
			animation: none;
			padding: 4px 16px 10px;
		}
		.track li[aria-hidden='true'] {
			display: none;
		}
		.pause {
			display: none;
		}
	}
</style>
