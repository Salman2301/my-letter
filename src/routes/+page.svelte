<script lang="ts">
	import Envelope from '$lib/components/Envelope.svelte';
	import LetterPaper from '$lib/components/LetterPaper.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import { page } from '$app/state';
	import { OCCASION_LIST, PAPERS } from '$lib/occasions';

	let opening = $state(false);
	let opened = $state(false);

	const sample = `I never really thanked you for the night you drove two hours just to sit with me in that hospital waiting room. You didn’t say much. You didn’t need to.

I think about it more than you’d guess. It’s the kind of thing that quietly rearranges how you see a person.

So, thank you. For showing up.`;
</script>

<svelte:head>
	<title>my letter · say what you’ve been meaning to say</title>
	<meta
		name="description"
		content="Write a heartfelt letter (an apology, a thank-you, a love letter, a goodbye) and share a private link that opens like a real envelope. Free, no sign-up."
	/>
	<meta property="og:title" content="my letter · say what you’ve been meaning to say" />
	<meta
		property="og:description"
		content="Write a heartfelt letter and share a private link that opens like a real envelope. Free, no sign-up."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:image" content="{page.url.origin}/og/home.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<SiteHeader />

{#if page.url.searchParams.has('deleted')}
	<p
		class="text-ink-soft mx-auto max-w-md rounded-xl bg-white/70 px-4 py-2.5 text-center text-sm"
		role="status"
	>
		Your letter was deleted. Its link no longer works.
	</p>
{/if}

<main>
	<section
		class="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-6 pb-16 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pt-14 md:pb-24"
	>
		<div class="text-center md:text-left">
			<p class="text-wax mb-4 text-sm font-medium tracking-[0.18em] uppercase">
				Free · No sign-up · Private
			</p>
			<h1
				class="font-display text-[44px] leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl"
			>
				Say what you’ve been meaning&nbsp;to&nbsp;say.
			</h1>
			<p class="text-ink-soft mx-auto mt-5 max-w-md text-lg text-pretty md:mx-0">
				Write a heartfelt letter, seal it, and send a private link that opens like a real envelope.
			</p>
			<div
				class="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start"
			>
				<a href="/write" class="btn-primary w-full px-8 text-base sm:w-auto">Write a letter</a>
				<button
					type="button"
					class="btn-ghost w-full sm:w-auto"
					onclick={() => (opened ? ((opened = false), (opening = false)) : (opening = true))}
				>
					{opened ? 'Close the example' : 'Open an example'}
				</button>
			</div>
		</div>

		<div class="flex min-h-[340px] items-center justify-center">
			{#if !opened}
				<button
					type="button"
					class="cursor-pointer"
					aria-label="Open the example letter"
					onclick={() => (opening = true)}
				>
					<Envelope
						paper="sage"
						recipient="Maya"
						sender="Sam"
						{opening}
						onopened={() => (opened = true)}
					/>
				</button>
			{:else}
				<div class="w-full max-w-md animate-[rise_0.6s_cubic-bezier(0.2,0.8,0.2,1)]">
					<LetterPaper
						recipient="Maya"
						sender="Sam"
						closing="With gratitude,"
						paper="sage"
						script="serif"
						body={sample}
						compact
					/>
				</div>
			{/if}
		</div>
	</section>

	<section class="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
		<h2 class="font-display text-center text-3xl font-semibold sm:text-4xl">Pick a moment</h2>
		<p class="text-ink-soft mt-2 text-center">
			Each comes with gentle prompts to help you find the words.
		</p>
		<ul class="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
			{#each OCCASION_LIST.map((o) => ({ o, p: PAPERS[o.paper] })) as { o, p } (o.id)}
				<li>
					<a
						href="/write?occasion={o.id}"
						class="group block h-full rounded-2xl p-4 transition hover:-translate-y-0.5 sm:p-6"
						style="background:{p.bg};color:{p.ink};box-shadow:0 1px 0 rgba(0,0,0,.04),0 10px 24px -14px rgba(60,40,20,.35)"
					>
						<span class="block h-1.5 w-8 rounded-full" style="background:{p.accent}"></span>
						<span
							class={[
								'mt-4 block text-[26px] leading-tight font-semibold sm:text-3xl',
								o.script === 'hand' ? 'font-hand' : 'font-display'
							]}
						>
							{o.name}
						</span>
						<span class="mt-1.5 block text-sm opacity-75">{o.blurb}</span>
						<span class="mt-4 inline-block text-sm font-medium" style="color:{p.accent}">
							Start writing →
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<section class="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
		<ol class="grid gap-4 sm:grid-cols-3">
			{#each [['Write', 'Pick an occasion and write in your own words. Prompts help when you’re stuck.'], ['Seal', 'Choose a paper and a style. Add a passcode or an expiry if you like.'], ['Send', 'Share the private link however you talk: text, WhatsApp, email. They tap to open it.']] as [t, d], i (t)}
				<li class="card">
					<span class="font-display text-wax text-3xl font-semibold">{i + 1}</span>
					<h3 class="mt-1 text-lg font-semibold">{t}</h3>
					<p class="text-ink-soft mt-1 text-[15px]">{d}</p>
				</li>
			{/each}
		</ol>
		<p class="text-ink-soft mx-auto mt-10 max-w-xl text-center text-sm">
			Letters are unlisted. They have no account, no tracking and no ads. Only people with the link
			can read yours, and you can edit or delete it any time from your private link.
		</p>
	</section>
</main>

<SiteFooter />

<style>
	@keyframes -global-rise {
		from {
			opacity: 0;
			transform: translateY(24px) scale(0.98);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
</style>
