<script lang="ts">
	import { resolveStickers, svgUrl, type Design, type Sticker } from '$lib/designs/render';
	import { toParagraphs } from '$lib/letter';
	import type { Snippet } from 'svelte';

	interface Props {
		design: Design;
		greeting: string;
		body: string;
		closing?: string | null;
		sender?: string | null;
		/** stickers to show; defaults to the design's own */
		stickers?: Sticker[] | null;
		/** extra content after the sign-off (e.g. a voice note player) */
		children?: Snippet;
		/** optional sticker layer override (the editor renders draggable stickers itself) */
		stickerLayer?: Snippet;
		minHeight?: string;
		label?: string;
	}
	let {
		design,
		greeting,
		body,
		closing = null,
		sender = null,
		stickers = null,
		children,
		stickerLayer,
		minHeight = '0',
		label = 'Letter'
	}: Props = $props();

	const o = $derived(design.ornament ?? {});
	const shown = $derived(resolveStickers(design, stickers));
	const paragraphs = $derived(toParagraphs(body));
</script>

<article class="dl-paper" data-design={design.id} aria-label={label} style:min-height={minHeight}>
	{#if o.corner}
		{#each ['tl', 'tr', 'bl', 'br'] as c (c)}<img class="dl-corner {c}" alt="" src={svgUrl(o.corner)} />{/each}
	{/if}
	{#if o.top}<img class="dl-orn-top" alt="" src={svgUrl(o.top)} />{/if}
	<p class="dl-greet">{greeting}</p>
	<div class="dl-body">
		{#each paragraphs as lines, i (i)}
			<p>{#each lines as line, j (j)}{#if j > 0}<br />{/if}{line}{/each}</p>
		{/each}
	</div>
	{#if o.divider}<img class="dl-div" alt="" src={svgUrl(o.divider)} />{/if}
	{#if closing || sender}
		<div class="dl-sign">
			{#if closing}<div class="dl-closing">{closing}</div>{/if}
			{#if sender}<div class="dl-sender">{sender}</div>{/if}
		</div>
	{/if}
	{@render children?.()}
	{#if stickerLayer}
		{@render stickerLayer()}
	{:else}
		{#each shown as k, i (i)}
			<span
				class={['stk', k.style ?? 'diecut']}
				style="left:{k.x}%;top:{k.y}%;--r:{k.rotate ?? 0}deg;{k.svg ? `width:${k.size}px;height:${k.size}px` : `font-size:${k.size}px`}"
				aria-hidden="true"
			>
				{#if k.svg}<img alt="" src={svgUrl(k.svg)} />{:else}{k.emoji}{/if}
			</span>
		{/each}
	{/if}
</article>

<style>
	.dl-paper :global(.dl-body p:last-child) {
		margin-bottom: 0;
	}
	.stk {
		position: absolute;
		z-index: 3;
		line-height: 1;
		pointer-events: none;
		user-select: none;
		transform: translate(-50%, -50%) rotate(var(--r, 0deg));
	}
	.stk img {
		display: block;
		width: 100%;
		height: 100%;
	}
	.diecut {
		filter: drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff)
			drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.28));
	}
	.soft {
		filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.22));
	}
</style>
