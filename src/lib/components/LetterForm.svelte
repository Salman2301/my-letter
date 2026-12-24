<script lang="ts">
	import { enhance } from '$app/forms';
	import { onMount, tick } from 'svelte';
	import { EXPIRY_OPTIONS, LIMITS, type FieldErrors, type FormValues } from '$lib/letter';
	import { OCCASIONS, OCCASION_LIST, PAPERS, PAPER_LIST, type OccasionId } from '$lib/occasions';
	import LetterPaper from './LetterPaper.svelte';

	interface Props {
		mode: 'create' | 'edit';
		initial: FormValues;
		errors?: FieldErrors | null;
		hasPasscode?: boolean;
		expiresAt?: string | null;
		action?: string;
		submitLabel: string;
		/** extra hidden inputs, e.g. the owner token */
		hidden?: Record<string, string>;
		onsaved?: () => void;
	}
	let {
		mode,
		initial,
		errors = null,
		hasPasscode = false,
		expiresAt = null,
		action = '',
		submitLabel,
		hidden = {},
		onsaved
	}: Props = $props();

	const DRAFT_KEY = 'my-letter:draft:v1';

	// svelte-ignore state_referenced_locally
	let v = $state<FormValues>({ ...initial });
	let tab = $state<'write' | 'preview'>('write');
	let submitting = $state(false);
	let showPasscode = $state(false);
	let removePasscode = $state(false);
	let textarea = $state<HTMLTextAreaElement>();
	let restoredDraft = $state(false);

	const occasion = $derived(OCCASIONS[v.occasion]);
	const remaining = $derived(LIMITS.body - v.body.length);

	onMount(() => {
		if (mode !== 'create') return;
		try {
			const raw = localStorage.getItem(DRAFT_KEY);
			if (raw) {
				const d = JSON.parse(raw) as Partial<FormValues>;
				if (d.body?.trim()) {
					v = {
						...v,
						...d,
						occasion: d.occasion && d.occasion in OCCASIONS ? d.occasion : v.occasion
					};
					restoredDraft = true;
				}
			}
		} catch {
			/* storage unavailable */
		}
		autosize();
	});

	$effect(() => {
		if (mode !== 'create') return;
		const snapshot = JSON.stringify(v);
		const t = setTimeout(() => {
			try {
				localStorage.setItem(DRAFT_KEY, snapshot);
			} catch {
				/* ignore */
			}
		}, 400);
		return () => clearTimeout(t);
	});

	function pickOccasion(id: OccasionId) {
		const prev = OCCASIONS[v.occasion];
		const next = OCCASIONS[id];
		// Only carry over style defaults the writer hasn't customised.
		if (v.paper === prev.paper) v.paper = next.paper;
		if (v.script === prev.script) v.script = next.script;
		if (!v.closing || v.closing === prev.closing) v.closing = next.closing;
		v.occasion = id;
	}

	async function insertStarter(text: string) {
		tab = 'write';
		await tick();
		const el = textarea;
		if (!el) return;
		const start = el.selectionStart ?? v.body.length;
		const end = el.selectionEnd ?? v.body.length;
		const before = v.body.slice(0, start);
		const after = v.body.slice(end);
		const sep = before && !before.endsWith('\n') ? '\n\n' : '';
		v.body = before + sep + text + after;
		await tick();
		const pos = (before + sep + text).length;
		el.focus();
		el.setSelectionRange(pos, pos);
		autosize();
	}

	function autosize() {
		if (!textarea) return;
		textarea.style.height = 'auto';
		textarea.style.height = Math.max(textarea.scrollHeight, 260) + 'px';
	}

	function clearDraft() {
		try {
			localStorage.removeItem(DRAFT_KEY);
		} catch {
			/* ignore */
		}
	}

	function startOver() {
		clearDraft();
		v = { ...initial };
		restoredDraft = false;
		tick().then(autosize);
	}
</script>

