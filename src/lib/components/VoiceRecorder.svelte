<script lang="ts">
	import VoicePlayer from './VoicePlayer.svelte';

	type Action = 'none' | 'new' | 'keep' | 'remove';
	type Phase = 'idle' | 'asking' | 'recording' | 'recorded' | 'error';

	interface Props {
		/** Form field name for the audio file. */
		name?: string;
		maxSeconds?: number;
		/** A voice note already saved (editing). */
		existing?: { url: string; seconds: number } | null;
		onchange?: (state: Action) => void;
	}
	let { name = 'voice', maxSeconds = 180, existing = null, onchange }: Props = $props();

	const METER_BARS = 32;

	let phase = $state<Phase>('idle');
	let errorMsg = $state('');
	let elapsed = $state(0);
	let levels = $state<number[]>(Array(METER_BARS).fill(0));
	let peaks: number[] = [];
	let recordedPeaks = $state<number[]>([]);
	let blob = $state<Blob | null>(null);
	let blobUrl = $state<string | null>(null);
	let recordedSeconds = $state(0);
	let removedExisting = $state(false);
	let attached = $state(false);

	let fileInput = $state<HTMLInputElement>();
	let stream: MediaStream | null = null;
	let recorder: MediaRecorder | null = null;
	let audioCtx: AudioContext | null = null;
	let analyser: AnalyserNode | null = null;
	let chunks: Blob[] = [];
	let startedAt = 0;
	let raf = 0;
	let destroyed = false;

	const action = $derived<Action>(blob ? 'new' : existing ? (removedExisting ? 'remove' : 'keep') : 'none');
	const remaining = $derived(Math.max(0, maxSeconds - elapsed));

	let lastAction: Action | null = null;
	$effect(() => {
		const a = action;
		if (a !== lastAction) {
			lastAction = a;
			onchange?.(a);
		}
	});

	function fmt(t: number): string {
		const s = Math.max(0, Math.floor(t));
		return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
	}

	function pickMime(): string {
		if (typeof MediaRecorder === 'undefined') return '';
		for (const t of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg']) {
			if (MediaRecorder.isTypeSupported?.(t)) return t;
		}
		return '';
	}

	function extFor(type: string): string {
		if (type.includes('mp4')) return 'm4a';
		if (type.includes('ogg')) return 'ogg';
		return 'webm';
	}

	/** The recording as a File, or null. Use it in a `use:enhance` handler when DataTransfer isn't available. */
	export function getFile(): File | null {
		if (!blob) return null;
		const type = blob.type.split(';')[0] || 'audio/webm';
		return new File([blob], `voice.${extFor(type)}`, { type });
	}

	/**
	 * Puts the recording into the hidden file input so it goes with a plain form POST.
	 * Fallback: older browsers can't assign `input.files` from a DataTransfer. Then `attached`
	 * stays false and the parent must append `getFile()` to the FormData in its
	 * `use:enhance` submit handler (`formData.set('voice', file)`).
	 */
	function attach() {
		if (!fileInput) return;
		attached = false;
		try {
			const dt = new DataTransfer();
			const f = getFile();
			if (f) dt.items.add(f);
			fileInput.files = dt.files;
			attached = !f || fileInput.files?.length === 1;
		} catch {
			if (!blob) fileInput.value = '';
		}
	}

	function releaseMic() {
		cancelAnimationFrame(raf);
		stream?.getTracks().forEach((t) => t.stop());
		stream = null;
		analyser = null;
		if (audioCtx && audioCtx.state !== 'closed') audioCtx.close().catch(() => {});
		audioCtx = null;
	}

	function clearRecording() {
		if (blobUrl) URL.revokeObjectURL(blobUrl);
		blobUrl = null;
		blob = null;
		recordedSeconds = 0;
		recordedPeaks = [];
		attach();
	}

	async function start() {
		errorMsg = '';
		if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
			phase = 'error';
			errorMsg = "This browser can't record audio here. Try a recent Chrome, Safari or Firefox.";
			return;
		}
		phase = 'asking';
		try {
			stream = await navigator.mediaDevices.getUserMedia({
				audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
			});
		} catch (e) {
			const n = (e as DOMException)?.name;
			phase = 'error';
			errorMsg =
				n === 'NotAllowedError' || n === 'SecurityError'
					? 'Microphone access was blocked. Allow it in your browser’s site settings, then try again.'
					: n === 'NotFoundError' || n === 'OverconstrainedError'
						? 'We couldn’t find a microphone on this device.'
						: n === 'NotReadableError'
							? 'Your microphone is busy in another app. Close it and try again.'
							: 'We couldn’t start the microphone. Please try again.';
			return;
		}
		if (destroyed) return releaseMic();

		const mimeType = pickMime();
		try {
			recorder = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 64000 } : undefined);
		} catch {
			recorder = new MediaRecorder(stream);
		}
		chunks = [];
		recorder.ondataavailable = (e) => {
			if (e.data.size) chunks.push(e.data);
		};
		recorder.onstop = finish;

		try {
			audioCtx = new AudioContext();
			const src = audioCtx.createMediaStreamSource(stream);
			analyser = audioCtx.createAnalyser();
			analyser.fftSize = 1024;
			src.connect(analyser);
		} catch {
			analyser = null; // meter is decoration only
		}

		clearRecording();
		peaks = [];
		levels = Array(METER_BARS).fill(0);
		elapsed = 0;
		recorder.start(250);
		startedAt = performance.now();
		phase = 'recording';
		loop();
	}

	const buf = new Uint8Array(1024);
	let lastPeakAt = 0;
	function loop() {
		const now = performance.now();
		elapsed = (now - startedAt) / 1000;
		if (analyser) {
			analyser.getByteTimeDomainData(buf);
			let sum = 0;
			for (let i = 0; i < buf.length; i++) {
				const v = (buf[i] - 128) / 128;
				sum += v * v;
			}
			const lvl = Math.min(1, Math.sqrt(sum / buf.length) * 4.5);
			if (now - lastPeakAt > 90) {
				lastPeakAt = now;
				levels = [...levels.slice(1), lvl];
				peaks.push(lvl);
			}
		}
		if (elapsed >= maxSeconds) return stop();
		raf = requestAnimationFrame(loop);
	}

	function stop() {
		cancelAnimationFrame(raf);
		recordedSeconds = Math.min(maxSeconds, Math.max(1, Math.round((performance.now() - startedAt) / 1000)));
		if (recorder && recorder.state !== 'inactive') recorder.stop();
		else finish();
	}

	function finish() {
		const type = recorder?.mimeType || chunks[0]?.type || 'audio/webm';
		releaseMic();
		recorder = null;
		if (destroyed) return;
		const b = new Blob(chunks, { type });
		chunks = [];
		if (!b.size) {
			phase = 'error';
			errorMsg = 'Nothing was recorded. Please try again.';
			return;
		}
		blob = b;
		blobUrl = URL.createObjectURL(b);
		const top = Math.max(0.05, ...peaks);
		recordedPeaks = peaks.map((p) => p / top);
		phase = 'recorded';
		attach();
	}

	function discard() {
		clearRecording();
		phase = 'idle';
	}

	// Client-only cleanup (effects don't run during SSR).
	$effect(() => () => {
		destroyed = true;
		if (recorder && recorder.state !== 'inactive') {
			recorder.onstop = null;
			recorder.stop();
		}
		releaseMic();
		if (blobUrl) URL.revokeObjectURL(blobUrl);
	});
