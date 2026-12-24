<script lang="ts">
	import type { Design } from '$lib/designs/render';
	import Seal from './Seal.svelte';

	interface Props {
		design: Design;
		recipient: string;
		sender: string | null;
		locked?: boolean;
		/** set to true to play the opening animation */
		opening?: boolean;
		onopened?: () => void;
	}
	let { design, recipient, sender, locked = false, opening = false, onopened }: Props = $props();

	const e = $derived(design.envelope);
	const p = $derived(design.paper);
	const initial = $derived(sender?.trim()?.[0]?.toUpperCase() ?? null);

	$effect(() => {
		if (!opening) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const t = setTimeout(() => onopened?.(), reduce ? 50 : 1700);
		return () => clearTimeout(t);
	});
</script>

<div
	class={['envelope', { opening }]}
	data-design={design.id}
	style="--sig-font:'{design.fonts.signature}',cursive;--env:{e.body};--env-dark:{e.flap};--paper:{p.bg};--ink:{e.ink ?? p.ink};--accent:{p.accent}"
>
	<div class="back dl-env-liner"></div>
	<div class="letter" aria-hidden="true">
		<span></span><span></span><span></span>
	</div>
	<div class="front">
		<div class="pat dl-env-pat"></div>
		<div class="address">
			<span class="for">for</span>
			<span class="name">{recipient}</span>
			{#if sender}<span class="from">from {sender}</span>{/if}
		</div>
	</div>
	<div class="flap"></div>
	<div class="seal">
		<Seal color={e.seal} {initial} {locked} emoji={e.sealEmoji ?? null} kind={e.sealStyle ?? 'wax'} size={58} />
	</div>
</div>

<style>
	.envelope {
		--w: min(86vw, 440px);
		position: relative;
		width: var(--w);
		aspect-ratio: 1.42;
		perspective: 1400px;
		filter: drop-shadow(0 22px 30px rgba(70, 45, 20, 0.22))
			drop-shadow(0 3px 5px rgba(70, 45, 20, 0.12));
		animation: float 5s ease-in-out infinite;
	}
	.opening {
		animation: none;
	}
	.back,
	.front,
	.flap {
		position: absolute;
		inset: 0;
		border-radius: 10px;
	}
	.back {
		z-index: 0;
		background: var(--env-dark);
	}
	.letter {
		position: absolute;
		left: 7%;
		right: 7%;
		top: 6%;
		bottom: 8%;
		z-index: 2;
		background: var(--paper);
		border-radius: 4px;
		padding: 9% 9%;
		display: flex;
		flex-direction: column;
		gap: 9%;
		transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) 0.55s;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
	}
	.letter span {
		display: block;
		height: 5%;
		border-radius: 99px;
		background: color-mix(in srgb, var(--ink) 16%, transparent);
	}
	.letter span:nth-child(1) {
		width: 40%;
	}
	.letter span:nth-child(3) {
		width: 70%;
	}
	.front {
		background:
			linear-gradient(
					to top right,
					transparent 49.6%,
					color-mix(in srgb, var(--env-dark) 60%, var(--env)) 50%,
					transparent 50.4%
				)
				left / 50% 100% no-repeat,
			linear-gradient(
					to top left,
					transparent 49.6%,
					color-mix(in srgb, var(--env-dark) 60%, var(--env)) 50%,
					transparent 50.4%
				)
				right / 50% 100% no-repeat,
			var(--env);
		clip-path: polygon(0 0, 50% 47%, 100% 0, 100% 100%, 0 100%);
		z-index: 3;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		padding-bottom: 5%;
	}
	.pat {
		position: absolute;
		inset: 0;
		opacity: 0.9;
		pointer-events: none;
	}
	.address {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		color: var(--ink);
		text-align: center;
		line-height: 1.05;
		max-width: 80%;
	}
	.for {
		font-family: var(--font-display);
		font-style: italic;
		font-size: clamp(15px, 3.6vw, 18px);
		opacity: 0.7;
	}
	.name {
		font-family: var(--sig-font, var(--font-hand));
		font-weight: 600;
		font-size: clamp(30px, 8vw, 42px);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 100%;
	}
	.from {
		margin-top: 4px;
		font-size: clamp(12px, 3vw, 13px);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		opacity: 0.6;
	}
	.flap {
		background: linear-gradient(
			to bottom,
			color-mix(in srgb, var(--env) 85%, white),
			var(--env-dark)
		);
		clip-path: polygon(0 0, 100% 0, 50% 50%);
		transform-origin: top center;
		transition:
			transform 0.7s cubic-bezier(0.4, 0, 0.2, 1) 0.15s,
			z-index 0s linear 0.5s;
		z-index: 4;
	}
	.seal {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -68%);
		z-index: 5;
		transition:
			transform 0.35s ease,
			opacity 0.35s ease;
	}

	.opening .seal {
		transform: translate(-50%, -68%) scale(1.25);
		opacity: 0;
	}
	.opening .flap {
		transform: rotateX(180deg);
		z-index: 1;
	}
	.opening .letter {
		transform: translateY(-62%);
	}

	@keyframes float {
		0%,
		100% {
			transform: translateY(0) rotate(-0.6deg);
		}
		50% {
			transform: translateY(-6px) rotate(0.6deg);
		}
	}
</style>
