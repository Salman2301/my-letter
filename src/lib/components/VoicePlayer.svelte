<script lang="ts">
	interface Props {
		src: string;
		seconds: number;
		sender?: string | null;
		/** Overrides the heading ("A voice note from …"). */
		label?: string | null;
		/** Optional real levels (0–1) to draw; otherwise a gentle waveform is derived from `src`. */
		peaks?: number[] | null;
		onplay?: () => void;
	}
	let { src, seconds, sender = null, label = null, peaks = null, onplay }: Props = $props();

	const BARS = 44;

	let audio = $state<HTMLAudioElement>();
	let playing = $state(false);
	let current = $state(0);
	let mediaDuration = $state(0);
	let raf = 0;

	// WebM from MediaRecorder often reports Infinity; fall back to the saved length.
	const duration = $derived(Number.isFinite(mediaDuration) && mediaDuration > 0 ? mediaDuration : Math.max(1, seconds));
	const progress = $derived(Math.min(1, current / duration));
	const heading = $derived(label ?? (sender ? `A voice note from ${sender}` : 'A voice note for you'));

	function hash(s: string): number {
		let h = 2166136261;
		for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
		return h >>> 0;
	}

	const bars = $derived.by(() => {
		if (peaks && peaks.length) {
			const out: number[] = [];
			for (let i = 0; i < BARS; i++) {
				const a = Math.floor((i / BARS) * peaks.length);
				const b = Math.max(a + 1, Math.floor(((i + 1) / BARS) * peaks.length));
				let m = 0;
				for (let j = a; j < b && j < peaks.length; j++) m = Math.max(m, peaks[j]);
				out.push(0.14 + 0.86 * Math.min(1, m));
			}
			return out;
		}
		let x = hash(src) || 1;
		return Array.from({ length: BARS }, (_, i) => {
			x ^= x << 13;
			x ^= x >>> 17;
			x ^= x << 5;
			const r = ((x >>> 0) % 1000) / 1000;
			const env = 0.55 + 0.45 * Math.sin((i / BARS) * Math.PI);
			return 0.18 + 0.82 * env * (0.35 + 0.65 * r);
		});
	});

	function fmt(t: number): string {
		const s = Math.max(0, Math.floor(t));
		return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
	}

	function tick() {
		if (audio) current = audio.currentTime;
		if (playing) raf = requestAnimationFrame(tick);
	}

	export function pause() {
		audio?.pause();
	}

	async function toggle() {
		if (!audio) return;
		if (audio.paused) {
			if (current >= duration - 0.05) audio.currentTime = 0;
			try {
				await audio.play();
			} catch {
				/* autoplay or decode refusal: leave it paused */
			}
		} else audio.pause();
	}

	function seekTo(t: number) {
		if (!audio) return;
		const next = Math.min(duration, Math.max(0, t));
		audio.currentTime = next;
		current = next;
	}

	function onKey(e: KeyboardEvent) {
		const map: Record<string, number> = {
			ArrowRight: current + 5,
			ArrowUp: current + 5,
			ArrowLeft: current - 5,
			ArrowDown: current - 5,
			PageUp: current + 15,
			PageDown: current - 15,
			Home: 0,
			End: duration
		};
		if (e.key in map) {
			e.preventDefault();
			seekTo(map[e.key]);
		} else if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			toggle();
		}
	}

	let track = $state<HTMLDivElement>();
	let dragging = false;
	function pointerSeek(e: PointerEvent) {
		if (!track) return;
		const r = track.getBoundingClientRect();
		seekTo(((e.clientX - r.left) / r.width) * duration);
	}
	function onDown(e: PointerEvent) {
		dragging = true;
		track?.setPointerCapture(e.pointerId);
		pointerSeek(e);
	}
	function onMove(e: PointerEvent) {
		if (dragging) pointerSeek(e);
	}
	function onUp() {
		dragging = false;
	}

	$effect(() => () => cancelAnimationFrame(raf));
</script>

<div class={["vp", { playing }]}>
	<audio
		bind:this={audio}
		{src}
		preload="metadata"
		onplay={() => {
			playing = true;
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(tick);
			onplay?.();
		}}
		onpause={() => {
			playing = false;
			if (audio) current = audio.currentTime;
		}}
		onended={() => {
			playing = false;
			current = duration;
		}}
		onloadedmetadata={() => (mediaDuration = audio?.duration ?? 0)}
		ondurationchange={() => (mediaDuration = audio?.duration ?? 0)}
	></audio>

	<button type="button" class="play" onclick={toggle} aria-label={playing ? 'Pause voice note' : 'Play voice note'}>
		{#if playing}
			<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
				<rect x="6.5" y="5" width="4" height="14" rx="1.3" /><rect x="13.5" y="5" width="4" height="14" rx="1.3" />
			</svg>
		{:else}
			<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
				<path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z" />
			</svg>
		{/if}
	</button>

	<div class="body">
		<p class="heading">{heading}</p>
		<div
			class="track"
			bind:this={track}
			role="slider"
			tabindex="0"
			aria-label="Seek voice note"
			aria-valuemin={0}
			aria-valuemax={Math.round(duration)}
			aria-valuenow={Math.round(current)}
			aria-valuetext="{fmt(current)} of {fmt(duration)}"
			onkeydown={onKey}
			onpointerdown={onDown}
			onpointermove={onMove}
			onpointerup={onUp}
			onpointercancel={onUp}
		>
			{#each bars as h, i (i)}
				<span class={["bar", { on: (i + 0.5) / BARS <= progress }]} style="height:{Math.round(h * 100)}%"></span>
			{/each}
		</div>
		<p class="time"><span>{fmt(current)}</span><span>{fmt(duration)}</span></p>
	</div>
</div>

<style>
	.vp {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 12px 16px 10px 12px;
		border-radius: 22px;
		background: color-mix(in srgb, white 72%, transparent);
		border: 1px solid var(--color-line);
		box-shadow: 0 10px 30px -18px rgba(43, 38, 34, 0.35);
		backdrop-filter: blur(6px);
		max-width: 420px;
		width: 100%;
		color: var(--color-ink);
	}
	.play {
		flex: none;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		color: white;
		background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--color-wax) 70%, white), var(--color-wax) 60%);
		box-shadow: 0 6px 16px -6px rgba(168, 71, 58, 0.65);
		transition: transform 0.15s ease;
	}
	.play:active {
		transform: scale(0.95);
	}
	.play svg path {
		transform: translateX(1px);
	}
	.body {
		flex: 1;
		min-width: 0;
	}
	.heading {
		font-family: var(--font-serif);
		font-style: italic;
		font-size: 14px;
		color: var(--color-ink-soft);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		margin: 0 0 4px;
	}
	.track {
		position: relative;
		display: flex;
		align-items: center;
		gap: 2px;
		height: 30px;
		cursor: pointer;
		touch-action: none;
		border-radius: 6px;
	}
	.bar {
		flex: 1;
		min-width: 2px;
		border-radius: 2px;
		background: color-mix(in srgb, var(--color-ink-faint) 45%, transparent);
		transition: background-color 0.2s ease;
	}
	.bar.on {
		background: var(--color-wax);
	}
	.time {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		color: var(--color-ink-soft);
		margin: 3px 0 0;
	}
</style>
