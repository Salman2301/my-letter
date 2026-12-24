<script lang="ts">
	import { onMount } from 'svelte';

	let { target, ondone }: { target: number; ondone?: () => void } = $props();
	let now = $state(Date.now());
	onMount(() => {
		const t = setInterval(() => {
			now = Date.now();
			if (now >= target) {
				clearInterval(t);
				ondone?.();
			}
		}, 1000);
		return () => clearInterval(t);
	});
	const left = $derived(Math.max(0, target - now));
	const parts = $derived([
		{ n: Math.floor(left / 86_400_000), l: 'days' },
		{ n: Math.floor(left / 3_600_000) % 24, l: 'hours' },
		{ n: Math.floor(left / 60_000) % 60, l: 'min' },
		{ n: Math.floor(left / 1000) % 60, l: 'sec' }
	]);
</script>

<div class="cd" role="timer" aria-label="Opens in {parts[0].n} days, {parts[1].n} hours and {parts[2].n} minutes">
	{#each parts as p (p.l)}
		<div class="cell"><b>{String(p.n).padStart(2, '0')}</b><small>{p.l}</small></div>
	{/each}
</div>

<style>
	.cd {
		display: flex;
		gap: 10px;
		justify-content: center;
	}
	.cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 64px;
		padding: 10px 6px;
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.75);
		box-shadow: 0 6px 18px -10px rgba(40, 25, 10, 0.35);
	}
	b {
		font-family: var(--font-display);
		font-size: 32px;
		font-weight: 600;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	small {
		font-size: 11.5px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-ink-faint);
		margin-top: 4px;
	}
</style>
