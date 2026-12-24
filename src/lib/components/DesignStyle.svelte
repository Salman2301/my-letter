<script lang="ts">
	import { designCss, fontHref, type Design } from '$lib/designs/render';

	/** Injects the fonts and scoped CSS for the given designs. Render once per page. */
	let { designs }: { designs: Design[] } = $props();
	const unique = $derived([...new Map(designs.map((d) => [d.id, d])).values()]);
	const css = $derived(unique.map(designCss).join('\n'));
</script>

<svelte:head>
	{#if unique.length}
		<link rel="stylesheet" href={fontHref(unique)} />
	{/if}
</svelte:head>
<!-- Design CSS comes from our reviewed catalog only. -->
{@html `<style>${css}</style>`}
