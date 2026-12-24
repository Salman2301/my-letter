<script lang="ts">
	import { DEFAULT_META, PHOTO_LIMITS, type PhotoFormEntry, type PhotoMeta, type PhotoView } from '$lib/photos';
	import Sheet from '$lib/components/editor/Sheet.svelte';
	import PhotoEditor from './PhotoEditor.svelte';
	import PhotoFrame from './PhotoFrame.svelte';
	import { onMount } from 'svelte';
	import { loadDraftPhotos, saveDraftPhotos } from '$lib/photo-draft';

	/**
	 * The photo panel inside the letter editor form. It renders the form fields itself:
	 * a hidden `photos` JSON field and `photo_<n>` file inputs (see the protocol in $lib/photos).
	 */
	interface Props {
		existing?: PhotoView[];
		onchange?: (count: number) => void;
		/** Called with what to show on the letter preview whenever the list changes. */
		onitems?: (photos: PhotoView[]) => void;
		/** Write page: keep the photos in the browser draft (IndexedDB) and restore them on load. */
		draft?: boolean;
	}
	let { existing = [], onchange, onitems, draft = false }: Props = $props();

	type Item = {
		id: number;
		meta: PhotoMeta;
		w: number;
		h: number;
		/** What PhotoFrame shows: a data: URL for new photos (the CSP blocks blob: images), the stored URL otherwise. */
		preview: string;
	} & ({ kind: 'keep'; index: number; url: string } | { kind: 'new'; file: File });

	let nextId = 1;
	// Seeded once from `existing`; afterwards the panel owns the list.
	// svelte-ignore state_referenced_locally
	let items = $state<Item[]>(
		existing.slice(0, PHOTO_LIMITS.max).map((p, index) => ({
			id: nextId++,
			kind: 'keep' as const,
			index,
			url: p.url,
			preview: p.url,
			w: p.w,
			h: p.h,
			meta: { frame: p.frame, filter: p.filter, caption: p.caption, rotate: p.rotate }
		}))
	);

	const full = $derived(items.length >= PHOTO_LIMITS.max);

	// ── Editing sheet ──────────────────────────────────────────────────────────
	let sheetOpen = $state(false);
	let editing = $state<{ source: Blob | string; meta: PhotoMeta; targetId: number | null } | null>(null);
	let picker = $state<HTMLInputElement>();
	let dragOver = $state(false);
	let message = $state('');
	let liveMsg = $state('');

	$effect(() => {
		if (!sheetOpen) editing = null;
	});

	function pick() {
		if (full) return;
		picker?.click();
	}

	function openFile(file: File | undefined) {
		message = '';
		if (!file) return;
		if (full) {
			message = `You can add up to ${PHOTO_LIMITS.max} photos.`;
			return;
		}
		if (file.type && !file.type.startsWith('image/')) {
			message = 'That file isn’t a photo. Try a JPEG or PNG.';
			return;
		}
		editing = { source: file, meta: { ...DEFAULT_META }, targetId: null };
		sheetOpen = true;
	}

	function edit(item: Item) {
		const source = item.kind === 'keep' ? item.url : item.file;
		editing = { source, meta: { ...item.meta }, targetId: item.id };
		sheetOpen = true;
	}

	function readAsDataURL(blob: Blob): Promise<string> {
		return new Promise((resolve, reject) => {
			const r = new FileReader();
			r.onload = () => resolve(String(r.result));
			r.onerror = () => reject(r.error);
			r.readAsDataURL(blob);
		});
	}

	async function finish(r: { blob: Blob | null; w: number; h: number; meta: PhotoMeta }) {
		const target = editing?.targetId ?? null;
		sheetOpen = false;
		if (target === null) {
			if (!r.blob || items.length >= PHOTO_LIMITS.max) return;
			const file = new File([r.blob], 'photo.jpg', { type: 'image/jpeg' });
			items.push({ id: nextId++, kind: 'new', file, w: r.w, h: r.h, meta: r.meta, preview: await readAsDataURL(file) });
			announce('Photo added.');
			return;
		}
		const i = items.findIndex((it) => it.id === target);
		if (i < 0) return;
		const old = items[i];
		if (r.blob) {
			// A new crop: an existing photo becomes a fresh upload.
			const file = new File([r.blob], 'photo.jpg', { type: 'image/jpeg' });
			items[i] = { id: old.id, kind: 'new', file, w: r.w, h: r.h, meta: r.meta, preview: await readAsDataURL(file) };
		} else {
			items[i] = { ...old, meta: r.meta };
		}
		announce('Photo updated.');
	}

	/** Opens photo n in the editor (used when the photo is tapped on the letter preview). */
	export function editAt(n: number) {
		const it = items[n];
		if (it) edit(it);
	}

	function remove(id: number) {
		items = items.filter((it) => it.id !== id);
		message = '';
		announce('Photo removed.');
	}

	function move(i: number, dir: -1 | 1) {
		const j = i + dir;
		if (j < 0 || j >= items.length) return;
		const next = [...items];
		[next[i], next[j]] = [next[j], next[i]];
		items = next;
		announce(`Moved to position ${j + 1}.`);
	}

	function announce(s: string) {
		liveMsg = '';
		queueMicrotask(() => (liveMsg = s));
	}

	// ── Form output ────────────────────────────────────────────────────────────
	const plan = $derived.by(() => {
		let n = 0;
		const files: { field: string; file: File }[] = [];
		const entries: PhotoFormEntry[] = items.map((it) => {
			if (it.kind === 'keep') return { src: 'keep', index: it.index, ...it.meta };
			const file = n++;
			files.push({ field: `photo_${file}`, file: new File([it.file], `photo-${file}.jpg`, { type: 'image/jpeg' }) });
			return { src: 'new', file, w: it.w, h: it.h, ...it.meta };
		});
		return { json: JSON.stringify(entries), files };
	});

	/** Fallback for browsers that can't assign files to an input: the caller appends these to its FormData. */
	export function getFiles(): Map<string, File> {
		return new Map(plan.files.map((f) => [f.field, f.file]));
	}

	/** Puts a File into a hidden file input, so the plain form post carries it. */
	function attachFile(file: File) {
		return (node: HTMLInputElement) => {
			try {
				const dt = new DataTransfer();
				dt.items.add(file);
				node.files = dt.files;
			} catch {
				// Old browser: the caller uses getFiles().
			}
		};
	}

	// ── Draft + preview ────────────────────────────────────────────────────────
	let draftReady = $state(!draft);
	onMount(async () => {
		if (!draft) return;
		const saved = await loadDraftPhotos();
		for (const p of saved) {
			if (items.length >= PHOTO_LIMITS.max) break;
			const file = new File([p.blob], 'photo.jpg', { type: 'image/jpeg' });
			items.push({ id: nextId++, kind: 'new', file, w: p.w, h: p.h, meta: p.meta, preview: await readAsDataURL(file) });
		}
		draftReady = true;
	});

	$effect(() => {
		const views: PhotoView[] = items.map((it) => ({ url: it.preview, w: it.w, h: it.h, ...it.meta }));
		onitems?.(views);
		if (!draft || !draftReady) return;
		const list = items.filter((it) => it.kind === 'new').map((it) => ({ blob: it.file as Blob, w: it.w, h: it.h, meta: $state.snapshot(it.meta) }));
		const t = setTimeout(() => saveDraftPhotos(list), 300);
		return () => clearTimeout(t);
	});

	let lastCount = -1;
	$effect(() => {
		const c = items.length;
		if (c !== lastCount) {
			if (lastCount !== -1) onchange?.(c);
			lastCount = c;
		}
	});
