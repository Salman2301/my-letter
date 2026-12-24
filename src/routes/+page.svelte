<script lang="ts">
	import DesignStyle from '$lib/components/DesignStyle.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import DesignMarquee from '$lib/components/landing/DesignMarquee.svelte';
	import ExampleDialog from '$lib/components/landing/ExampleDialog.svelte';
	import Features from '$lib/components/landing/Features.svelte';
	import HeroStage from '$lib/components/landing/HeroStage.svelte';
	import HowItWorks from '$lib/components/landing/HowItWorks.svelte';
	import OccasionPicker from '$lib/components/landing/OccasionPicker.svelte';
	import UpNext from '$lib/components/landing/UpNext.svelte';
	import { page } from '$app/state';

	let { data } = $props();

	let index = $state(0);
	let example: ExampleDialog;
	let heroCta: HTMLElement;
	let finalSection: HTMLElement;
	let ctaGone = $state(false);
	let finalIn = $state(false);
	$effect(() => {
		const io = new IntersectionObserver((entries) => {
			for (const e of entries) {
				if (e.target === heroCta) ctaGone = !e.isIntersecting && e.boundingClientRect.top < 0;
				else finalIn = e.isIntersecting || e.boundingClientRect.top < 0;
			}
		});
		io.observe(heroCta);
		io.observe(finalSection);
		return () => io.disconnect();
	});
	const scene = $derived(data.scenes[index]);
	const sceneDesign = $derived(data.designs.find((d) => d.id === scene.design)!);

	const title = 'my letter · say what you’ve been meaning to say';
	const description =
		'Write a heartfelt letter in a design made for the moment, add a song or your own voice, and send a private link that opens like a real envelope. Free, no sign-up.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{page.url.origin}/" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="{page.url.origin}/" />
	<meta property="og:image" content="{page.url.origin}/og/home.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content="{page.url.origin}/og/home.png" />
</svelte:head>

<DesignStyle designs={data.designs} />

