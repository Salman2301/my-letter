<script lang="ts">
	import DesignedEnvelope from '$lib/components/DesignedEnvelope.svelte';
	import DesignedPaper from '$lib/components/DesignedPaper.svelte';
	import { resolveStickers, type Design } from '$lib/designs/render';
	import MusicPlayer from '$lib/components/MusicPlayer.svelte';
	import VoicePlayer from '$lib/components/VoicePlayer.svelte';
	import PhotoSpread from '$lib/components/photos/PhotoSpread.svelte';
	import type { HeroScene } from './types';

	interface Props {
		scene: HeroScene;
		design: Design;
	}
	let props: Props = $props();
	// Freeze the example that was showing when the dialog opened, while the hero keeps cycling.
	let frozen = $state<Props | null>(null);
	const scene = $derived(frozen?.scene ?? props.scene);
	const design = $derived(frozen?.design ?? props.design);

	const stickers = $derived(scene.stickers?.length ? [...resolveStickers(design, null), ...scene.stickers] : null);
	let player = $state<{ pause: () => void }>();

	let dialog: HTMLDialogElement;
	let opening = $state(false);
	let opened = $state(false);

	export function open() {
		frozen = { scene: props.scene, design: props.design };
		opening = false;
		opened = false;
		dialog.showModal();
	}
	function close() {
		player?.pause();
		dialog.close();
	}
</script>

<dialog
	bind:this={dialog}
	class="ex"
	aria-label="Example letter"
	onclose={() => {
		// Unmount the letter so its music and voice note stop (Escape closes without close()).
		opened = false;
		opening = false;
	}}
	onclick={(e) => e.target === dialog && close()}
>
	<div class="theme" data-design={design.id}>
		<div class="sheet dl-backdrop">
			<button type="button" class="x" onclick={close} aria-label="Close the example">
				<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
					<path
						d="m5 5 10 10M15 5 5 15"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
					/>
				</svg>
			</button>

			{#if !opened}
				<div class="env-stage">
					<p class="hint">This is what they see when they open your link</p>
					<button
						type="button"
						class="env-btn"
						onclick={() => (opening = true)}
						aria-label="Open the envelope"
						disabled={opening}
					>
						<DesignedEnvelope
							{design}
							recipient={scene.recipient}
							sender={scene.sender}
							{opening}
							onopened={() => (opened = true)}
						/>
					</button>
					<p class={['tap', { gone: opening }]}>Tap to open</p>
				</div>
			{:else}
				<div class="letter">
					<DesignedPaper
						{design}
						greeting={scene.greeting}
						body={scene.body}
						closing={scene.closing}
						sender={scene.sender}
						{stickers}
						label="Example letter to {scene.recipient}"
					>
						{#if scene.voice}
							<div class="voice">
								<VoicePlayer src={scene.voice.src} seconds={scene.voice.seconds} sender={scene.sender} onplay={() => player?.pause()} />
							</div>
						{/if}
						<PhotoSpread photos={scene.photos ?? []} sender={scene.sender} />
					</DesignedPaper>
					{#if scene.music}
						<div class="music"><MusicPlayer bind:this={player} trackId={scene.music} autoplayAfterGesture /></div>
					{/if}
					<div class="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
						<a
							href="/write?occasion={scene.occasion}&design={design.id}"
							class="btn-primary w-full px-7 sm:w-auto"
						>
							Write yours in this design
						</a>
						<button type="button" class="btn-ghost w-full sm:w-auto" onclick={close}>Close</button>
					</div>
				</div>
			{/if}
		</div>
	</div>
</dialog>

<style>
	.ex {
		margin: auto;
		padding: 0;
		border: 0;
		width: min(560px, 100vw - 24px);
		max-height: calc(100dvh - 24px);
		border-radius: 28px;
		background: transparent;
		overflow: hidden;
		box-shadow: 0 40px 80px -30px rgb(30 15 5 / 0.6);
	}
	.ex::backdrop {
		background: rgb(35 22 14 / 0.55);
		backdrop-filter: blur(6px);
	}
	.ex[open] {
		animation: in 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(24px) scale(0.97);
		}
	}
	.sheet {
		position: relative;
		max-height: calc(100dvh - 24px);
		overflow-y: auto;
		padding: 56px 18px 26px;
	}
	.x {
		position: absolute;
		top: 12px;
		right: 12px;
		z-index: 10;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.85);
		color: var(--color-ink);
	}
	.env-stage {
		display: grid;
		justify-items: center;
		gap: 22px;
		padding: 10px 0 20px;
	}
	.env-btn {
		cursor: pointer;
	}
	.env-btn :global(.envelope) {
		--w: min(82vw, 380px);
	}
	.hint,
	.tap {
		font-size: 14px;
		padding: 6px 14px;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.75);
		color: var(--color-ink-soft);
	}
	.tap {
		font-weight: 600;
		color: var(--color-ink);
		transition: opacity 0.3s;
		animation: pulse 2s ease-in-out infinite;
	}
	.tap.gone {
		opacity: 0;
	}
	@keyframes pulse {
		50% {
			transform: scale(1.05);
		}
	}
	.letter {
		animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(40px);
		}
	}
	.voice {
		margin-top: 22px;
		position: relative;
		z-index: 4;
	}
	.music {
		margin-top: 14px;
	}
	/* room for the floating music bar under the buttons */
	.letter:has(.music) {
		padding-bottom: 84px;
	}
</style>