<form
	method="POST"
	{action}
	class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10"
	use:enhance={() => {
		submitting = true;
		return async ({ result, update }) => {
			if (result.type === 'redirect' && mode === 'create') clearDraft();
			await update({ reset: false });
			submitting = false;
			if (result.type === 'success') onsaved?.();
		};
	}}
>
	{#each Object.entries(hidden) as [name, value] (name)}
		<input type="hidden" {name} {value} />
	{/each}
	<input type="hidden" name="occasion" value={v.occasion} />
	<input type="hidden" name="paper" value={v.paper} />
	<input type="hidden" name="script" value={v.script} />
	<div class="absolute -left-[9999px]" aria-hidden="true">
		<label>Website <input type="text" name="website" tabindex="-1" autocomplete="off" /></label>
	</div>

	<div class="min-w-0 space-y-6">
		{#if restoredDraft}
			<div
				class="text-ink-soft flex items-center justify-between gap-3 rounded-xl bg-white/70 px-4 py-2.5 text-sm"
			>
				<span>We kept your draft from last time.</span>
				<button
					type="button"
					class="text-wax font-medium underline-offset-2 hover:underline"
					onclick={startOver}
				>
					Start over
				</button>
			</div>
		{/if}

		<!-- 1. Occasion -->
		<fieldset class="min-w-0">
			<legend class="field-label">What’s the occasion?</legend>
			<div
				class="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
			>
				{#each OCCASION_LIST as o (o.id)}
					<button
						type="button"
						class={['chip', { active: v.occasion === o.id }]}
						aria-pressed={v.occasion === o.id}
						onclick={() => pickOccasion(o.id)}
						style="--sw:{PAPERS[o.paper].accent}"
					>
						{o.name}
					</button>
				{/each}
			</div>
		</fieldset>

		<!-- Mobile tabs -->
		<div
			class="border-line bg-cream/90 sticky top-2 z-20 flex rounded-full border p-1 backdrop-blur lg:hidden"
			role="tablist"
		>
			<button
				type="button"
				role="tab"
				aria-selected={tab === 'write'}
				class={['tab', { on: tab === 'write' }]}
				onclick={() => (tab = 'write')}
			>
				Write
			</button>
			<button
				type="button"
				role="tab"
				aria-selected={tab === 'preview'}
				class={['tab', { on: tab === 'preview' }]}
				onclick={() => (tab = 'preview')}
			>
				Preview
			</button>
		</div>

		<div class={['space-y-6', { 'max-lg:hidden': tab !== 'write' }]}>
			<!-- 2. Letter -->
			<div class="card space-y-4">
				<div>
					<label class="field-label" for="recipient">Dear…</label>
					<input
						id="recipient"
						name="recipient"
						class="field font-serif text-lg"
						placeholder="Their name"
						maxlength={LIMITS.recipient}
						autocomplete="off"
						required
						bind:value={v.recipient}
						aria-invalid={!!errors?.recipient}
					/>
					{#if errors?.recipient}<p class="field-error">{errors.recipient}</p>{/if}
				</div>

				<div>
					<div class="mb-1.5 flex items-end justify-between">
						<label class="field-label mb-0" for="body">Your letter</label>
						<span class={['text-xs tabular-nums', remaining < 200 ? 'text-wax' : 'text-ink-faint']}>
							{remaining < 1000 ? `${remaining} left` : ''}
						</span>
					</div>
					<textarea
						id="body"
						name="body"
						bind:this={textarea}
						bind:value={v.body}
						oninput={autosize}
						class="field min-h-[260px] resize-none font-serif text-[17px] leading-relaxed"
						placeholder="Start anywhere. You can always edit it later."
						maxlength={LIMITS.body}
						required
						aria-invalid={!!errors?.body}></textarea>
					{#if errors?.body}<p class="field-error">{errors.body}</p>{/if}
				</div>

				<div>
					<p class="text-ink-faint mb-2 text-[13px]">Stuck? Tap a prompt to start a sentence.</p>
					<ul class="flex flex-wrap gap-2">
						{#each occasion.prompts as pr (pr.label)}
							<li>
								<button type="button" class="prompt" onclick={() => insertStarter(pr.starter)}>
									<span aria-hidden="true">+</span>
									{pr.label}
								</button>
							</li>
						{/each}
					</ul>
				</div>

				<div class="grid grid-cols-2 gap-3">
					<div>
						<label class="field-label" for="closing">Sign-off</label>
						<input
							id="closing"
							name="closing"
							class="field"
							placeholder={occasion.closing}
							maxlength={LIMITS.closing}
							bind:value={v.closing}
						/>
						{#if errors?.closing}<p class="field-error">{errors.closing}</p>{/if}
					</div>
					<div>
						<label class="field-label" for="sender">
							Your name <span class="text-ink-faint font-normal">(optional)</span>
						</label>
						<input
							id="sender"
							name="sender"
							class="field"
							placeholder="Leave blank to stay anonymous"
							maxlength={LIMITS.sender}
							autocomplete="given-name"
							bind:value={v.sender}
						/>
						{#if errors?.sender}<p class="field-error">{errors.sender}</p>{/if}
					</div>
				</div>
			</div>

			<!-- 3. Look -->
			<div class="card space-y-4">
				<div>
					<span class="field-label">Paper</span>
					<div class="flex flex-wrap gap-2.5">
						{#each PAPER_LIST as pp (pp.id)}
							<button
								type="button"
								class={['swatch', { active: v.paper === pp.id }]}
								style="--bg:{pp.bg};--ac:{pp.accent}"
								aria-label="{pp.name} paper"
								aria-pressed={v.paper === pp.id}
								title={pp.name}
								onclick={() => (v.paper = pp.id)}
							></button>
						{/each}
					</div>
				</div>
				<div>
					<span class="field-label">Writing</span>
					<div class="border-line inline-flex rounded-full border bg-white/70 p-1">
						<button
							type="button"
							class={['tab px-4 font-serif', { on: v.script === 'serif' }]}
							aria-pressed={v.script === 'serif'}
							onclick={() => (v.script = 'serif')}
						>
							Elegant
						</button>
						<button
							type="button"
							class={['tab font-hand px-4 text-lg', { on: v.script === 'hand' }]}
							aria-pressed={v.script === 'hand'}
							onclick={() => (v.script = 'hand')}
						>
							Handwritten
						</button>
					</div>
				</div>
			</div>

			<!-- 4. Privacy -->
			<div class="card space-y-4">
				<div>
					<p class="field-label">Privacy</p>
					<p class="text-ink-soft text-sm">
						Your letter gets a private, unguessable link. It isn’t listed or searchable anywhere.
					</p>
				</div>

				{#if mode === 'edit' && hasPasscode}
					<div class="space-y-2">
						<p class="text-sm">🔒 This letter has a passcode.</p>
						<label class="flex items-center gap-2 text-sm">
							<input
								type="checkbox"
								name="removePasscode"
								bind:checked={removePasscode}
								class="accent-wax size-4"
							/>
							Remove the passcode
						</label>
						{#if !removePasscode}
							<input
								name="passcode"
								type="password"
								class="field"
								placeholder="New passcode (leave blank to keep)"
								minlength={LIMITS.passcodeMin}
								maxlength={LIMITS.passcodeMax}
								autocomplete="new-password"
							/>
						{/if}
					</div>
				{:else}
					<label class="flex items-center gap-2 text-sm">
						<input type="checkbox" bind:checked={showPasscode} class="accent-wax size-4" />
						Lock it with a passcode
					</label>
					{#if showPasscode}
						<div>
							<input
								name="passcode"
								type="password"
								class="field"
								placeholder="Something only they would know"
								minlength={LIMITS.passcodeMin}
								maxlength={LIMITS.passcodeMax}
								autocomplete="new-password"
								aria-label="Passcode"
								aria-invalid={!!errors?.passcode}
							/>
							<p class="text-ink-faint mt-1.5 text-[13px]">
								Share it with them separately. We can’t recover it for you.
							</p>
						</div>
					{/if}
				{/if}
				{#if errors?.passcode}<p class="field-error">{errors.passcode}</p>{/if}

				<div>
					<label class="field-label" for="expiry">Link expires</label>
					<select id="expiry" name="expiry" class="field" bind:value={v.expiry}>
						{#if mode === 'edit'}
							<option value="keep">
								{expiresAt
									? `Keep current (${new Date(expiresAt).toLocaleString()})`
									: 'Keep current (never)'}
							</option>
						{/if}
						{#each EXPIRY_OPTIONS as o (o.value)}
							<option value={o.value}>
								{mode === 'edit' && o.value !== 'never' ? `${o.label} from now` : o.label}
							</option>
						{/each}
					</select>
				</div>
			</div>

			{#if errors?.form}<p class="field-error text-center" role="alert">{errors.form}</p>{/if}

			<div class="flex flex-col items-center gap-3 pb-4">
				<button
					type="submit"
					class="btn-primary w-full text-base sm:w-auto sm:px-10"
					disabled={submitting}
				>
					{submitting ? 'Sealing…' : submitLabel}
				</button>
				{#if mode === 'create'}
					<p class="text-ink-faint max-w-sm text-center text-xs">
						By sealing it, you agree to our <a href="/terms" class="underline">simple rules</a>. Be
						kind.
					</p>
				{/if}
			</div>
		</div>
	</div>

	<!-- Preview -->
	<div class={['min-w-0', { 'max-lg:hidden': tab !== 'preview' }]}>
		<div class="lg:sticky lg:top-6">
			<p class="field-label mb-3 hidden lg:block">How it will look</p>
			<LetterPaper
				recipient={v.recipient}
				sender={v.sender || null}
				closing={v.closing || null}
				paper={v.paper}
				script={v.script}
				body={v.body || 'Your words will appear here.'}
				compact
			/>
			<div class="mt-4 text-center lg:hidden">
				<button type="button" class="btn-ghost" onclick={() => (tab = 'write')}>
					Keep writing
				</button>
			</div>
		</div>
	</div>
</form>

<style>
	.chip {
		flex: none;
		min-height: 40px;
		padding: 0 16px;
		border-radius: 999px;
		border: 1px solid var(--color-line);
		background: rgb(255 255 255 / 0.6);
		font-size: 14px;
		font-weight: 500;
		color: var(--color-ink-soft);
		transition: all 0.15s;
		position: relative;
		padding-left: 30px;
	}
	.chip::before {
		content: '';
		position: absolute;
		left: 13px;
		top: 50%;
		width: 9px;
		height: 9px;
		margin-top: -4.5px;
		border-radius: 50%;
		background: var(--sw);
	}
	.chip:hover {
		background: white;
	}
	.chip.active {
		background: var(--color-ink);
		color: white;
		border-color: var(--color-ink);
	}
	.tab {
		flex: 1;
		min-height: 36px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 500;
		color: var(--color-ink-soft);
		transition: all 0.15s;
	}
	.tab.on {
		background: white;
		color: var(--color-ink);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}
	.prompt {
		display: inline-flex;
		gap: 6px;
		align-items: center;
		text-align: left;
		min-height: 36px;
		padding: 6px 12px;
		border-radius: 12px;
		border: 1px dashed color-mix(in srgb, var(--color-wax) 45%, transparent);
		background: color-mix(in srgb, var(--color-wax) 5%, white);
		font-size: 13.5px;
		color: var(--color-ink-soft);
		transition: all 0.15s;
	}
	.prompt span {
		color: var(--color-wax);
		font-weight: 600;
	}
	.prompt:hover {
		border-style: solid;
		color: var(--color-ink);
	}
	.swatch {
		width: 44px;
		height: 44px;
		border-radius: 12px;
		background: linear-gradient(135deg, var(--bg) 0 62%, var(--ac) 62% 100%);
		border: 1px solid rgb(0 0 0 / 0.1);
		transition: transform 0.15s;
	}
	.swatch.active {
		outline: 2px solid var(--color-ink);
		outline-offset: 2px;
	}
	.swatch:hover {
		transform: translateY(-1px);
	}
</style>
