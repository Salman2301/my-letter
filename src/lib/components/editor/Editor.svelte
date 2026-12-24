<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount, tick } from 'svelte';
	import {
		EXPIRY_OPTIONS,
		LIMITS,
		STICKER_TRAY,
		fillGreeting,
		type FieldErrors,
		type FormValues
	} from '$lib/letter';
	import { getOccasion } from '$lib/occasions';
	import { resolveStickers, svgUrl, type Design, type Sticker } from '$lib/designs/render';
	import DesignStyle from '../DesignStyle.svelte';
	import DesignPicker from './DesignPicker.svelte';
	import OccasionPicker from './OccasionPicker.svelte';
	import MusicPicker from '../MusicPicker.svelte';
	import VoiceRecorder from '../VoiceRecorder.svelte';
	import PhotoAttachments from '../photos/PhotoAttachments.svelte';
	import type { PhotoView } from '$lib/photos';
	import PhotoSpread from '../photos/PhotoSpread.svelte';
	import { clearDraftPhotos, loadDraftPhotos } from '$lib/photo-draft';

	interface Props {
		mode: 'create' | 'edit';
		initial: FormValues;
		design: Design;
		errors?: FieldErrors | null;
		hasPasscode?: boolean;
		revealAt?: number | null;
		expiresAt?: number | null;
		voice?: { url: string; seconds: number } | null;
		photos?: PhotoView[];
		action?: string;
		submitLabel: string;
		/** extra hidden inputs, e.g. the owner token */
		hidden?: Record<string, string>;
		onsaved?: () => void;
	}
	let {
		mode,
		initial,
		design: initialDesign,
		errors = null,
		hasPasscode = false,
		revealAt: existingReveal = null,
		expiresAt = null,
		voice = null,
		photos = [],
		action = '',
		submitLabel,
		hidden = {},
		onsaved
	}: Props = $props();

	const DRAFT_KEY = 'my-letter:draft:v2';

	// svelte-ignore state_referenced_locally
	let v = $state<FormValues>({ ...initial });
	// svelte-ignore state_referenced_locally
	let design = $state<Design>(initialDesign);
	// svelte-ignore state_referenced_locally
	let stickers = $state<Sticker[] | null>(parseInitialStickers(initial.stickers));
	// svelte-ignore state_referenced_locally
	let music = $state<string | null>(initial.music || null);
	let panel = $state<'' | 'stickers' | 'music' | 'voice' | 'photos'>('');
	let voiceUsed = $state(false);
	let photosUsed = $state(false);
	// svelte-ignore state_referenced_locally
	let photoCount = $state(photos.length);
	let photoPanel = $state<{ getFiles: () => Map<string, File>; editAt: (n: number) => void }>();
	// svelte-ignore state_referenced_locally
	let previewPhotos = $state<PhotoView[]>(photos);
	/** Bumped to throw away the photo panel (Start fresh). */
	let photoKey = $state(0);
	// svelte-ignore state_referenced_locally
	let privacy = $state<'private' | 'passcode' | 'public'>(
		initial.isPublic ? 'public' : hasPasscode ? 'passcode' : 'private'
	);
	// svelte-ignore state_referenced_locally
	let scheduled = $state(!!initial.revealAt || !!existingReveal);
	// svelte-ignore state_referenced_locally
	let revealLocal = $state(toLocalInput(existingReveal ?? (initial.revealAt ? Date.parse(initial.revealAt) : null)));
	let revealTouched = $state(false);
	let expiryTouched = $state(false);
	let submitting = $state(false);
	let restoredDraft = $state(false);
	let selected = $state<number | null>(null);
	let textarea = $state<HTMLTextAreaElement>();
	let paperEl = $state<HTMLElement>();
	let greetingTouched = false;
	let closingTouched = false;
	// svelte-ignore state_referenced_locally
	let designTouched = mode === 'edit';
	const designCache = new Map<string, Design>();

	const occasion = $derived(getOccasion(v.occasion));
	const remaining = $derived(LIMITS.body - v.body.length);
	const shownStickers = $derived(resolveStickers(design, stickers));
	const greetingText = $derived(fillGreeting(v.greeting, v.recipient));
	const minReveal = toLocalInput(Date.now() + 5 * 60_000);

	function parseInitialStickers(raw: string): Sticker[] | null {
		if (!raw || raw === 'design') return null;
		try {
			const a = JSON.parse(raw);
			return Array.isArray(a) ? a : null;
		} catch {
			return null;
		}
	}
	function toLocalInput(ms: number | null): string {
		if (!ms) return '';
		const d = new Date(ms);
		const pad = (n: number) => String(n).padStart(2, '0');
		return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
	}

	onMount(() => {
		if (mode === 'create') {
			try {
				const raw = localStorage.getItem(DRAFT_KEY);
				const d = raw ? (JSON.parse(raw) as { v: FormValues; stickers: Sticker[] | null; music: string | null }) : null;
				if (d?.v?.body?.trim() && (!initial.recipient || d.v.recipient === initial.recipient)) {
					const keepOccasion = new URLSearchParams(location.search).has('occasion') ? v.occasion : d.v.occasion;
					const sameOccasion = keepOccasion === d.v.occasion;
					v = { ...v, ...d.v, occasion: keepOccasion, design: sameOccasion ? d.v.design : v.design };
					stickers = sameOccasion ? d.stickers : null;
					music = d.music;
					restoredDraft = true;
					if (v.design !== design.id) loadDesign(v.design);
				}
				// Photos come back only with their letter; a stale photo draft is dropped.
				if (restoredDraft) loadDraftPhotos().then((p) => p.length && (photosUsed = true));
				else clearDraftPhotos();
			} catch {
				/* storage unavailable */
			}
		}
		autosize();
	});

	$effect(() => {
		if (mode !== 'create') return;
		const snapshot = JSON.stringify({ v, stickers, music });
		const t = setTimeout(() => {
			try {
				localStorage.setItem(DRAFT_KEY, snapshot);
			} catch {
				/* ignore */
			}
		}, 400);
		return () => clearTimeout(t);
	});

	async function loadDesign(id: string) {
		if (id === design.id) return;
		v.design = id;
		let d = designCache.get(id);
		if (!d) {
			try {
				const res = await fetch(`/api/designs/${encodeURIComponent(id)}`);
				if (!res.ok) return;
				d = (await res.json()) as Design;
				designCache.set(id, d);
			} catch {
				return;
			}
		}
		if (v.design !== id) return; // a newer pick won
		design = d;
		// Stickers that point at the old design's drawings no longer make sense.
		if (stickers) stickers = stickers.filter((k) => k.ref == null);
		selected = null;
	}

	function pickDesign(id: string) {
		designTouched = true;
		loadDesign(id);
	}

	function pickOccasion(id: string) {
		const o = getOccasion(id);
		v.occasion = o.id;
		if (!greetingTouched || !v.greeting.trim()) v.greeting = o.greeting;
		if (!closingTouched || !v.closing.trim()) v.closing = o.closing;
		if (!designTouched) {
			stickers = null;
			// first design made for this occasion
			import('$lib/designs/render').then(({ defaultDesignFor }) => loadDesign(defaultDesignFor(o.id)));
		}
	}

	function onGreetingInput(e: Event) {
		greetingTouched = true;
		const text = (e.currentTarget as HTMLInputElement).value;
		const name = v.recipient.trim();
		v.greeting = name && text.includes(name) ? text.replace(name, '{name}') : text;
	}

	function autosize() {
		if (!textarea) return;
		textarea.style.height = 'auto';
		textarea.style.height = Math.max(textarea.scrollHeight, 180) + 'px';
	}

	async function insertPrompt(starter: string) {
		if (!textarea) return;
		const el = textarea;
		const start = el.selectionStart ?? v.body.length;
		const end = el.selectionEnd ?? v.body.length;
		const before = v.body.slice(0, start);
		const sep = before.length === 0 || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
		v.body = before + sep + starter + v.body.slice(end);
		await tick();
		const pos = (before + sep + starter).length;
		el.focus();
		el.setSelectionRange(pos, pos);
		autosize();
	}

	// ---- stickers ----
	function ensureOwnStickers(): Sticker[] {
		if (stickers) return stickers;
		stickers = (design.stickers ?? []).map((k, i) =>
			k.svg ? { ref: i, x: k.x, y: k.y, size: k.size, rotate: k.rotate ?? 0 } : { emoji: k.emoji, x: k.x, y: k.y, size: k.size, rotate: k.rotate ?? 0 }
		);
		return stickers;
	}
	function addSticker(emoji: string) {
		const list = ensureOwnStickers();
		if (list.length >= LIMITS.stickers) return;
		// Drop new stickers into the margins, away from the words, cycling through free spots.
		const spots = [
			[88, 6], [10, 92], [90, 90], [8, 8], [50, 95], [92, 50], [6, 55], [72, 94]
		];
		const free = spots.find(([x, y]) => !list.some((k) => Math.abs(k.x - x) < 9 && Math.abs(k.y - y) < 6)) ?? spots[list.length % spots.length];
		list.push({ emoji, x: free[0], y: free[1], size: 40, rotate: Math.round(Math.random() * 24 - 12) });
		selected = list.length - 1;
	}
	function removeSticker(i: number) {
		ensureOwnStickers().splice(i, 1);
		selected = null;
	}
	function resize(i: number, delta: number) {
		const k = ensureOwnStickers()[i];
		k.size = Math.min(80, Math.max(18, k.size + delta));
	}

	let drag: { i: number; id: number; moved: boolean; x0: number; y0: number } | null = null;
	function onStickerDown(e: PointerEvent, i: number) {
		ensureOwnStickers();
		drag = { i, id: e.pointerId, moved: false, x0: e.clientX, y0: e.clientY };
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		e.preventDefault();
	}
	function onStickerMove(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id || !paperEl || !stickers) return;
		if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 4) return;
		drag.moved = true;
		const r = paperEl.getBoundingClientRect();
		const k = stickers[drag.i];
		k.x = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)) * 10) / 10;
		k.y = Math.round(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) * 10) / 10;
	}
	function onStickerUp(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		if (!drag.moved) selected = selected === drag.i ? null : drag.i;
		drag = null;
	}
	function onStickerKey(e: KeyboardEvent, i: number) {
		const k = ensureOwnStickers()[i];
		const step = e.shiftKey ? 5 : 1;
		if (e.key === 'ArrowLeft') k.x = Math.max(0, k.x - step);
		else if (e.key === 'ArrowRight') k.x = Math.min(100, k.x + step);
		else if (e.key === 'ArrowUp') k.y = Math.max(0, k.y - step);
		else if (e.key === 'ArrowDown') k.y = Math.min(100, k.y + step);
		else if (e.key === 'Delete' || e.key === 'Backspace') removeSticker(i);
		else if (e.key === 'Enter' || e.key === ' ') selected = selected === i ? null : i;
		else return;
		e.preventDefault();
	}

	const revealIso = $derived(scheduled && revealLocal ? new Date(revealLocal).toISOString() : '');
	const revealValue = $derived(
		mode === 'edit' && !revealTouched ? 'keep' : scheduled ? revealIso : ''
	);
	const expiryValue = $derived(mode === 'edit' && !expiryTouched ? 'keep' : v.expiry);

	function togglePanel(p: typeof panel) {
		panel = panel === p ? '' : p;
		if (p === 'voice') voiceUsed = true;
		if (p === 'photos') photosUsed = true;
		selected = null;
	}
