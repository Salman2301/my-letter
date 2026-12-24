<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Envelope from '$lib/components/Envelope.svelte';
	import LetterPaper from '$lib/components/LetterPaper.svelte';
	import { REPORT_REASONS } from '$lib/letter';
	import { OCCASIONS, PAPERS } from '$lib/occasions';

	let { data, form } = $props();

	const letter = $derived(data.letter);
	const p = $derived(PAPERS[letter.paper]);

	// svelte-ignore state_referenced_locally
	let body = $state<string | null>(data.body);
	let phase = $state<'sealed' | 'opening' | 'open'>('sealed');
	let unlocking = $state(false);
	let unlockError = $state<string | null>(null);
	let reporting = $state(false);

	const ogImage = $derived(`${page.url.origin}/l/${letter.slug}/og.png`);
	const title = $derived(`A letter for ${letter.recipient}`);
	const writeBackHref = $derived(
		`/write?occasion=${letter.occasion}${letter.sender ? `&to=${encodeURIComponent(letter.sender)}` : ''}`
	);

	function open() {
		if (body !== null && phase === 'sealed') phase = 'opening';
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex, nofollow" />
	<meta name="theme-color" content={p.envelope} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content="Someone wrote you a letter. Tap to open it." />
	<meta property="og:type" content="article" />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="A sealed envelope addressed to {letter.recipient}" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<div class="scene" style="--tint:{p.envelope};--accent:{p.accent}">
	<header class="flex justify-center pt-5">
		<a href="/" class="font-display text-ink/60 hover:text-ink text-lg font-semibold">my letter</a>
	</header>

	{#if data.state !== 'ok'}
		<main class="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
			<h1 class="font-display text-4xl font-semibold">
				{data.state === 'expired' ? 'This letter has expired' : 'This letter isn’t available'}
			</h1>
			<p class="text-ink-soft mt-3">
				{data.state === 'expired'
					? 'Its writer chose for it to be read only for a while, and that time has passed.'
					: 'It has been taken down.'}
			</p>
			<a href="/write" class="btn-primary mt-8">Write a letter of your own</a>
		</main>
	{:else if phase !== 'open'}
		<main
			class="flex min-h-[calc(100dvh-64px)] flex-col items-center justify-center gap-10 px-4 pb-16"
		>
			<p class="font-display text-ink-soft text-center text-xl italic sm:text-2xl">
				{letter.sender ? `${letter.sender} wrote you a letter` : 'Someone wrote you a letter'}
			</p>

			<div
				class="cursor-pointer outline-none"
				role="button"
				tabindex="0"
				aria-label={body !== null ? 'Open the letter' : 'Sealed letter'}
				onclick={open}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
			>
				<Envelope
					paper={letter.paper}
					recipient={letter.recipient}
					sender={letter.sender}
					locked={body === null}
					opening={phase === 'opening'}
					onopened={() => {
						phase = 'open';
						window.scrollTo({ top: 0 });
					}}
				/>
			</div>

			{#if body !== null}
				<button
					type="button"
					class="btn-primary px-8 text-base"
					onclick={open}
					disabled={phase === 'opening'}
				>
					Open your letter
				</button>
			{:else}
				<form
					method="POST"
					action="?/unlock"
					class="flex w-full max-w-xs flex-col items-stretch gap-3"
					use:enhance={() => {
						unlocking = true;
						unlockError = null;
						return async ({ result }) => {
							unlocking = false;
							if (result.type === 'success' && typeof result.data?.body === 'string') {
								body = result.data.body;
								setTimeout(() => (phase = 'opening'), 250);
							} else if (result.type === 'failure') {
								unlockError = (result.data?.unlockError as string) ?? 'Something went wrong.';
							} else if (result.type === 'error') {
								unlockError = 'Something went wrong. Please try again.';
							}
						};
					}}
				>
					<label for="passcode" class="text-ink-soft text-center text-sm">
						This letter is locked. Enter the passcode they gave you.
					</label>
					<input
						id="passcode"
						name="passcode"
						type="password"
						class="field text-center"
						autocomplete="off"
						required
					/>
					{#if unlockError || form?.unlockError}
						<p class="text-wax-deep text-center text-sm" role="alert">
							{unlockError ?? form?.unlockError}
						</p>
					{/if}
					<button class="btn-primary" disabled={unlocking}>
						{unlocking ? 'Checking…' : 'Unlock'}
					</button>
				</form>
			{/if}
		</main>
	{:else}
		<main class="mx-auto max-w-2xl px-3 pt-6 pb-10 sm:px-6 sm:pt-10">
			<div class="reveal">
				<LetterPaper
					recipient={letter.recipient}
					sender={letter.sender}
					closing={letter.closing}
					paper={letter.paper}
					script={letter.script}
					body={body ?? ''}
					date={letter.createdAt}
				/>
			</div>

			<div class="mt-10 flex flex-col items-center gap-3 text-center">
				<p class="text-ink-soft text-sm">Moved? Say something back.</p>
				<a href={writeBackHref} class="btn-primary px-8">
					{letter.sender ? `Write back to ${letter.sender}` : 'Write a letter of your own'}
				</a>
			</div>

			<div class="text-ink-faint mt-14 text-center text-xs">
				{#if form?.reported}
					<p role="status">Thanks for letting us know. We’ll take a look.</p>
				{:else}
					<details class="mx-auto max-w-sm text-left">
						<summary class="hover:text-ink cursor-pointer text-center">Report this letter</summary>
						<form
							method="POST"
							action="?/report"
							class="text-ink mt-3 space-y-2 rounded-xl bg-white/70 p-4 text-sm"
							use:enhance={() => {
								reporting = true;
								return async ({ update }) => {
									await update({ reset: false, invalidateAll: false });
									reporting = false;
								};
							}}
						>
							{#each Object.entries(REPORT_REASONS) as [value, label] (value)}
								<label class="flex items-center gap-2">
									<input type="radio" name="reason" {value} required class="accent-wax" />
									{label}
								</label>
							{/each}
							<textarea
								name="details"
								rows="2"
								maxlength="1000"
								class="field text-sm"
								placeholder="Anything else we should know? (optional)"></textarea>
							{#if form?.reportError}<p class="text-wax-deep">{form.reportError}</p>{/if}
							<button class="btn-ghost min-h-9 w-full text-sm" disabled={reporting}>
								Send report
							</button>
						</form>
					</details>
				{/if}
				<p class="mt-6">
					Written with <a href="/" class="hover:text-ink underline">my letter</a> · {OCCASIONS[
						letter.occasion
					].name}
				</p>
			</div>
		</main>
	{/if}
</div>

<style>
	.scene {
		min-height: 100dvh;
		background:
			radial-gradient(
				90% 60% at 50% 0%,
				color-mix(in srgb, var(--tint) 55%, transparent),
				transparent 70%
			),
			var(--color-cream);
	}
	.reveal {
		animation: unfold 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		transform-origin: top center;
	}
	@keyframes unfold {
		from {
			opacity: 0;
			transform: translateY(40px) scale(0.96) rotateX(8deg);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
</style>