</script>

<div class="pa">
	<input type="hidden" name="photos" value={plan.json} />
	{#each plan.files as f (f.field + f.file.size + f.file.lastModified)}
		<input class="hidden-file" type="file" name={f.field} accept="image/jpeg" tabindex="-1" aria-hidden="true" {@attach attachFile(f.file)} />
	{/each}
	<input
		bind:this={picker}
		class="hidden-file"
		type="file"
		accept="image/*"
		tabindex="-1"
		aria-hidden="true"
		onchange={(e) => {
			openFile(e.currentTarget.files?.[0]);
			e.currentTarget.value = '';
		}}
	/>

	{#if items.length === 0}
		<button
			type="button"
			class={['drop', { 'over': dragOver }]}
			onclick={pick}
			ondragover={(e) => {
				e.preventDefault();
				dragOver = true;
			}}
			ondragleave={() => (dragOver = false)}
			ondrop={(e) => {
				e.preventDefault();
				dragOver = false;
				openFile(e.dataTransfer?.files?.[0]);
			}}
		>
			<span class="drop-art" aria-hidden="true">
				<span class="mini mini-a"></span>
				<span class="mini mini-b"></span>
				<span class="plus">
					<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
				</span>
			</span>
			<span class="drop-title">Add a photo</span>
			<span class="drop-sub">Up to {PHOTO_LIMITS.max} little memories, tucked inside your letter</span>
		</button>
	{:else}
		<ul class="cards" aria-label="Attached photos">
			{#each items as it, i (it.id)}
				<li class="card-item">
					<div class="thumb">
						<PhotoFrame src={it.preview} w={it.w} h={it.h} meta={it.meta} size="sm" alt={it.meta.caption || `Photo ${i + 1}`} />
					</div>
					<div class="actions">
						<button type="button" class="act" onclick={() => edit(it)} aria-label="Edit photo {i + 1}">
							<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" /></svg>
							Edit
						</button>
						<button type="button" class="act danger" onclick={() => remove(it.id)} aria-label="Remove photo {i + 1}">
							<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
							Remove
						</button>
					</div>
					{#if items.length > 1}
						<div class="order">
							<button type="button" class="arrow" disabled={i === 0} onclick={() => move(i, -1)} aria-label="Move photo {i + 1} earlier">←</button>
							<button type="button" class="arrow" disabled={i === items.length - 1} onclick={() => move(i, 1)} aria-label="Move photo {i + 1} later">→</button>
						</div>
					{/if}
				</li>
			{/each}
			{#if !full}
				<li class="card-item add-item">
					<button type="button" class="add" onclick={pick}>
						<span class="plus small" aria-hidden="true">
							<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
						</span>
						Add another
						<span class="left">{PHOTO_LIMITS.max - items.length} left</span>
					</button>
				</li>
			{/if}
		</ul>
	{/if}

	{#if message}<p class="field-error" role="alert">{message}</p>{/if}
	<p class="sr" aria-live="polite">{liveMsg}</p>
</div>

<Sheet bind:open={sheetOpen} title={editing?.targetId ? 'Edit photo' : 'Add a photo'}>
	{#if editing}
		<PhotoEditor source={editing.source} initialMeta={editing.meta} ondone={finish} oncancel={() => (sheetOpen = false)} />
	{/if}
</Sheet>

<style>
	.hidden-file {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
		pointer-events: none;
		overflow: hidden;
	}
	.pa {
		position: relative;
	}
	.drop {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 26px 18px 24px;
		border-radius: 18px;
		border: 1.5px dashed color-mix(in srgb, var(--color-wax) 45%, var(--color-line));
		background:
			radial-gradient(120% 80% at 50% 0%, rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.35)),
			var(--color-cream);
		color: var(--color-ink);
		transition: border-color 0.2s, background-color 0.2s, transform 0.2s;
	}
	.drop:hover,
	.drop.over {
		border-color: var(--color-wax);
		background-color: #fff;
	}
	.drop.over {
		transform: scale(1.01);
	}
	.drop-art {
		position: relative;
		width: 110px;
		height: 74px;
		margin-bottom: 6px;
	}
	.mini {
		position: absolute;
		top: 4px;
		width: 50px;
		height: 60px;
		background: #fff;
		border-radius: 3px;
		box-shadow: 0 6px 14px -6px rgba(40, 28, 15, 0.4), 0 0 0 1px rgba(40, 28, 15, 0.06);
	}
	.mini::before {
		content: '';
		position: absolute;
		inset: 5px 5px 15px;
		border-radius: 1px;
	}
	.mini-a {
		left: 8px;
		transform: rotate(-9deg);
	}
	.mini-a::before {
		background: linear-gradient(160deg, #f3c9a6, #d98f7a 60%, #9a6b70);
	}
	.mini-b {
		right: 8px;
		transform: rotate(7deg);
	}
	.mini-b::before {
		background: linear-gradient(170deg, #bcd9e3, #8fb3a2 55%, #6d8a6b);
	}
	.plus {
		position: absolute;
		left: 50%;
		bottom: -2px;
		translate: -50% 0;
		width: 38px;
		height: 38px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--color-wax);
		color: #fff;
		box-shadow: 0 6px 14px -4px rgba(168, 71, 58, 0.6);
	}
	.plus.small {
		position: static;
		translate: none;
		width: 34px;
		height: 34px;
	}
	.drop-title {
		font-family: var(--font-display);
		font-size: 24px;
		font-weight: 600;
		line-height: 1.1;
	}
	.drop-sub {
		font-size: 14px;
		color: var(--color-ink-soft);
		max-width: 30ch;
		text-align: center;
	}
	.cards {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: 12px;
	}
	@media (max-width: 400px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 10px;
		}
		.act svg {
			display: none;
		}
	}
	.card-item {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 8px;
		padding: 12px 10px 10px;
		border-radius: 16px;
		border: 1px solid var(--color-line);
		background: rgba(255, 255, 255, 0.55);
		min-width: 0;
	}
	.thumb {
		display: grid;
		place-items: center;
		min-height: 150px;
		padding: 6px 4px;
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
	}
	.act {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 4px;
		min-height: 38px;
		border-radius: 999px;
		border: 1px solid var(--color-line);
		background: #fff;
		font-size: 13px;
		font-weight: 500;
		color: var(--color-ink);
	}
	.act:hover {
		border-color: var(--color-ink-faint);
	}
	.act.danger {
		color: var(--color-wax-deep);
	}
	.order {
		display: flex;
		justify-content: center;
		gap: 6px;
	}
	.arrow {
		width: 38px;
		height: 32px;
		border-radius: 999px;
		color: var(--color-ink-soft);
		font-size: 16px;
	}
	.arrow:hover:not(:disabled) {
		background: rgba(0, 0, 0, 0.05);
	}
	.arrow:disabled {
		opacity: 0.3;
	}
	.add-item {
		padding: 0;
		border-style: dashed;
		border-color: color-mix(in srgb, var(--color-wax) 40%, var(--color-line));
		background: transparent;
	}
	.add {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 200px;
		border-radius: 16px;
		font-weight: 500;
		color: var(--color-ink);
	}
	.add:hover {
		background: rgba(255, 255, 255, 0.6);
	}
	.add .plus {
		background: var(--color-wax);
		color: #fff;
	}
	.left {
		font-size: 12.5px;
		font-weight: 400;
		color: var(--color-ink-faint);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
		margin: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.drop {
			transition: none;
		}
	}
</style>