</script>

<DesignStyle designs={[design]} />

<form
	method="POST"
	{action}
	enctype="multipart/form-data"
	class="editor"
	use:enhance={({ formData }) => {
		submitting = true;
		// Browsers that can't put files into inputs: add the photos here.
		for (const [field, file] of photoPanel?.getFiles() ?? []) {
			const sent = formData.get(field);
			if (!(sent instanceof File) || sent.size === 0) formData.set(field, file);
		}
		return async ({ result, update }) => {
			submitting = false;
			if (result.type === 'redirect' && mode === 'create') {
				try {
					localStorage.removeItem(DRAFT_KEY);
				} catch {
					/* ignore */
				}
				clearDraftPhotos();
			}
			if (result.type === 'success') onsaved?.();
			await update({ reset: false });
		};
	}}
>
	{#each Object.entries(hidden) as [name, value] (name)}<input type="hidden" {name} {value} />{/each}
	<input type="hidden" name="occasion" value={v.occasion} />
	<input type="hidden" name="design" value={design.id} />
	<input type="hidden" name="greeting" value={v.greeting} />
	<input type="hidden" name="stickers" value={stickers ? JSON.stringify(stickers) : 'design'} />
	<input type="hidden" name="music" value={music ?? ''} />
	<input type="hidden" name="revealAt" value={revealValue} />
	<input type="hidden" name="expiry" value={expiryValue} />
	<input type="hidden" name="isPublic" value={privacy === 'public' ? 'on' : ''} />
	<div class="hp" aria-hidden="true">
		<label>Website <input name="website" tabindex="-1" autocomplete="off" /></label>
	</div>

	{#if restoredDraft}
		<p class="notice" role="status">
			We kept your draft.
			<button
				type="button"
				onclick={() => {
					v = { ...initial };
					stickers = null;
					music = null;
					restoredDraft = false;
					loadDesign(initial.design);
					localStorage.removeItem(DRAFT_KEY);
					clearDraftPhotos();
					photosUsed = false;
					photoCount = 0;
					previewPhotos = [];
					photoKey++;
				}}>Start fresh</button
			>
		</p>
	{/if}

	<div class="top">
		<OccasionPicker value={v.occasion} onpick={pickOccasion} />
		<DesignPicker occasion={v.occasion} value={design.id} onpick={pickDesign} />
	</div>

	<!-- The letter, written right on the stationery -->
	<div class="stage dl-backdrop" data-design={design.id}>
		<label class="to">
			<span class="to-label">To</span>
			<input
				name="recipient"
				class="to-input dl-env-ink"
				bind:value={v.recipient}
				maxlength={LIMITS.recipient}
				placeholder="their name"
				autocomplete="off"
				required
				aria-invalid={!!errors?.recipient}
				aria-describedby={errors?.recipient ? 'err-recipient' : undefined}
			/>
		</label>
		{#if errors?.recipient}<p class="err" id="err-recipient">{errors.recipient}</p>{/if}

		<article class="dl-paper paper" bind:this={paperEl} aria-label="Letter preview">
			{#if design.ornament?.corner}
				{#each ['tl', 'tr', 'bl', 'br'] as c (c)}<img class="dl-corner {c}" alt="" src={svgUrl(design.ornament.corner)} />{/each}
			{/if}
			{#if design.ornament?.top}<img class="dl-orn-top" alt="" src={svgUrl(design.ornament.top)} />{/if}
			<input
				class="dl-greet inline greet"
				value={greetingText}
				oninput={onGreetingInput}
				maxlength={LIMITS.greeting}
				aria-label="Greeting"
			/>
			<div class="dl-body">
				<textarea
					name="body"
					bind:this={textarea}
					bind:value={v.body}
					oninput={autosize}
					class="inline body"
					maxlength={LIMITS.body}
					placeholder={occasion.prompts[0]?.starter ? `${occasion.prompts[0].starter}…` : 'Start writing…'}
					aria-label="Your letter"
					aria-invalid={!!errors?.body}
					aria-describedby={errors?.body ? 'err-body' : undefined}
				></textarea>
			</div>
			{#if design.ornament?.divider}<img class="dl-div" alt="" src={svgUrl(design.ornament.divider)} />{/if}
			<div class="dl-sign sign">
				<input
					name="closing"
					class="dl-closing inline right"
					bind:value={v.closing}
					oninput={() => (closingTouched = true)}
					maxlength={LIMITS.closing}
					placeholder="With love,"
					aria-label="Closing"
				/>
				<input
					name="sender"
					class="dl-sender inline right"
					bind:value={v.sender}
					maxlength={LIMITS.sender}
					placeholder="Your name"
					autocomplete="given-name"
					aria-label="Your name"
				/>
			</div>

			{#if previewPhotos.length}
				<PhotoSpread
					photos={previewPhotos}
					sender={v.sender}
					onselect={(i) => {
						panel = 'photos';
						photoPanel?.editAt(i);
					}}
				/>
			{/if}

			{#each shownStickers as k, i (i)}
				<button
					type="button"
					class={['stk', k.style ?? 'diecut', { sel: selected === i }]}
					style="left:{k.x}%;top:{k.y}%;--r:{k.rotate ?? 0}deg;{k.svg ? `width:${k.size}px;height:${k.size}px` : `font-size:${k.size}px`}"
					aria-label="Sticker {k.emoji ?? 'drawing'}: drag to move, Delete to remove"
					onpointerdown={(e) => onStickerDown(e, i)}
					onpointermove={onStickerMove}
					onpointerup={onStickerUp}
					onpointercancel={onStickerUp}
					onkeydown={(e) => onStickerKey(e, i)}
				>
					{#if k.svg}<img alt="" src={svgUrl(k.svg)} draggable="false" />{:else}{k.emoji}{/if}
				</button>
				{#if selected === i}
					<div class="stk-tools" style="left:{k.x}%;top:{k.y}%">
						<button type="button" aria-label="Smaller" onclick={() => resize(i, -6)}>−</button>
						<button type="button" aria-label="Bigger" onclick={() => resize(i, 6)}>+</button>
						<button type="button" aria-label="Remove sticker" class="del" onclick={() => removeSticker(i)}>✕</button>
					</div>
				{/if}
			{/each}
		</article>
		{#if errors?.body}<p class="err" id="err-body">{errors.body}</p>{/if}
		<p class="meta">
			{#if remaining < 400}{remaining} characters left · {/if}Tap a sticker to resize or remove it, drag to move it.
		</p>
	</div>

	<div class="prompts" role="group" aria-label="Need a nudge?">
		{#each occasion.prompts as p (p.label)}
			<button type="button" class="prompt" onclick={() => insertPrompt(p.starter)}>{p.label}</button>
		{/each}
	</div>

	<!-- Extras: stickers, music, voice -->
	<div class="tools" role="tablist" aria-label="Add extras">
		<button type="button" role="tab" aria-selected={panel === 'stickers'} class={['tool', { on: panel === 'stickers' }]} onclick={() => togglePanel('stickers')}>
			<span aria-hidden="true">😊</span> Stickers
		</button>
		<button type="button" role="tab" aria-selected={panel === 'music'} class={['tool', { on: panel === 'music', set: !!music }]} onclick={() => togglePanel('music')}>
			<span aria-hidden="true">🎵</span> Music{#if music}<i class="dot" aria-label="(on)"></i>{/if}
		</button>
		<button type="button" role="tab" aria-selected={panel === 'voice'} class={['tool', { on: panel === 'voice' }]} onclick={() => togglePanel('voice')}>
			<span aria-hidden="true">🎙️</span> Voice
		</button>
		<button type="button" role="tab" aria-selected={panel === 'photos'} class={['tool', { on: panel === 'photos', set: photoCount > 0 }]} onclick={() => togglePanel('photos')}>
			<span aria-hidden="true">📷</span> Photos{#if photoCount}<i class="dot" aria-label="({photoCount})"></i>{/if}
		</button>
	</div>

	<div class="panel" hidden={panel !== 'stickers'}>
		<div class="tray">
			{#each STICKER_TRAY as e (e)}
				<button type="button" class="tray-item" onclick={() => addSticker(e)} aria-label="Add {e}">{e}</button>
			{/each}
		</div>
		<div class="tray-actions">
			<button type="button" class="link" onclick={() => { stickers = null; selected = null; }}>Use the design’s stickers</button>
			<button type="button" class="link" onclick={() => { stickers = []; selected = null; }}>Remove all</button>
		</div>
	</div>
	<div class="panel" hidden={panel !== 'music'}>
		{#if panel === 'music'}
			<MusicPicker occasion={v.occasion} bind:value={music} />
		{:else if music}
			<!-- keep choice when the panel is closed -->
		{/if}
	</div>
	<!-- The recorder stays mounted once opened so the recording is sent with the form. -->
	<div class="panel" hidden={panel !== 'voice'}>
		{#if voiceUsed || voice}
			<VoiceRecorder existing={voice} />
		{/if}
		{#if errors?.voice}<p class="err">{errors.voice}</p>{/if}
	</div>
	<!-- Mounted once opened (or when editing a letter with photos) so the photos are sent with the form. -->
	<div class="panel" hidden={panel !== 'photos'}>
		{#key photoKey}
			{#if photosUsed || photos.length}
				<PhotoAttachments
					bind:this={photoPanel}
					existing={photos}
					draft={mode === 'create'}
					onchange={(c) => (photoCount = c)}
					onitems={(p) => {
						previewPhotos = p;
						photoCount = p.length;
					}}
				/>
			{/if}
		{/key}
		{#if errors?.photos}<p class="err">{errors.photos}</p>{/if}
	</div>

	<!-- Delivery -->
	<section class="card delivery" aria-labelledby="delivery-h">
		<h2 id="delivery-h">How should it arrive?</h2>

		<fieldset class="min-w-0">
			<legend>Who can read it</legend>
			<div class="seg">
				<label class={{ on: privacy === 'private' }}>
					<input type="radio" bind:group={privacy} value="private" />
					<b>Private link</b><small>Only people with the link</small>
				</label>
				<label class={{ on: privacy === 'passcode' }}>
					<input type="radio" bind:group={privacy} value="passcode" />
					<b>Passcode</b><small>A secret word unlocks it</small>
				</label>
				<label class={{ on: privacy === 'public' }}>
					<input type="radio" bind:group={privacy} value="public" />
					<b>Open letter</b><small>Public, shareable, with comments</small>
				</label>
			</div>
			{#if privacy === 'passcode'}
				<div class="sub">
					<label class="field-label" for="passcode">{mode === 'edit' && hasPasscode ? 'New passcode (leave empty to keep the current one)' : 'Passcode'}</label>
					<input id="passcode" class="field" name="passcode" type="text" autocomplete="off" minlength={LIMITS.passcodeMin} maxlength={LIMITS.passcodeMax} placeholder="e.g. the name of our first café" required={!(mode === 'edit' && hasPasscode)} />
					<p class="hint">Tell them the passcode yourself. We never show it again.</p>
					{#if errors?.passcode}<p class="err">{errors.passcode}</p>{/if}
				</div>
			{:else if mode === 'edit' && hasPasscode}
				<input type="hidden" name="removePasscode" value="on" />
			{/if}
			{#if privacy === 'public'}
				<div class="sub">
					<label class="check"><input type="checkbox" name="allowComments" bind:checked={v.allowComments} /> Let readers leave comments</label>
					<p class="hint">Anyone with the link can read it. You can share it to X, LinkedIn, Facebook or WhatsApp.</p>
				</div>
			{/if}
		</fieldset>

		<fieldset class="min-w-0">
			<legend>When can they open it</legend>
			<div class="seg two">
				<label class={{ on: !scheduled }}>
					<input type="radio" name="when" checked={!scheduled} onchange={() => { scheduled = false; revealTouched = true; }} />
					<b>Right away</b><small>As soon as they get the link</small>
				</label>
				<label class={{ on: scheduled }}>
					<input type="radio" name="when" checked={scheduled} onchange={() => { scheduled = true; revealTouched = true; }} />
					<b>On a date</b><small>It stays sealed until then</small>
				</label>
			</div>
			{#if scheduled}
				<div class="sub">
					<label class="field-label" for="reveal">Opens on</label>
					<input id="reveal" class="field" type="datetime-local" min={minReveal} bind:value={revealLocal} oninput={() => (revealTouched = true)} required />
					<p class="hint">Before then they’ll see a sealed envelope with a countdown.</p>
					{#if errors?.revealAt}<p class="err">{errors.revealAt}</p>{/if}
				</div>
			{/if}
		</fieldset>

		<fieldset class="min-w-0">
			<legend>Extras</legend>
			<label class={['check', { dim: privacy === 'public' }]}>
				<input type="checkbox" name="readOnce" bind:checked={v.readOnce} disabled={privacy === 'public'} />
				<span><b>Read once</b> The words disappear after they read it.</span>
			</label>
			<div class="expiry">
				<label class="field-label" for="expiry">Link expires</label>
				<select
					id="expiry"
					class="field"
					value={mode === 'edit' && !expiryTouched ? 'keep' : v.expiry}
					onchange={(e) => {
						expiryTouched = true;
						v.expiry = (e.currentTarget as HTMLSelectElement).value;
					}}
				>
					{#if mode === 'edit'}
						<option value="keep">{expiresAt ? `Keep current (${new Date(expiresAt).toLocaleDateString()})` : 'Keep current (never)'}</option>
					{/if}
					{#each EXPIRY_OPTIONS as o (o.value)}
						<option value={o.value}>{o.days ? `${o.label} after it can be opened` : 'Never'}</option>
					{/each}
				</select>
			</div>
		</fieldset>
	</section>

	{#if errors?.form}<p class="err form-err" role="alert">{errors.form}</p>{/if}

	<div class="submit">
		<button class="btn-primary seal-btn" disabled={submitting}>
			{#if submitting}Sealing…{:else}{submitLabel}{/if}
		</button>
		{#if mode === 'create'}<p class="hint center">Free. No sign-up. You’ll get a private link to share.</p>{/if}
	</div>
</form>

<style>
	.editor {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.hp {
		position: absolute;
		left: -9999px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
	.notice {
		font-size: 14px;
		color: var(--color-ink-soft);
		background: rgba(255, 255, 255, 0.6);
		border: 1px dashed var(--color-line);
		border-radius: 12px;
		padding: 8px 12px;
	}
	.notice button {
		color: var(--color-wax-deep);
		font-weight: 500;
		margin-left: 6px;
		text-decoration: underline;
	}
	.top {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.stage {
		border-radius: 24px;
		padding: 18px 14px 12px;
		margin: 0 -6px;
		box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04);
	}
	@media (min-width: 640px) {
		.stage {
			padding: 26px 28px 16px;
			margin: 0;
		}
	}
	.to {
		display: flex;
		align-items: baseline;
		gap: 10px;
		margin: 0 4px 14px;
		border-bottom: 1.5px dashed color-mix(in srgb, currentColor 30%, transparent);
	}
	.to-label {
		font-family: var(--font-display);
		font-style: italic;
		font-size: 18px;
		opacity: 0.7;
	}
	.to-input {
		flex: 1;
		min-width: 0;
		background: transparent;
		border: 0;
		outline: none;
		font-size: 34px;
		font-weight: 600;
		line-height: 1.3;
		padding: 2px 0 4px;
	}
	.to-input::placeholder {
		opacity: 0.35;
	}
	.paper {
		min-height: 420px;
	}
	.inline {
		display: block;
		width: 100%;
		background: transparent;
		border: 0;
		outline: none;
		color: inherit;
		font: inherit;
		padding: 0;
		margin: 0;
		border-radius: 4px;
		resize: none;
	}
	.inline:focus-visible {
		background: color-mix(in srgb, var(--accent) 7%, transparent);
		outline: none;
	}
	.inline::placeholder {
		color: var(--muted);
		opacity: 0.75;
	}
	.greet {
		margin-bottom: 0.6em;
	}
	.body {
		min-height: 180px;
		line-height: inherit;
		overflow: hidden;
	}
	.right {
		text-align: right;
	}
	.sign {
		position: relative;
		z-index: 4;
	}
	.stk {
		position: absolute;
		z-index: 5;
		line-height: 1;
		transform: translate(-50%, -50%) rotate(var(--r, 0deg));
		cursor: grab;
		touch-action: none;
		user-select: none;
		padding: 0;
		background: none;
		border-radius: 8px;
	}
	.stk:active {
		cursor: grabbing;
	}
	.stk img {
		display: block;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.stk.sel {
		outline: 2px dashed var(--accent);
		outline-offset: 4px;
	}
	.diecut {
		filter: drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff)
			drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 2px 3px rgba(0, 0, 0, 0.28));
	}
	.soft {
		filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.22));
	}
	.stk-tools {
		position: absolute;
		z-index: 6;
		transform: translate(-50%, calc(-100% - 34px));
		display: flex;
		gap: 2px;
		background: #1f1a17;
		border-radius: 99px;
		padding: 3px;
		box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
	}
	.stk-tools button {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		color: #fff;
		font-size: 18px;
		line-height: 1;
	}
	.stk-tools .del {
		color: #ff9b8f;
		font-size: 15px;
	}
	.meta {
		font-size: 12.5px;
		margin: 10px 4px 0;
		opacity: 0.65;
	}
	.err {
		color: var(--color-wax-deep);
		font-size: 13.5px;
		margin: 6px 4px 0;
	}
	.form-err {
		text-align: center;
		font-size: 15px;
	}
	.prompts {
		display: flex;
		gap: 8px;
		overflow-x: auto;
		scrollbar-width: none;
		margin: -6px -2px 0;
		padding: 2px;
	}
	.prompt {
		flex: none;
		font-size: 13.5px;
		padding: 8px 13px;
		border-radius: 99px;
		background: #fff;
		border: 1px solid var(--color-line);
		color: var(--color-ink-soft);
		white-space: nowrap;
	}
	.prompt:hover {
		border-color: var(--color-wax);
		color: var(--color-ink);
	}
	.tools {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
	}
	.tool {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 48px;
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.7);
		border: 1px solid var(--color-line);
		font-size: 14.5px;
		font-weight: 500;
	}
	.tool.on {
		background: var(--color-ink);
		color: #fff;
		border-color: var(--color-ink);
	}
	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-wax);
		position: absolute;
		top: 8px;
		right: 10px;
	}
	.panel {
		margin-top: -8px;
	}
	.tray {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(46px, 1fr));
		gap: 4px;
		background: rgba(255, 255, 255, 0.7);
		border: 1px solid var(--color-line);
		border-radius: 18px;
		padding: 10px;
	}
	.tray-item {
		font-size: 28px;
		height: 46px;
		border-radius: 12px;
		transition: transform 0.12s;
	}
	.tray-item:hover {
		background: rgba(0, 0, 0, 0.04);
		transform: scale(1.12);
	}
	.tray-actions {
		display: flex;
		justify-content: space-between;
		margin-top: 8px;
	}
	.link {
		font-size: 13.5px;
		color: var(--color-wax-deep);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.delivery {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.delivery h2 {
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 600;
		margin: 0;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
	}
	legend {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-ink-faint);
		margin-bottom: 8px;
	}
	.seg {
		display: grid;
		grid-template-columns: 1fr;
		gap: 8px;
	}
	@media (min-width: 560px) {
		.seg {
			grid-template-columns: repeat(3, 1fr);
		}
		.seg.two {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	.seg label {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 14px;
		border-radius: 14px;
		border: 1px solid var(--color-line);
		background: rgba(255, 255, 255, 0.7);
		cursor: pointer;
	}
	.seg label:has(input:focus-visible) {
		outline: 2px solid var(--color-wax);
		outline-offset: 2px;
	}
	.seg input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.seg b {
		font-size: 15px;
	}
	.seg small {
		font-size: 12.5px;
		color: var(--color-ink-faint);
	}
	.seg label.on {
		border-color: var(--color-wax);
		background: #fff;
		box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-wax) 14%, transparent);
	}
	.sub {
		margin-top: 12px;
	}
	.hint {
		font-size: 13px;
		color: var(--color-ink-faint);
		margin-top: 6px;
	}
	.center {
		text-align: center;
	}
	.check {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		font-size: 14.5px;
		color: var(--color-ink-soft);
	}
	.check input {
		margin-top: 3px;
		width: 18px;
		height: 18px;
		accent-color: var(--color-wax);
	}
	.check b {
		color: var(--color-ink);
		margin-right: 4px;
	}
	.check.dim {
		opacity: 0.5;
	}
	.expiry {
		margin-top: 14px;
		max-width: 340px;
	}
	.submit {
		position: sticky;
		bottom: 0;
		padding: 10px 0 calc(10px + env(safe-area-inset-bottom));
		background: linear-gradient(transparent, var(--color-cream) 35%);
		z-index: 10;
	}
	.seal-btn {
		width: 100%;
		min-height: 54px;
		font-size: 17px;
	}
	@media (max-width: 520px) {
		.tools {
			gap: 6px;
		}
		.tool {
			flex-direction: column;
			gap: 2px;
			min-height: 58px;
			font-size: 13px;
		}
		.tool > span {
			font-size: 19px;
		}
	}
</style>
