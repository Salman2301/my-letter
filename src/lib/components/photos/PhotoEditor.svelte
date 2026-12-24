<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { DEFAULT_META, FILTERS, FRAMES, PHOTO_LIMITS, cleanMeta, filterCss, type PhotoMeta } from '$lib/photos';
	import PhotoFrame from './PhotoFrame.svelte';

	/** Crop, filter and frame one photo. The crop is baked into a JPEG; everything else stays metadata. */
	interface Props {
		source: Blob | string;
		initialMeta?: PhotoMeta;
		cropOnly?: boolean;
		ondone: (r: { blob: Blob | null; w: number; h: number; meta: PhotoMeta }) => void;
		oncancel: () => void;
	}
	let { source, initialMeta, ondone, oncancel }: Props = $props();

	type Tab = 'crop' | 'filter' | 'frame';
	type Aspect = 'original' | '1:1' | '4:5' | '3:4' | '16:9';
	const ASPECTS: { id: Aspect; label: string }[] = [
		{ id: 'original', label: 'Original' },
		{ id: '1:1', label: 'Square' },
		{ id: '4:5', label: '4:5' },
		{ id: '3:4', label: '3:4' },
		{ id: '16:9', label: '16:9' }
	];
	const MAX_ZOOM = 4;
	const uid = Math.random().toString(36).slice(2, 8);

	let tab = $state<Tab>('crop');
	let phase = $state<'loading' | 'ready' | 'error' | 'saving'>('loading');
	let errorMsg = $state('');
	// svelte-ignore state_referenced_locally
	let meta = $state<PhotoMeta>(cleanMeta(initialMeta ?? DEFAULT_META));

	// Decoded image (EXIF orientation already applied) and its natural size.
	let img: CanvasImageSource | null = null;
	let srcW = $state(0);
	let srcH = $state(0);

	// Crop state, in "rotated source" pixels.
	let rot = $state(0); // 0, 90, 180, 270
	let aspect = $state<Aspect>('original');
	let zoom = $state(1);
	let cx = $state(0);
	let cy = $state(0);

	const rw = $derived(rot % 180 === 0 ? srcW : srcH);
	const rh = $derived(rot % 180 === 0 ? srcH : srcW);
	const ratio = $derived.by(() => {
		if (aspect === 'original') return rw && rh ? rw / rh : 1;
		const [a, b] = aspect.split(':').map(Number);
		return a / b;
	});
	// Biggest rect of this ratio inside the image, divided by zoom.
	const baseW = $derived(rw / rh > ratio ? rh * ratio : rw);
	const baseH = $derived(rw / rh > ratio ? rh : rw / ratio);
	const cropW = $derived(baseW / zoom);
	const cropH = $derived(baseH / zoom);
	const untouched = $derived(rot === 0 && aspect === 'original' && zoom <= 1.0001);

	let stage = $state<HTMLDivElement>();
	let canvas = $state<HTMLCanvasElement>();
	let stageW = $state(0);
	let stageH = $state(0);
	let snapshot = $state(''); // data URL of the current crop, for filter thumbs and frame preview
	let snapW = $state(0);
	let snapH = $state(0);

	const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
	function clampCenter() {
		cx = clamp(cx, cropW / 2, rw - cropW / 2);
		cy = clamp(cy, cropH / 2, rh - cropH / 2);
	}

	function resetCrop() {
		rot = 0;
		aspect = 'original';
		zoom = 1;
		cx = srcW / 2;
		cy = srcH / 2;
	}

	/** Draws the current crop into a canvas of outW×outH. Shared by the preview and the export. */
	function drawCrop(ctx: CanvasRenderingContext2D, outW: number, outH: number, background = false) {
		if (!img) return;
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		if (background) {
			ctx.fillStyle = '#ffffff';
			ctx.fillRect(0, 0, outW, outH);
		} else {
			ctx.clearRect(0, 0, outW, outH);
		}
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'high';
		ctx.scale(outW / cropW, outH / cropH);
		ctx.translate(-(cx - cropW / 2), -(cy - cropH / 2));
		ctx.translate(rw / 2, rh / 2);
		ctx.rotate((rot * Math.PI) / 180);
		ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
		ctx.restore();
	}

	// ── Loading ──────────────────────────────────────────────────────────────────────
	function readAsDataURL(blob: Blob): Promise<string> {
		return new Promise((resolve, reject) => {
			const r = new FileReader();
			r.onload = () => resolve(String(r.result));
			r.onerror = () => reject(r.error);
			r.readAsDataURL(blob);
		});
	}

	async function decode(blob: Blob): Promise<{ img: CanvasImageSource; w: number; h: number }> {
		if (typeof createImageBitmap === 'function') {
			try {
				const bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
				return { img: bmp, w: bmp.width, h: bmp.height };
			} catch {
				// fall through to <img>
			}
		}
		// <img> fallback. A data: URL because the CSP doesn't allow blob: images.
		const el = new Image();
		el.decoding = 'async';
		el.src = await readAsDataURL(blob);
		await el.decode();
		if (!el.naturalWidth) throw new Error('empty image');
		return { img: el, w: el.naturalWidth, h: el.naturalHeight };
	}

	let destroyed = false;
	onMount(async () => {
		try {
			let blob: Blob;
			if (typeof source === 'string') {
				const res = await fetch(source, { credentials: 'same-origin' });
				if (!res.ok) throw new Error('fetch failed');
				blob = await res.blob();
			} else {
				blob = source;
			}
			const d = await decode(blob);
			if (destroyed) return;
			img = d.img;
			srcW = d.w;
			srcH = d.h;
			resetCrop();
			phase = 'ready';
		} catch {
			if (destroyed) return;
			const type = typeof source === 'string' ? '' : source.type;
			errorMsg =
				/heic|heif/i.test(type) || typeof source !== 'string'
					? "This photo format isn't supported here, try a JPEG or PNG."
					: "We couldn't load this photo. Please try again.";
			phase = 'error';
		}
	});
	onDestroy(() => {
		destroyed = true;
		if (img && 'close' in img && typeof img.close === 'function') img.close();
	});

	// ── Preview rendering ────────────────────────────────────────────────────────────
	// Fit the crop shape inside the box.
	let wrapW = $state(0);
	let wrapH = $state(0);
	$effect(() => {
		if (!wrapW || !wrapH) return;
		if (wrapW / wrapH > ratio) {
			stageH = wrapH;
			stageW = wrapH * ratio;
		} else {
			stageW = wrapW;
			stageH = wrapW / ratio;
		}
	});

	let raf = 0;
	$effect(() => {
		// Track everything the drawing depends on.
		void [cx, cy, cropW, cropH, rot, stageW, stageH, phase];
		if (!canvas || phase !== 'ready' || !stageW) return;
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(() => {
			if (!canvas) return;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = Math.round(stageW * dpr);
			const h = Math.round(stageH * dpr);
			if (canvas.width !== w) canvas.width = w;
			if (canvas.height !== h) canvas.height = h;
			const ctx = canvas.getContext('2d');
			if (ctx) drawCrop(ctx, w, h);
		});
	});

	function makeSnapshot() {
		if (!img || !cropW) return;
		const scale = Math.min(1, 640 / Math.max(cropW, cropH));
		const w = Math.max(1, Math.round(cropW * scale));
		const h = Math.max(1, Math.round(cropH * scale));
		const c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		const ctx = c.getContext('2d');
		if (!ctx) return;
		drawCrop(ctx, w, h, true);
		snapshot = c.toDataURL('image/jpeg', 0.82);
		snapW = w;
		snapH = h;
	}

	function go(t: Tab) {
		if (t !== 'crop' && phase === 'ready') makeSnapshot();
		tab = t;
	}

	// ── Crop interactions ────────────────────────────────────────────────────────────
	function setZoom(z: number, ax = 0.5, ay = 0.5) {
		const nz = clamp(z, 1, MAX_ZOOM);
		if (nz === zoom) return;
		// Keep the point under (ax, ay) of the viewport fixed.
		const px = cx - cropW / 2 + ax * cropW;
		const py = cy - cropH / 2 + ay * cropH;
		const nW = baseW / nz;
		const nH = baseH / nz;
		zoom = nz;
		cx = px - ax * nW + nW / 2;
		cy = py - ay * nH + nH / 2;
		clampCenter();
	}

	function setAspect(a: Aspect) {
		aspect = a;
		zoom = 1;
		cx = rw / 2;
		cy = rh / 2;
	}

	function rotate90() {
		// Keep the same relative point centred.
		const fx = rw ? cx / rw : 0.5;
		const fy = rh ? cy / rh : 0.5;
		rot = (rot + 90) % 360;
		// After a clockwise turn, (fx, fy) maps to (1 - fy, fx).
		cx = (1 - fy) * rw;
		cy = fx * rh;
		zoom = 1;
		clampCenter();
	}

	const pointers = new Map<number, { x: number; y: number }>();
	let pinchDist = 0;
	function onPointerDown(e: PointerEvent) {
		if (phase !== 'ready') return;
		stage?.setPointerCapture(e.pointerId);
		pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		if (pointers.size === 2) {
			const [a, b] = [...pointers.values()];
			pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
		}
	}
	function onPointerMove(e: PointerEvent) {
		const prev = pointers.get(e.pointerId);
		if (!prev || !stageW) return;
		const before = [...pointers.values()];
		const mid0 = before.reduce((s, p) => ({ x: s.x + p.x / before.length, y: s.y + p.y / before.length }), { x: 0, y: 0 });
		pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		const after = [...pointers.values()];
		const mid1 = after.reduce((s, p) => ({ x: s.x + p.x / after.length, y: s.y + p.y / after.length }), { x: 0, y: 0 });

		if (after.length >= 2) {
			const [a, b] = after;
			const d = Math.hypot(a.x - b.x, a.y - b.y);
			if (pinchDist > 0) {
				const r = stage!.getBoundingClientRect();
				setZoom(zoom * (d / pinchDist), (mid1.x - r.left) / r.width, (mid1.y - r.top) / r.height);
			}
			pinchDist = d;
		}
		cx -= (mid1.x - mid0.x) * (cropW / stageW);
		cy -= (mid1.y - mid0.y) * (cropH / stageH);
		clampCenter();
	}
	function onPointerUp(e: PointerEvent) {
		pointers.delete(e.pointerId);
		if (pointers.size < 2) pinchDist = 0;
	}
	function onWheel(e: WheelEvent) {
		if (phase !== 'ready') return;
		e.preventDefault();
		const r = stage!.getBoundingClientRect();
		setZoom(zoom * Math.exp(-e.deltaY * 0.0022), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
	}
	function onKey(e: KeyboardEvent) {
		if (phase !== 'ready') return;
		const step = e.shiftKey ? 0.1 : 0.025;
		let handled = true;
		if (e.key === 'ArrowLeft') cx -= cropW * step;
		else if (e.key === 'ArrowRight') cx += cropW * step;
		else if (e.key === 'ArrowUp') cy -= cropH * step;
		else if (e.key === 'ArrowDown') cy += cropH * step;
		else if (e.key === '+' || e.key === '=') setZoom(zoom * 1.1);
		else if (e.key === '-' || e.key === '_') setZoom(zoom / 1.1);
		else if (e.key === '0') resetCrop();
		else handled = false;
		if (handled) {
			e.preventDefault();
			clampCenter();
		}
	}

	// ── Export ───────────────────────────────────────────────────────────────────────
	function toBlob(c: HTMLCanvasElement, q: number): Promise<Blob | null> {
		return new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', q));
	}

	async function exportJpeg(): Promise<{ blob: Blob; w: number; h: number }> {
		let scale = Math.min(1, PHOTO_LIMITS.maxEdge / Math.max(cropW, cropH));
		for (let attempt = 0; attempt < 4; attempt++) {
			const w = Math.max(1, Math.round(cropW * scale));
			const h = Math.max(1, Math.round(cropH * scale));
			const c = document.createElement('canvas');
			c.width = w;
			c.height = h;
			const ctx = c.getContext('2d');
			if (!ctx) throw new Error('no canvas');
			// Re-encoding through a canvas drops EXIF (and GPS) on purpose. The filter is NOT baked in.
			drawCrop(ctx, w, h, true);
			for (const q of [0.85, 0.75, 0.65, 0.55]) {
				const blob = await toBlob(c, q);
				if (!blob) throw new Error('encode failed');
				if (blob.size <= PHOTO_LIMITS.maxBytes) return { blob, w, h };
			}
			scale *= 0.75;
		}
		throw new Error('too big');
	}

	async function done() {
		if (phase !== 'ready') return;
		const m = cleanMeta(meta);
		if (typeof source === 'string' && untouched) {
			ondone({ blob: null, w: srcW, h: srcH, meta: m });
			return;
		}
		phase = 'saving';
		try {
			const r = await exportJpeg();
			if (destroyed) return;
			ondone({ ...r, meta: m });
		} catch {
			errorMsg = "Sorry, we couldn't save this photo. Try a smaller one.";
			phase = 'ready';
		}
	}

	const zoomPct = $derived(Math.round(zoom * 100));
</script>

<div class="pe">
	<div class="tabs" role="tablist" aria-label="Photo editing steps">
		{#each [['crop', 'Crop'], ['filter', 'Filter'], ['frame', 'Frame']] as [id, label] (id)}
			<button
				type="button"
				role="tab"
				id="pe-{uid}-tab-{id}"
				aria-controls="pe-{uid}-panel"
				aria-selected={tab === id}
				class={{ active: tab === id }}
				disabled={phase === 'loading' || phase === 'error'}
				onclick={() => go(id as Tab)}>{label}</button
			>
		{/each}
	</div>

	<div class="panel" id="pe-{uid}-panel" role="tabpanel" aria-labelledby="pe-{uid}-tab-{tab}">
		{#if phase === 'error'}
			<div class="err" role="alert">
				<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
					><rect x="3" y="5" width="18" height="14" rx="2.5" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" /></svg
				>
				<p>{errorMsg}</p>
				<button type="button" class="btn-ghost" onclick={oncancel}>Choose another photo</button>
			</div>
		{:else}
			<div class="crop" hidden={tab !== 'crop'}>
				<div class="stage-wrap" bind:clientWidth={wrapW} bind:clientHeight={wrapH}>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
					<div
						bind:this={stage}
						class={['stage', { 'loading': phase === 'loading' }]}
						style:width="{stageW}px"
						style:height="{stageH}px"
						role="application"
						aria-roledescription="crop area"
						aria-label="Crop area. Drag to move the photo. Arrow keys move it, plus and minus zoom, 0 resets."
						tabindex="0"
						onpointerdown={onPointerDown}
						onpointermove={onPointerMove}
						onpointerup={onPointerUp}
						onpointercancel={onPointerUp}
						onwheel={onWheel}
						onkeydown={onKey}
					>
						<canvas bind:this={canvas} style:filter={filterCss(meta.filter)}></canvas>
						<span class="grid" aria-hidden="true"></span>
						{#if phase === 'loading'}<span class="spin" aria-label="Loading photo"></span>{/if}
					</div>
				</div>

				<div class="aspects" role="radiogroup" aria-label="Crop shape">
					{#each ASPECTS as a (a.id)}
						<button type="button" role="radio" aria-checked={aspect === a.id} class={['chip', { 'on': aspect === a.id }]} onclick={() => setAspect(a.id)}>
							<span class="shape shape-{a.id.replace(':', '-')}" aria-hidden="true"></span>{a.label}
						</button>
					{/each}
				</div>

				<div class="row">
					<label class="zoom" for="pe-{uid}-zoom">
						<span class="sr">Zoom</span>
						<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.3-4.3M8.5 11h5" /></svg>
						<input
							id="pe-{uid}-zoom"
							type="range"
							min="1"
							max={MAX_ZOOM}
							step="0.01"
							value={zoom}
							aria-valuetext="{zoomPct}%"
							oninput={(e) => setZoom(+e.currentTarget.value)}
						/>
						<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.3-4.3M8.5 11h5M11 8.5v5" /></svg>
					</label>
					<button type="button" class="icon-btn" onclick={rotate90} aria-label="Rotate 90 degrees" title="Rotate 90°">
						<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
					</button>
					<button type="button" class="icon-btn" onclick={resetCrop} aria-label="Reset crop" title="Reset" disabled={untouched && cx === srcW / 2 && cy === srcH / 2}>
						<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7" /><path d="M4 4v5h5" /></svg>
					</button>
				</div>
			</div>

			{#if tab === 'filter'}
				<div class="filter-preview">
					<img src={snapshot} alt="" width={snapW} height={snapH} style:filter={filterCss(meta.filter)} />
				</div>
				<div class="filters" role="radiogroup" aria-label="Filter">
					{#each FILTERS as f (f.id)}
						<button type="button" role="radio" aria-checked={meta.filter === f.id} class={['fthumb', { 'on': meta.filter === f.id }]} onclick={() => (meta.filter = f.id)}>
							<span class="fimg"><img src={snapshot} alt="" style:filter={f.css} /></span>
							<span class="flabel">{f.label}</span>
						</button>
					{/each}
				</div>
			{:else if tab === 'frame'}
				<div class="frame-preview">
					<PhotoFrame src={snapshot} w={snapW} h={snapH} {meta} size={snapW > snapH * 1.2 ? 'lg' : 'md'} alt="Preview" />
				</div>
				<div class="frames" role="radiogroup" aria-label="Frame">
					{#each FRAMES as f (f.id)}
						<button type="button" role="radio" aria-checked={meta.frame === f.id} class={['chip', { 'on': meta.frame === f.id }]} onclick={() => (meta.frame = f.id)}>
							<span class="ficon ficon-{f.id}" aria-hidden="true"></span>{f.label}
						</button>
					{/each}
				</div>
				<div class="fields">
					<div>
						<label class="field-label" for="pe-{uid}-cap">Caption <span class="opt">(optional)</span></label>
						<input
							id="pe-{uid}-cap"
							class="field caption"
							type="text"
							maxlength={PHOTO_LIMITS.caption}
							placeholder="Summer, 2019"
							bind:value={meta.caption}
							autocomplete="off"
						/>
						<p class="count" aria-live="polite">{meta.caption.length}/{PHOTO_LIMITS.caption}</p>
					</div>
					<div>
						<label class="field-label" for="pe-{uid}-tilt">Tilt <span class="opt">{meta.rotate > 0 ? '+' : ''}{meta.rotate}°</span></label>
						<input id="pe-{uid}-tilt" class="tilt" type="range" min="-8" max="8" step="0.5" bind:value={meta.rotate} aria-valuetext="{meta.rotate} degrees" />
					</div>
				</div>
			{/if}
		{/if}
	</div>

	{#if errorMsg && phase === 'ready'}<p class="field-error" role="alert">{errorMsg}</p>{/if}

	<div class="foot">
		<button type="button" class="btn-ghost" onclick={oncancel}>Cancel</button>
		{#if tab !== 'frame' && phase !== 'error'}
			<button type="button" class="btn-ghost next" disabled={phase !== 'ready'} onclick={() => go(tab === 'crop' ? 'filter' : 'frame')}>Next</button>
		{/if}
		<button type="button" class="btn-primary" disabled={phase !== 'ready'} onclick={done}>
			{phase === 'saving' ? 'Saving…' : 'Done'}
		</button>
	</div>
</div>

<style>
	.pe {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.tabs {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		padding: 4px;
		border-radius: 999px;
		background: var(--color-cream-deep);
	}
	.tabs button {
		min-height: 40px;
		border-radius: 999px;
		font-size: 15px;
		font-weight: 500;
		color: var(--color-ink-soft);
		transition: background 0.2s, color 0.2s;
	}
	.tabs button.active {
		background: #fff;
		color: var(--color-ink);
		box-shadow: 0 1px 3px rgba(40, 28, 15, 0.14);
	}
	.panel {
		min-height: 300px;
	}
	.crop[hidden] {
		display: none;
	}
	.stage-wrap {
		position: relative;
		display: grid;
		place-items: center;
		height: min(52dvh, 420px);
		border-radius: 16px;
		background:
			repeating-conic-gradient(#e9dfcf 0 25%, #f1e9dc 0 50%) 0 0 / 18px 18px;
		overflow: hidden;
	}
	.stage {
		position: relative;
		touch-action: none;
		cursor: grab;
		box-shadow: 0 0 0 9999px rgba(43, 38, 34, 0.08), 0 8px 24px -10px rgba(40, 28, 15, 0.5);
		background: #ddd3c3;
	}
	.stage:active {
		cursor: grabbing;
	}
	.stage:focus-visible {
		outline: 3px solid var(--color-wax);
		outline-offset: 3px;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
	}
	.grid {
		position: absolute;
		inset: 0;
		pointer-events: none;
		border: 1.5px solid rgba(255, 255, 255, 0.9);
		background:
			linear-gradient(90deg, transparent calc(33.33% - 0.5px), rgba(255, 255, 255, 0.55) 0 calc(33.33% + 0.5px), transparent 0 calc(66.66% - 0.5px), rgba(255, 255, 255, 0.55) 0 calc(66.66% + 0.5px), transparent 0),
			linear-gradient(180deg, transparent calc(33.33% - 0.5px), rgba(255, 255, 255, 0.55) 0 calc(33.33% + 0.5px), transparent 0 calc(66.66% - 0.5px), rgba(255, 255, 255, 0.55) 0 calc(66.66% + 0.5px), transparent 0);
		opacity: 0.85;
	}
	.spin {
		position: absolute;
		inset: 0;
		margin: auto;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		border: 3px solid rgba(168, 71, 58, 0.2);
		border-top-color: var(--color-wax);
		animation: spin 0.9s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
	.aspects,
	.frames {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		padding: 12px 2px 4px;
		scrollbar-width: none;
	}
	.aspects::-webkit-scrollbar,
	.frames::-webkit-scrollbar,
	.filters::-webkit-scrollbar {
		display: none;
	}
	.chip {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 7px;
		min-height: 40px;
		padding: 0 14px;
		border-radius: 999px;
		border: 1px solid var(--color-line);
		background: rgba(255, 255, 255, 0.7);
		font-size: 14px;
		color: var(--color-ink-soft);
		white-space: nowrap;
	}
	.chip.on {
		border-color: var(--color-wax);
		background: #fff;
		color: var(--color-ink);
		box-shadow: inset 0 0 0 1px var(--color-wax);
	}
	.shape {
		display: inline-block;
		border: 1.6px solid currentColor;
		border-radius: 2px;
		width: 14px;
		height: 14px;
	}
	.shape-original {
		border-style: dashed;
		width: 16px;
		height: 12px;
	}
	.shape-4-5 {
		width: 12px;
		height: 15px;
	}
	.shape-3-4 {
		width: 11px;
		height: 15px;
	}
	.shape-16-9 {
		width: 18px;
		height: 10px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-top: 8px;
	}
	.zoom {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--color-ink-soft);
	}
	input[type='range'] {
		flex: 1;
		min-width: 0;
		height: 32px;
		accent-color: var(--color-wax);
	}
	.icon-btn {
		width: 44px;
		height: 44px;
		flex: none;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid var(--color-line);
		background: rgba(255, 255, 255, 0.7);
		color: var(--color-ink);
	}
	.icon-btn:disabled {
		opacity: 0.4;
	}
	.filter-preview,
	.frame-preview {
		display: grid;
		place-items: center;
		height: min(42dvh, 340px);
		padding: 18px;
		border-radius: 16px;
		background: radial-gradient(120% 100% at 50% 0%, #fbf6ec, var(--color-cream-deep));
		overflow: hidden;
	}
	.filter-preview img {
		max-width: 100%;
		max-height: 100%;
		width: auto;
		height: auto;
		border-radius: 6px;
		box-shadow: 0 10px 26px -12px rgba(40, 28, 15, 0.5);
	}
	.frame-preview {
		height: auto;
		min-height: 260px;
		padding: 26px 18px;
	}
	.filters {
		display: flex;
		gap: 10px;
		overflow-x: auto;
		padding: 14px 2px 6px;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.fthumb {
		flex: none;
		width: 76px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		scroll-snap-align: start;
		font-size: 12.5px;
		color: var(--color-ink-soft);
	}
	.fimg {
		width: 72px;
		height: 72px;
		border-radius: 12px;
		overflow: hidden;
		box-shadow: 0 0 0 1px var(--color-line);
		transition: box-shadow 0.15s;
	}
	.fimg img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.fthumb.on .fimg {
		box-shadow: 0 0 0 2.5px var(--color-wax), 0 4px 10px -4px rgba(168, 71, 58, 0.5);
	}
	.fthumb.on {
		color: var(--color-ink);
		font-weight: 600;
	}
	.flabel {
		white-space: nowrap;
	}
	.ficon {
		width: 14px;
		height: 16px;
		border-radius: 2px;
		background: currentColor;
		opacity: 0.85;
	}
	.ficon-polaroid {
		background: #fff;
		box-shadow: inset 0 0 0 1.5px currentColor;
		border-bottom: 5px solid currentColor;
		opacity: 0.8;
	}
	.ficon-snapshot {
		border-radius: 4px;
		background: transparent;
		box-shadow: inset 0 0 0 1.6px currentColor;
	}
	.ficon-taped {
		background: linear-gradient(135deg, #e9b0a0 0 30%, currentColor 30% 70%, #a8c4b2 70%);
	}
	.ficon-stamp {
		background: radial-gradient(circle, transparent 1.2px, currentColor 1.6px) -2px -2px / 4px 4px;
	}
	.ficon-film {
		width: 18px;
		height: 14px;
		background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 4px) top / 100% 2.5px no-repeat,
			repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 4px) bottom / 100% 2.5px no-repeat,
			linear-gradient(currentColor, currentColor) center / 100% 7px no-repeat;
	}
	.ficon-plain {
		background: transparent;
		box-shadow: 1px 2px 0 currentColor, inset 0 0 0 1.5px currentColor;
	}
	.fields {
		display: grid;
		gap: 12px;
		margin-top: 10px;
	}
	.caption {
		font-family: var(--font-hand);
		font-size: 22px;
		padding-block: 6px;
	}
	.opt {
		color: var(--color-ink-faint);
		font-weight: 400;
	}
	.count {
		text-align: right;
		font-size: 12px;
		color: var(--color-ink-faint);
		margin: 4px 2px 0;
	}
	.tilt {
		width: 100%;
	}
	.err {
		display: grid;
		place-items: center;
		gap: 12px;
		text-align: center;
		padding: 48px 16px;
		color: var(--color-ink-soft);
	}
	.err p {
		max-width: 28ch;
		margin: 0;
		font-size: 16px;
		color: var(--color-ink);
	}
	.foot {
		position: sticky;
		bottom: calc(-20px - env(safe-area-inset-bottom));
		display: flex;
		gap: 10px;
		justify-content: flex-end;
		margin: 0 -18px calc(-20px - env(safe-area-inset-bottom));
		padding: 12px 18px calc(14px + env(safe-area-inset-bottom));
		background: linear-gradient(180deg, rgba(246, 239, 227, 0.85), var(--color-cream) 40%);
		border-top: 1px solid var(--color-line);
	}
	.foot .btn-ghost:first-child {
		margin-right: auto;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
		}
		.tabs button {
			transition: none;
		}
	}
</style>
