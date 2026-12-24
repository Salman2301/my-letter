<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import LetterForm from '$lib/components/LetterForm.svelte';
	import LetterPaper from '$lib/components/LetterPaper.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import type { FormValues } from '$lib/letter';

	let { data, form } = $props();

	const letter = $derived(data.letter);
	const shareUrl = $derived(`${page.url.origin}/l/${letter.slug}`);
	const manageUrl = $derived(
		`${page.url.origin}/e/${letter.slug}?k=${encodeURIComponent(data.token)}`
	);
	const initial = $derived<FormValues>({
		occasion: letter.occasion,
		recipient: letter.recipient,
		sender: letter.sender ?? '',
		closing: letter.closing ?? '',
		body: data.body,
		paper: letter.paper,
		script: letter.script,
		expiry: 'keep'
	});

	let copied = $state<'share' | 'manage' | null>(null);
	let editing = $state(false);
	let savedAt = $state<number | null>(null);
	let canShare = $state(false);

	$effect(() => {
		canShare = typeof navigator !== 'undefined' && 'share' in navigator;
	});

	async function copy(text: string, which: 'share' | 'manage') {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			const ta = document.createElement('textarea');
			ta.value = text;
			document.body.append(ta);
			ta.select();
			document.execCommand('copy');
			ta.remove();
		}
		copied = which;
		setTimeout(() => (copied = null), 1800);
	}

	async function nativeShare() {
		try {
			await navigator.share({
				title: `A letter for ${letter.recipient}`,
				text: `I wrote you a letter 💌`,
				url: shareUrl
			});
		} catch {
			/* cancelled */
		}
	}

	const fmt = (d: string) =>
		new Date(d).toLocaleString(undefined, {
			month: 'short',
			day: 'numeric',
			hour: 'numeric',
			minute: '2-digit'
		});
	const message = $derived(`I wrote you a letter 💌 ${shareUrl}`);
</script>

<svelte:head>
	<title>{data.isNew ? 'Sealed!' : 'Your letter'} · my letter</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<SiteHeader />

<main class="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
	<div class="mt-2 mb-8 text-center">
		{#if data.isNew}
			<p class="text-wax text-sm font-medium tracking-[0.18em] uppercase">Sealed</p>
			<h1 class="font-display mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">
				Your letter to {letter.recipient} is ready
			</h1>
			<p class="text-ink-soft mt-3">
				Send them the link below. They’ll see an envelope addressed to them and open it with a tap.
			</p>
		{:else}
			<h1 class="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
				Your letter to {letter.recipient}
			</h1>
		{/if}
	</div>

	{#if data.state !== 'ok'}
		<p class="bg-wax/10 text-wax-deep mb-6 rounded-xl px-4 py-3 text-center text-sm">
			{data.state === 'expired'
				? 'This letter’s link has expired. Set a new expiry below to bring it back.'
				: 'This letter was hidden after being reported by several people.'}
		</p>
	{/if}

	<section class="card space-y-4">
		<h2 class="text-lg font-semibold">Share the link</h2>
		<div class="flex gap-2">
			<input
				class="field min-w-0 flex-1 font-mono text-sm"
				readonly
				value={shareUrl}
				aria-label="Share link"
				onfocus={(e) => e.currentTarget.select()}
			/>
			<button type="button" class="btn-primary shrink-0" onclick={() => copy(shareUrl, 'share')}>
				{copied === 'share' ? 'Copied!' : 'Copy'}
			</button>
		</div>
		<div class="flex flex-wrap gap-2">
			{#if canShare}
				<button type="button" class="btn-ghost min-h-10 text-sm" onclick={nativeShare}>
					Share…
				</button>
			{/if}
			<a
				class="btn-ghost min-h-10 text-sm"
				href="https://wa.me/?text={encodeURIComponent(message)}"
				target="_blank"
				rel="noopener noreferrer"
			>
				WhatsApp
			</a>
			<a class="btn-ghost min-h-10 text-sm" href="sms:?&body={encodeURIComponent(message)}">
				Text message
			</a>
			<a
				class="btn-ghost min-h-10 text-sm"
				href="mailto:?subject={encodeURIComponent(
					`A letter for ${letter.recipient}`
				)}&body={encodeURIComponent(message)}"
			>
				Email
			</a>
			<a class="btn-ghost min-h-10 text-sm" href="/l/{letter.slug}" target="_blank" rel="noopener">
				See it as they will
			</a>
		</div>
		{#if data.hasPasscode}
			<p class="text-ink-soft text-sm">
				🔒 It’s locked. Remember to give them the passcode separately.
			</p>
		{/if}
	</section>

	<section class="border-wax/30 bg-wax/5 mt-4 rounded-2xl border p-4 sm:p-5">
		<h2 class="font-semibold">Keep this page private</h2>
		<p class="text-ink-soft mt-1 text-sm">
			This private link is the only way to edit or delete your letter. There’s no account, so
			bookmark it or save it somewhere safe. Don’t send this one to them.
		</p>
		<button
			type="button"
			class="btn-ghost mt-3 min-h-10 text-sm"
			onclick={() => copy(manageUrl, 'manage')}
		>
			{copied === 'manage' ? 'Copied!' : 'Copy my private link'}
		</button>
	</section>

	<section class="card mt-4">
		<h2 class="text-lg font-semibold">Status</h2>
		<ul class="text-ink-soft mt-2 space-y-1.5 text-[15px]">
			<li>
				{#if data.firstOpenedAt}
					✉️ <span class="text-ink">Opened</span>, first on {fmt(data.firstOpenedAt)}{data.views > 1
						? ` · ${data.views} opens`
						: ''}
				{:else}
					✉️ Not opened yet
				{/if}
			</li>
			<li>⏳ {data.expiresAt ? `Link expires ${fmt(data.expiresAt)}` : 'Link never expires'}</li>
		</ul>
	</section>

	<section class="mt-8">
		{#if !editing}
			<div class="mx-auto max-w-xl">
				<LetterPaper
					recipient={letter.recipient}
					sender={letter.sender}
					closing={letter.closing}
					paper={letter.paper}
					script={letter.script}
					body={data.body}
					date={letter.createdAt}
					compact
				/>
			</div>
			<div class="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
				<button type="button" class="btn-ghost w-full sm:w-auto" onclick={() => (editing = true)}>
					Edit letter
				</button>
				<form
					method="POST"
					action="?k={encodeURIComponent(data.token)}&/delete"
					class="w-full sm:w-auto"
					use:enhance={({ cancel }) => {
						if (!confirm('Delete this letter for good? The link will stop working.')) cancel();
					}}
				>
					<input type="hidden" name="k" value={data.token} />
					<button class="btn text-wax-deep hover:bg-wax/10 w-full sm:w-auto">Delete letter</button>
				</form>
			</div>
			{#if savedAt}<p class="text-ink-soft mt-3 text-center text-sm" role="status">
					Changes saved.
				</p>{/if}
		{:else}
			<div class="mb-4 flex items-center justify-between">
				<h2 class="font-display text-3xl font-semibold">Edit</h2>
				<button
					type="button"
					class="text-ink-soft text-sm underline"
					onclick={() => (editing = false)}
				>
					Cancel
				</button>
			</div>
			<LetterForm
				mode="edit"
				{initial}
				errors={form?.errors}
				hasPasscode={data.hasPasscode}
				expiresAt={data.expiresAt}
				action="?k={encodeURIComponent(data.token)}&/save"
				hidden={{ k: data.token }}
				submitLabel="Save changes"
				onsaved={() => {
					editing = false;
					savedAt = Date.now();
				}}
			/>
		{/if}
	</section>
</main>