</script>

<section class="vr" aria-labelledby="vr-title">
	<input bind:this={fileInput} type="file" {name} accept="audio/*" hidden tabindex="-1" aria-hidden="true" />
	<input type="hidden" name="voice_seconds" value={blob ? recordedSeconds : existing && !removedExisting ? existing.seconds : 0} />
	<input type="hidden" name="voice_action" value={action} />

	<header class="head">
		<span class="icon" aria-hidden="true">
			<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
				<rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
			</svg>
		</span>
		<div>
			<h3 id="vr-title">Record a voice note</h3>
			<p class="sub">Read it to them in your own voice, or just say a few words. Up to {Math.round(maxSeconds / 60)} minutes.</p>
		</div>
	</header>

	<div class="stage" aria-live="polite">
		{#if phase === 'recording'}
			<div class="rec">
				<p class="timer"><span class="dot" aria-hidden="true"></span>{fmt(elapsed)}</p>
				<div class="meter" aria-hidden="true">
					{#each levels as l, i (i)}
						<span style="transform:scaleY({0.08 + l * 0.92})"></span>
					{/each}
				</div>
				<p class="hint">{remaining <= 15 ? `${Math.ceil(remaining)} seconds left` : 'Recording… speak from the heart'}</p>
				<button type="button" class="mic recording" onclick={stop} aria-label="Stop recording">
					<span class="ring" aria-hidden="true"></span>
					<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" /></svg>
				</button>
			</div>
		{:else if phase === 'recorded' && blobUrl}
			<VoicePlayer src={blobUrl} seconds={recordedSeconds} label="Your voice note" peaks={recordedPeaks} />
			<div class="row">
				<button type="button" class="btn-ghost small" onclick={start}>
					<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
					Re-record
				</button>
				<button type="button" class="btn-ghost small danger" onclick={discard}>
					<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
					Delete
				</button>
			</div>
			{#if existing}<p class="note">This will replace your earlier voice note.</p>{/if}
		{:else if existing && !removedExisting && phase !== 'asking'}
			<VoicePlayer src={existing.url} seconds={existing.seconds} label="Your saved voice note" />
			<div class="row">
				<button type="button" class="btn-ghost small" onclick={start}>Record a new one</button>
				<button type="button" class="btn-ghost small danger" onclick={() => (removedExisting = true)}>Remove</button>
			</div>
			{#if phase === 'error'}<p class="err" role="alert">{errorMsg}</p>{/if}
		{:else}
			<div class="idle">
				<button type="button" class="mic" onclick={start} disabled={phase === 'asking'} aria-label="Start recording a voice note">
					<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
					</svg>
				</button>
				<p class="hint">
					{#if phase === 'asking'}Waiting for your microphone…{:else}Tap to start recording{/if}
				</p>
				{#if phase === 'error'}<p class="err" role="alert">{errorMsg}</p>{/if}
				{#if existing && removedExisting}
					<p class="note">Your saved voice note will be removed. <button type="button" class="link" onclick={() => (removedExisting = false)}>Undo</button></p>
				{/if}
			</div>
		{/if}
	</div>
	{#if blob && !attached}
		<!-- DataTransfer fallback in use: the parent appends getFile() on submit. -->
		<span class="sr-only">Recording ready.</span>
	{/if}
</section>

<style>
	.vr {
		border: 1px solid var(--color-line);
		border-radius: 20px;
		background: color-mix(in srgb, white 58%, transparent);
		padding: 16px;
		box-shadow: 0 1px 0 rgba(0, 0, 0, 0.03);
	}
	.head {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	.icon {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		color: var(--color-wax);
		background: color-mix(in srgb, var(--color-wax) 10%, white);
	}
	h3 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 21px;
		font-weight: 600;
		line-height: 1.2;
	}
	.sub {
		margin: 2px 0 0;
		font-size: 14px;
		color: var(--color-ink-soft);
		line-height: 1.45;
	}
	.stage {
		margin-top: 14px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
	}
	.idle,
	.rec {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		width: 100%;
		padding: 6px 0 4px;
	}
	.mic {
		position: relative;
		display: grid;
		place-items: center;
		width: 72px;
		height: 72px;
		border-radius: 50%;
		color: white;
		background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--color-wax) 68%, white), var(--color-wax) 62%, var(--color-wax-deep));
		box-shadow: 0 10px 24px -10px rgba(168, 71, 58, 0.75);
		transition: transform 0.15s ease;
	}
	.mic:hover:not(:disabled) {
		transform: scale(1.04);
	}
	.mic:active:not(:disabled) {
		transform: scale(0.96);
	}
	.mic:disabled {
		opacity: 0.6;
	}
	.mic.recording {
		width: 64px;
		height: 64px;
	}
	.ring {
		position: absolute;
		inset: -8px;
		border-radius: 50%;
		border: 2px solid color-mix(in srgb, var(--color-wax) 45%, transparent);
		animation: pulse 1.6s ease-out infinite;
		pointer-events: none;
	}
	@keyframes pulse {
		0% {
			transform: scale(0.9);
			opacity: 0.9;
		}
		100% {
			transform: scale(1.35);
			opacity: 0;
		}
	}
	.timer {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 10px;
		font-family: var(--font-display);
		font-size: 44px;
		font-weight: 500;
		line-height: 1;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--color-wax);
		animation: blink 1.2s ease-in-out infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0.25;
		}
	}
	.meter {
		display: flex;
		align-items: center;
		gap: 3px;
		width: 100%;
		max-width: 300px;
		height: 44px;
	}
	.meter span {
		flex: 1;
		height: 100%;
		border-radius: 3px;
		background: color-mix(in srgb, var(--color-wax) 75%, white);
		transform-origin: center;
		transition: transform 0.09s linear;
	}
	.hint {
		margin: 0;
		font-size: 14px;
		color: var(--color-ink-soft);
	}
	.row {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
		justify-content: center;
	}
	.small {
		min-height: 40px;
		padding: 0 16px;
		font-size: 14px;
	}
	.danger {
		color: var(--color-wax-deep);
	}
	.note {
		margin: 0;
		font-size: 13px;
		color: var(--color-ink-soft);
		text-align: center;
	}
	.err {
		margin: 0;
		font-size: 14px;
		color: var(--color-wax-deep);
		text-align: center;
		max-width: 320px;
	}
	.link {
		text-decoration: underline;
		color: var(--color-wax-deep);
		font-weight: 500;
	}
	@media (prefers-reduced-motion: reduce) {
		.ring,
		.dot {
			animation: none;
		}
		.ring {
			opacity: 0.6;
		}
		.meter span {
			transition: none;
		}
	}
</style>
