<script lang="ts">
	import type { Snippet } from 'svelte';

	/** A bottom sheet on phones, a centred panel on wider screens. Built on <dialog>. */
	let { open = $bindable(false), title, children }: { open?: boolean; title: string; children: Snippet } = $props();
	let dialog = $state<HTMLDialogElement>();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class="sheet"
	aria-label={title}
	onclose={() => (open = false)}
	onclick={(e) => {
		if (e.target === dialog) open = false;
	}}
>
	<div class="inner">
		<header>
			<h2>{title}</h2>
			<button type="button" class="close" aria-label="Close" onclick={() => (open = false)}>
				<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
			</button>
		</header>
		<div class="content">
			{#if open}{@render children()}{/if}
		</div>
	</div>
</dialog>

<style>
	.sheet {
		margin: auto auto 0;
		width: 100%;
		max-width: 760px;
		max-height: 88dvh;
		border: 0;
		padding: 0;
		border-radius: 22px 22px 0 0;
		background: var(--color-cream);
		color: var(--color-ink);
		box-shadow: 0 -10px 40px rgba(40, 25, 10, 0.25);
	}
	.sheet[open] {
		animation: up 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@media (min-width: 720px) {
		.sheet {
			margin: auto;
			border-radius: 22px;
			max-height: 82dvh;
		}
	}
	.sheet::backdrop {
		background: rgba(30, 20, 12, 0.45);
		backdrop-filter: blur(2px);
	}
	.inner {
		display: flex;
		flex-direction: column;
		max-height: inherit;
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px 18px 10px;
		border-bottom: 1px solid var(--color-line);
	}
	h2 {
		font-family: var(--font-display);
		font-size: 24px;
		font-weight: 600;
		margin: 0;
	}
	.close {
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		color: var(--color-ink-soft);
	}
	.close:hover {
		background: rgba(0, 0, 0, 0.05);
	}
	.content {
		overflow: auto;
		padding: 14px 18px calc(20px + env(safe-area-inset-bottom));
		overscroll-behavior: contain;
	}
	@keyframes up {
		from {
			transform: translateY(30px);
			opacity: 0;
		}
	}
</style>
