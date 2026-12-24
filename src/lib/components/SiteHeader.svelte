<script lang="ts">
	interface Props {
		cta?: boolean;
	}
	let { cta = true }: Props = $props();
</script>

<header class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
	<a href="/" class="font-display flex items-center gap-2 text-2xl font-semibold tracking-tight">
		<img src="/favicon.svg" alt="" width="28" height="28" />
		my letter
	</a>
	{#if cta}
		<a href="/write" class="btn-ghost min-h-10 px-4 text-sm">Write a letter</a>
	{/if}
</header>
