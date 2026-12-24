<script lang="ts">
	interface Props {
		color: string;
		initial?: string | null;
		locked?: boolean;
		size?: number;
		emoji?: string | null;
		kind?: 'wax' | 'stamp' | 'ribbon' | 'sticker' | 'none';
	}
	let { color, initial = null, locked = false, size = 64, emoji = null, kind = 'wax' }: Props = $props();
</script>

<span
	class={['seal', kind]}
	style="--c:{color};width:{size}px;height:{size}px;font-size:{size * 0.42}px"
	aria-hidden="true"
>
	{#if locked}
		<svg
			viewBox="0 0 24 24"
			width={size * 0.4}
			height={size * 0.4}
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
		</svg>
	{:else if emoji}
		<span class="emo" style="font-size:{size * 0.5}px">{emoji}</span>
	{:else if initial}
		{initial}
	{:else}
		<svg viewBox="0 0 24 24" width={size * 0.42} height={size * 0.42} fill="currentColor">
			<path
				d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
			/>
		</svg>
	{/if}
</span>

<style>
	.seal {
		display: inline-grid;
		place-items: center;
		border-radius: 50%;
		color: rgba(255, 255, 255, 0.92);
		font-family: var(--font-display);
		font-weight: 600;
		background:
			radial-gradient(
				circle at 35% 30%,
				color-mix(in srgb, var(--c) 70%, white) 0%,
				transparent 45%
			),
			radial-gradient(circle at 50% 50%, var(--c) 55%, color-mix(in srgb, var(--c) 75%, black) 100%);
		box-shadow:
			inset 0 0 0 4px color-mix(in srgb, var(--c) 80%, black),
			inset 0 0 0 6px color-mix(in srgb, var(--c) 90%, white),
			0 3px 6px rgba(0, 0, 0, 0.25);
		text-shadow: 0 1px 0 rgba(0, 0, 0, 0.25);
	}
	.emo {
		line-height: 1;
		text-shadow: none;
	}
	.sticker {
		background: var(--c);
		box-shadow:
			0 0 0 3px #fff,
			0 3px 6px rgba(0, 0, 0, 0.25);
	}
	.stamp {
		border-radius: 3px;
		background: var(--c);
		outline: 3px dotted #fff;
		outline-offset: -4px;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25);
	}
	.ribbon,
	.none {
		background: var(--c);
	}
</style>
