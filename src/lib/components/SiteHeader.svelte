<script lang="ts">
	interface Props {
		/** show the "Write a letter" button */
		cta?: boolean;
		/** stick to the top with a frosted background (landing page) */
		sticky?: boolean;
	}
	let { cta = true, sticky = false }: Props = $props();

	let scrolled = $state(false);
	$effect(() => {
		if (!sticky) return;
		const on = () => (scrolled = window.scrollY > 8);
		on();
		window.addEventListener('scroll', on, { passive: true });
		return () => window.removeEventListener('scroll', on);
	});
</script>

<header class={['site-header', { sticky, scrolled }]}>
	<div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
		<a
			href="/"
			class="font-display flex items-center gap-2 text-[26px] font-semibold tracking-tight"
		>
			<img src="/favicon.svg" alt="" width="30" height="30" />
			my letter
		</a>
		<nav class="flex items-center gap-1 sm:gap-2" aria-label="Main">
			<a
				href="/letters"
				class="text-ink-soft hover:text-ink rounded-full px-3 py-2 text-[15px] font-medium"
			>
				My letters
			</a>
			{#if cta}
				<a href="/write" class="btn-primary min-h-10 px-4 text-sm">
					<span class="hidden sm:inline">Write a letter</span><span class="sm:hidden">Write</span>
				</a>
			{/if}
		</nav>
	</div>
</header>

<style>
	.site-header {
		position: relative;
		z-index: 30;
	}
	.sticky {
		position: sticky;
		top: 0;
		transition:
			background 0.3s,
			box-shadow 0.3s;
	}
	.sticky.scrolled {
		background: color-mix(in srgb, var(--color-cream) 82%, transparent);
		-webkit-backdrop-filter: saturate(1.4) blur(14px);
		backdrop-filter: saturate(1.4) blur(14px);
		box-shadow: 0 1px 0 color-mix(in srgb, var(--color-line) 70%, transparent);
	}
</style>