<div class="landing">
	<SiteHeader sticky />

	{#if page.url.searchParams.has('deleted')}
		<p class="notice" role="status">Your letter was deleted. Its link no longer works.</p>
	{/if}

	<main>
		<!-- Hero -->
		<section
			class="hero mx-auto grid max-w-6xl items-center gap-8 px-4 pt-4 pb-14 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-10 md:pt-12 md:pb-24"
		>
			<div class="text-center md:text-left">
				<p class="eyebrow">
					<span class="dot" aria-hidden="true"></span>
					Free · No sign-up · Private link
				</p>
				<h1 class="h1">
					Some things deserve <em>more than a&nbsp;text.</em>
				</h1>
				<p class="lede">
					Write a heartfelt letter in a design made for the moment. Add a song, a photo, or your own voice.
					Send a private link that opens like a real envelope.
				</p>
				<div
					class="mt-7 flex items-center justify-center gap-2.5 sm:gap-3 md:justify-start"
					bind:this={heroCta}
				>
					<a href="/write" class="btn-primary cta flex-1 sm:flex-none">
						Write a letter
						<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
							<path
								d="M4 10h11m-4-5 5 5-5 5"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					</a>
					<button type="button" class="btn-ghost cta-2" onclick={() => example.open()}>
						<span aria-hidden="true">✉️</span> <span class="sm:hidden">Example</span><span
							class="hidden sm:inline"
						>
							Open an example
						</span>
					</button>
				</div>
				<p class="text-ink-faint mt-4 hidden text-[13px] sm:block">
					Takes about five minutes. They’ll remember it much longer.
				</p>
			</div>

			<div>
				<HeroStage scenes={data.scenes} designs={data.designs} bind:index />
			</div>
		</section>

		<!-- Up next -->
		{#if data.upcoming.length}
			<section class="mx-auto max-w-6xl px-4 pb-16 sm:px-6 md:pb-24" aria-labelledby="upnext">
				<div class="mb-5 flex items-end justify-between gap-4">
					<div>
						<p class="kicker">Coming up</p>
						<h2 id="upnext" class="h2-sm">Write ahead of the day</h2>
					</div>
					<p class="text-ink-soft hidden max-w-xs text-right text-sm sm:block">
						Seal it now and schedule it to open on the day itself.
					</p>
				</div>
				<UpNext festivals={data.upcoming} />
			</section>
		{/if}

		<!-- Occasions -->
		<section class="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28" aria-labelledby="moments">
			<div class="section-head">
				<p class="kicker">For every moment</p>
				<h2 id="moments" class="h2">What do you want to <em>say?</em></h2>
				<p class="sub">
					58 occasions, from “I’m sorry” to Eid, each with prompts to help you find the words.
				</p>
			</div>
			<div class="panel mt-8">
				<OccasionPicker />
			</div>
		</section>

		<!-- Gallery -->
		<section class="pb-20 md:pb-28" aria-labelledby="designs-h" id="designs">
			<div class="section-head mx-auto max-w-6xl px-4 sm:px-6">
				<p class="kicker">Hundreds of designs</p>
				<h2 id="designs-h" class="h2">Stationery that feels <em>like them.</em></h2>
				<p class="sub">
					Pressed flowers, midnight skies, birthday confetti, festival lights. Every design is made
					for its moment, and many come with stickers.
				</p>
			</div>
			<div class="mt-10">
				<DesignMarquee />
			</div>
		</section>

		<!-- How it works -->
		<section class="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28" aria-labelledby="how">
			<div class="section-head">
				<p class="kicker">How it works</p>
				<h2 id="how" class="h2">Three small steps. <em>One big feeling.</em></h2>
			</div>
			<div class="mt-10">
				<HowItWorks />
			</div>
		</section>

		<!-- Features -->
		<section class="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28" aria-labelledby="more">
			<div class="section-head">
				<p class="kicker">More than words</p>
				<h2 id="more" class="h2">Little touches that <em>make it theirs.</em></h2>
			</div>
			<div class="mt-10">
				<Features />
			</div>
		</section>

		<!-- Privacy -->
		<section class="mx-auto max-w-6xl px-4 pb-20 sm:px-6 md:pb-28" aria-labelledby="private">
			<div class="privacy">
				<div class="max-w-md">
					<p class="kicker kicker-light">Private by design</p>
					<h2 id="private" class="h2 text-white">Between you and <em>them.</em></h2>
					<p class="mt-4 text-[16px] leading-relaxed text-white/75">
						A letter is personal. We built my letter so it stays that way, and we wrote down exactly
						what we store.
					</p>
					<a
						href="/terms"
						class="mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium text-white underline-offset-4 hover:underline"
					>
						Read the rules &amp; privacy <span aria-hidden="true">→</span>
					</a>
				</div>
				<ul class="pv-list">
					{#each [['🔑', 'No account, ever', 'Write and send without signing up. No email, no password.'], ['🔗', 'Long, random links', 'Never listed or indexed. Only people with the link can read it.'], ['🔒', 'Passcodes, hashed', 'Add a passcode. We keep only a one-way hash, so we can’t read it.'], ['🗑️', 'Delete any time', 'One tap removes your letter, and its link stops working.'], ['🚫', 'No ads, no trackers', 'No analytics trackers and no third-party cookies.'], ['⏳', 'Let it fade', 'Make it read-once, or set an expiry date.']] as [icon, t, d] (t)}
						<li>
							<span class="pv-ico" aria-hidden="true">{icon}</span>
							<span>
								<b>{t}</b>
								<span>{d}</span>
							</span>
						</li>
					{/each}
				</ul>
			</div>
		</section>

		<!-- Final CTA -->
		<section class="final" aria-labelledby="final" bind:this={finalSection}>
			<div class="floaters" aria-hidden="true">
				<span style="--x:3%;--d:0s;--s:1">💌</span>
				<span style="--x:14%;--d:-5s;--s:.7">✉️</span>
				<span style="--x:80%;--d:-8s;--s:.85">💌</span>
				<span style="--x:91%;--d:-2.5s;--s:.6">✉️</span>
			</div>
			<div class="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
				<p class="font-hand text-wax text-[26px] leading-none sm:text-[30px]">psst…</p>
				<h2 id="final" class="h2 mt-3 text-[40px] sm:text-6xl">
					Someone would love to hear from&nbsp;<em>you.</em>
				</h2>
				<p class="sub mx-auto">The words don’t have to be perfect. They just have to be yours.</p>
				<a href="/write" class="btn-primary cta mt-8 w-full sm:w-auto">
					Write your letter
					<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
						<path
							d="M4 10h11m-4-5 5 5-5 5"
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</a>
				<p class="text-ink-faint mt-4 text-[13px]">Free · No sign-up · Opens on any phone</p>
			</div>
		</section>
	</main>

	<SiteFooter />
</div>

<div class={['dock', { show: ctaGone && !finalIn }]} inert={!(ctaGone && !finalIn)}>
	<a href="/write" class="btn-primary dock-btn">Write a letter <span aria-hidden="true">→</span></a>
</div>

<ExampleDialog bind:this={example} {scene} design={sceneDesign} />

<style>
	.landing {
		position: relative;
		overflow-x: clip;
		background:
			radial-gradient(60rem 40rem at 85% -10%, #f9dccf 0%, transparent 60%),
			radial-gradient(50rem 36rem at -10% 10%, #f7ead2 0%, transparent 60%), var(--color-cream);
	}
	.landing::before {
		/* faint paper grain */
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		opacity: 0.35;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.32 0 0 0 0 0.2 0 0 0 .08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}
	.landing > :global(*) {
		position: relative;
	}
	.landing > :global(.site-header.sticky) {
		position: sticky;
	}
	.notice {
		margin: 0 auto 8px;
		max-width: 28rem;
		padding: 10px 16px;
		border-radius: 14px;
		text-align: center;
		font-size: 14px;
		color: var(--color-ink-soft);
		background: rgb(255 255 255 / 0.75);
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 6px 14px;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.65);
		border: 1px solid color-mix(in srgb, var(--color-line) 80%, transparent);
		font-size: 13px;
		font-weight: 500;
		color: var(--color-ink-soft);
	}
	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-wax);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-wax) 18%, transparent);
	}
	.h1 {
		margin-top: 16px;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(44px, 11.6vw, 84px);
		line-height: 0.98;
		letter-spacing: -0.025em;
		text-wrap: balance;
		color: var(--color-ink);
	}
	em {
		font-style: italic;
		font-weight: 500;
		color: var(--color-wax);
	}
	.lede {
		margin: 16px auto 0;
		max-width: 30rem;
		font-size: 17px;
		line-height: 1.55;
		color: var(--color-ink-soft);
		text-wrap: pretty;
	}
	@media (min-width: 768px) {
		.lede {
			margin-left: 0;
			font-size: 19px;
		}
	}
	.cta {
		min-height: 56px;
		padding: 0 30px;
		font-size: 17px;
		font-weight: 600;
		box-shadow:
			0 1px 0 rgb(0 0 0 / 0.08),
			0 14px 30px -12px rgb(168 71 58 / 0.7);
	}
	.cta svg {
		transition: transform 0.2s;
	}
	.cta:hover svg {
		transform: translateX(3px);
	}
	.cta-2 {
		min-height: 56px;
		padding: 0 20px;
		font-size: 16px;
	}
	@media (max-width: 639px) {
		.cta {
			padding: 0 18px;
		}
	}
	.dock {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 40;
		padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
		background: linear-gradient(
			transparent,
			color-mix(in srgb, var(--color-cream) 92%, transparent) 40%
		);
		transform: translateY(110%);
		transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.dock.show {
		transform: none;
	}
	.dock-btn {
		width: 100%;
		min-height: 52px;
		font-size: 16px;
		font-weight: 600;
	}
	@media (min-width: 768px) {
		.dock {
			display: none;
		}
	}

	.kicker {
		font-size: 12.5px;
		font-weight: 600;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--color-wax);
	}
	.kicker-light {
		color: #f2b8a6;
	}
	.section-head {
		text-align: center;
	}
	.h2 {
		margin-top: 10px;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(36px, 8.5vw, 58px);
		line-height: 1.02;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.h2-sm {
		margin-top: 6px;
		font-family: var(--font-display);
		font-weight: 600;
		font-size: clamp(28px, 6vw, 38px);
		line-height: 1.05;
		letter-spacing: -0.015em;
	}
	.sub {
		margin: 14px auto 0;
		max-width: 34rem;
		font-size: 17px;
		line-height: 1.55;
		color: var(--color-ink-soft);
		text-wrap: pretty;
	}
	.panel {
		padding: 18px 16px 22px;
		border-radius: 28px;
		background: rgb(255 255 255 / 0.5);
		border: 1px solid color-mix(in srgb, var(--color-line) 70%, transparent);
		box-shadow: 0 30px 60px -45px rgb(90 50 20 / 0.5);
	}
	@media (min-width: 640px) {
		.panel {
			padding: 24px 26px 28px;
		}
	}

	.privacy {
		display: grid;
		gap: 32px;
		padding: 36px 22px;
		border-radius: 32px;
		color: #fff;
		background:
			radial-gradient(40rem 24rem at 100% 0%, rgb(168 71 58 / 0.45), transparent 60%),
			radial-gradient(30rem 20rem at 0% 100%, rgb(120 80 160 / 0.25), transparent 60%), #2b211c;
		box-shadow: 0 40px 70px -40px rgb(40 20 10 / 0.7);
	}
	.privacy em {
		color: #f2b8a6;
	}
	@media (min-width: 900px) {
		.privacy {
			grid-template-columns: 0.9fr 1.3fr;
			align-items: center;
			padding: 56px;
		}
	}
	.pv-list {
		display: grid;
		gap: 10px;
		grid-template-columns: 1fr 1fr;
	}
	.pv-list li {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 14px;
		border-radius: 18px;
		background: rgb(255 255 255 / 0.06);
		border: 1px solid rgb(255 255 255 / 0.08);
	}
	.pv-ico {
		flex: none;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border-radius: 12px;
		background: rgb(255 255 255 / 0.1);
		font-size: 18px;
	}
	.pv-list b {
		display: block;
		font-size: 15px;
		font-weight: 600;
	}
	@media (min-width: 640px) {
		.pv-list li {
			flex-direction: row;
			gap: 12px;
		}
	}
	.pv-list b + span {
		display: block;
		margin-top: 2px;
		font-size: 13.5px;
		line-height: 1.45;
		color: rgb(255 255 255 / 0.68);
	}

	.final {
		position: relative;
		overflow: hidden;
		padding: 40px 0 90px;
	}
	.floaters span {
		position: absolute;
		left: var(--x);
		bottom: -40px;
		font-size: calc(40px * var(--s));
		opacity: 0;
		animation: drift 14s linear infinite;
		animation-delay: var(--d);
	}
	@keyframes drift {
		0% {
			opacity: 0;
			transform: translateY(0) rotate(-8deg);
		}
		15% {
			opacity: 0.35;
		}
		85% {
			opacity: 0.25;
		}
		100% {
			opacity: 0;
			transform: translateY(-420px) rotate(10deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.floaters {
			display: none;
		}
	}
</style>
