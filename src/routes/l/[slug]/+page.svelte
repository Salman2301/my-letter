<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import Comments from '$lib/components/Comments.svelte';
	import Countdown from '$lib/components/Countdown.svelte';
	import DesignStyle from '$lib/components/DesignStyle.svelte';
	import DesignedEnvelope from '$lib/components/DesignedEnvelope.svelte';
	import DesignedPaper from '$lib/components/DesignedPaper.svelte';
	import MusicPlayer from '$lib/components/MusicPlayer.svelte';
	import ShareButtons from '$lib/components/ShareButtons.svelte';
	import VoicePlayer from '$lib/components/VoicePlayer.svelte';
	import PhotoSpread from '$lib/components/photos/PhotoSpread.svelte';
	import type { PhotoView } from '$lib/photos';
	import { REPORT_REASONS, fillGreeting } from '$lib/letter';
	import { getOccasion } from '$lib/occasions';

	let { data, form } = $props();

	const letter = $derived(data.letter);
	const design = $derived(data.design);
	const occasion = $derived(getOccasion(letter.occasion));
	const extras = $derived(
		[
			letter.photoCount ? `📷 ${letter.photoCount === 1 ? 'A photo' : `${letter.photoCount} photos`} inside` : '',
			letter.voiceSeconds ? '🎙️ Includes a voice note' : '',
			letter.music ? '🎵 Plays soft music' : ''
		].filter(Boolean)
	);

	// svelte-ignore state_referenced_locally
	let body = $state<string | null>(data.body);
	// svelte-ignore state_referenced_locally
	let voice = $state<string | null>(data.voice);
	// svelte-ignore state_referenced_locally
	let photos = $state<PhotoView[]>(data.photos);
	let phase = $state<'sealed' | 'opening' | 'open'>('sealed');
	let opening = $state(false);
	let openError = $state<string | null>(null);
	let musicOn = $state(false);
	let player = $state<{ pause: () => void }>();
	let reporting = $state(false);

	const title = $derived(letter.isPublic ? `An open letter to ${letter.recipient}` : `A letter for ${letter.recipient}`);
	const shareUrl = $derived(`${page.url.origin}/l/${letter.slug}`);
	const ogImage = $derived(`${page.url.origin}/og/ivory.png`);
	const writeBackHref = $derived(
		`/write?occasion=${letter.occasion}${letter.sender ? `&to=${encodeURIComponent(letter.sender)}` : ''}`
	);
	const fromLine = $derived(letter.sender ? `${letter.sender} wrote you a letter` : 'Someone wrote you a letter');
	const revealDate = $derived(
		data.revealAt
			? new Date(data.revealAt).toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })
			: ''
	);

	function startOpening() {
		if (letter.music) musicOn = true; // this tap is the gesture that lets music play
		phase = 'opening';
	}
	function open() {
		if (body !== null && phase === 'sealed') startOpening();
	}
</script>

<svelte:head>
	<title>{title}</title>
	{#if !letter.isPublic}<meta name="robots" content="noindex, nofollow" />{/if}
	<meta name="theme-color" content={design.envelope.body} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={letter.isPublic ? `${letter.sender ?? 'Someone'} wrote an open letter. Read it and leave a note.` : 'Someone wrote you a letter. Tap to open it.'} />
	<meta property="og:type" content="article" />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<DesignStyle designs={[design]} />

<div class="scene dl-backdrop" data-design={design.id}>
	<header class="top">
		<a href="/" class="brand">my letter</a>
	</header>

	{#if data.owner && data.state === 'ok'}
		<p class="owner-note">You wrote this. Your own visits aren’t counted as opens{letter.readOnce ? ', and it won’t vanish for you' : ''}.</p>
	{/if}

	{#if data.state === 'scheduled'}
		<main class="center">
			<p class="from">{fromLine}</p>
			<DesignedEnvelope {design} recipient={letter.recipient} sender={letter.sender} locked />
			<div class="sched">
				<h1>It opens {revealDate}</h1>
				{#if data.revealAt}<Countdown target={data.revealAt} ondone={() => invalidateAll()} />{/if}
				<p class="sub">Come back then. The envelope will be waiting.</p>
			</div>
		</main>
	{:else if data.state !== 'ok'}
		<main class="center gone">
			<h1>
				{#if data.state === 'expired'}This letter has expired
				{:else if data.state === 'burned'}This letter has been read
				{:else}This letter isn’t available{/if}
			</h1>
			<p class="sub">
				{#if data.state === 'expired'}Its writer chose for it to be read only for a while, and that time has passed.
				{:else if data.state === 'burned'}It was meant to be read once, and the words are gone now. Some things are just for a moment.
				{:else}It has been taken down.{/if}
			</p>
			<a href="/write" class="btn-primary mt-8">Write a letter of your own</a>
		</main>
	{:else if phase !== 'open'}
		<main class="center">
			<p class="from">{letter.isPublic ? `An open letter${letter.sender ? ` from ${letter.sender}` : ''}` : fromLine}</p>

			<div
				class="env-btn"
				role="button"
				tabindex="0"
				aria-label={body !== null ? 'Open the letter' : 'Sealed letter'}
				onclick={open}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
			>
				<DesignedEnvelope
					{design}
					recipient={letter.recipient}
					sender={letter.sender}
					locked={data.locked && body === null}
					opening={phase === 'opening'}
					onopened={() => {
						phase = 'open';
						window.scrollTo({ top: 0 });
					}}
				/>
			</div>

			{#if body !== null}
				<button type="button" class="btn-primary open-btn" onclick={open} disabled={phase === 'opening'}>
					Open your letter
				</button>
				{#if extras.length}
					<p class="hint">{extras.join(' · ')}</p>
				{/if}
			{:else}
				<form
					method="POST"
					action="?/open"
					class="gate"
					use:enhance={() => {
						opening = true;
						openError = null;
						if (!data.locked && letter.music) musicOn = true;
						return async ({ result }) => {
							opening = false;
							if (result.type === 'success' && typeof result.data?.body === 'string') {
								body = result.data.body;
								voice = (result.data.voice as string | null) ?? null;
								photos = (result.data.photos as PhotoView[] | undefined) ?? [];
								if (letter.music) musicOn = true;
								setTimeout(() => (phase = 'opening'), 200);
							} else if (result.type === 'failure') {
								musicOn = false;
								openError = (result.data?.openError as string) ?? 'Something went wrong.';
							} else {
								musicOn = false;
								openError = 'Something went wrong. Please try again.';
							}
						};
					}}
				>
					{#if data.gated}
						<p class="once">
							<span aria-hidden="true">🔥</span>
							<b>This letter can be read only once.</b> After you open it, the words disappear. Find a quiet moment.
						</p>
					{/if}
					{#if data.locked}
						<label for="passcode" class="sub">This letter is locked. Enter the passcode they gave you.</label>
						<input id="passcode" name="passcode" type="password" class="field text-center" autocomplete="off" required />
					{/if}
					{#if openError || form?.openError}
						<p class="err" role="alert">{openError ?? form?.openError}</p>
					{/if}
					<button class="btn-primary" disabled={opening}>
						{opening ? 'Opening…' : data.locked ? 'Unlock' : 'I’m ready, open it'}
					</button>
				</form>
			{/if}
		</main>
	{:else}
		<main class="read">
			{#if letter.readOnce && !data.owner}
				<p class="once-banner" role="status">This letter will be gone when you leave this page.</p>
			{/if}
			<div class="reveal">
				<DesignedPaper
					{design}
					greeting={fillGreeting(letter.greeting, letter.recipient)}
					body={body ?? ''}
					closing={letter.closing}
					sender={letter.sender}
					stickers={letter.stickers}
					minHeight="60vh"
					label="Letter for {letter.recipient}"
				>
					{#if voice && letter.voiceSeconds}
						<div class="voice">
							<VoicePlayer src={voice} seconds={letter.voiceSeconds} sender={letter.sender} onplay={() => player?.pause()} />
						</div>
					{/if}
					<PhotoSpread {photos} sender={letter.sender} />
				</DesignedPaper>
			</div>

			{#if letter.isPublic}
				<section class="share-box">
					<p>Share this open letter</p>
					<ShareButtons url={shareUrl} text={title} social />
				</section>
				<Comments comments={data.comments} open={letter.allowComments} owner={data.owner} error={form?.commentError ?? null} reported={typeof form?.reported === 'string' ? form.reported : null} />
			{/if}

			<div class="after">
				<p class="sub">Moved? Say something back.</p>
				<a href={writeBackHref} class="btn-primary px-8">
					{letter.sender ? `Write back to ${letter.sender}` : 'Write a letter of your own'}
				</a>
			</div>

			<footer class="foot">
				{#if form?.reported === 'letter'}
					<p role="status">Thanks for letting us know. We’ll take a look.</p>
				{:else if !data.owner}
					<details class="report">
						<summary>Report this letter</summary>
						<form
							method="POST"
							action="?/report"
							use:enhance={() => {
								reporting = true;
								return async ({ update }) => {
									await update({ reset: false, invalidateAll: false });
									reporting = false;
								};
							}}
						>
							{#each Object.entries(REPORT_REASONS) as [value, label] (value)}
								<label class="flex items-center gap-2"><input type="radio" name="reason" {value} required class="accent-wax" /> {label}</label>
							{/each}
							<textarea name="details" rows="2" maxlength="1000" class="field text-sm" placeholder="Anything else we should know? (optional)"></textarea>
							{#if form?.reportError}<p class="err">{form.reportError}</p>{/if}
							<button class="btn-ghost min-h-9 w-full text-sm" disabled={reporting}>Send report</button>
						</form>
					</details>
				{/if}
				<p>Written with <a href="/">my letter</a> · {occasion.emoji} {occasion.name}</p>
			</footer>
		</main>
	{/if}

	{#if musicOn && letter.music}
		<MusicPlayer bind:this={player} trackId={letter.music} autoplayAfterGesture />
	{/if}
</div>

<style>
	.scene {
		min-height: 100dvh;
		padding-bottom: 40px;
	}
	.top {
		display: flex;
		justify-content: center;
		padding: 18px 0 0;
	}
	.brand {
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 600;
		opacity: 0.6;
	}
	.brand:hover {
		opacity: 1;
	}
	.owner-note {
		max-width: 520px;
		margin: 10px auto 0;
		text-align: center;
		font-size: 13px;
		background: rgba(255, 255, 255, 0.7);
		border-radius: 99px;
		padding: 6px 14px;
		width: fit-content;
	}
	.center {
		min-height: calc(100dvh - 80px);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 34px;
		padding: 0 16px 48px;
		text-align: center;
	}
	.from {
		font-family: var(--font-display);
		font-style: italic;
		font-size: clamp(20px, 5vw, 26px);
		opacity: 0.8;
		margin: 0;
	}
	.env-btn {
		cursor: pointer;
		outline: none;
		border-radius: 12px;
	}
	.env-btn:focus-visible {
		outline: 2px solid var(--color-wax);
		outline-offset: 8px;
	}
	.open-btn {
		padding: 0 34px;
		font-size: 16px;
		min-height: 52px;
	}
	.hint {
		font-size: 13.5px;
		opacity: 0.7;
		margin-top: -18px;
	}
	.gate {
		display: flex;
		flex-direction: column;
		gap: 12px;
		width: 100%;
		max-width: 340px;
	}
	.once {
		font-size: 14.5px;
		line-height: 1.5;
		background: rgba(255, 255, 255, 0.8);
		border-radius: 16px;
		padding: 12px 14px;
		text-align: left;
	}
	.sub {
		font-size: 15px;
		opacity: 0.75;
	}
	.err {
		color: var(--color-wax-deep);
		font-size: 14px;
	}
	.sched h1,
	.gone h1 {
		font-family: var(--font-display);
		font-size: clamp(28px, 7vw, 40px);
		font-weight: 600;
		margin: 0 0 18px;
	}
	.sched {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
	}
	.sched h1 {
		margin: 0;
	}
	.gone {
		gap: 8px;
		max-width: 480px;
		margin: 0 auto;
	}
	.read {
		max-width: 680px;
		margin: 0 auto;
		padding: 20px 12px 0;
		display: flex;
		flex-direction: column;
		gap: 40px;
	}
	@media (min-width: 640px) {
		.read {
			padding: 36px 24px 0;
		}
	}
	.once-banner {
		text-align: center;
		font-size: 13.5px;
		margin: 0 0 -26px;
		opacity: 0.8;
	}
	.reveal {
		animation: unfold 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		transform-origin: top center;
	}
	.voice {
		margin-top: 22px;
		position: relative;
		z-index: 4;
	}
	.share-box {
		text-align: center;
	}
	.share-box p {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		opacity: 0.6;
		margin: 0 0 12px;
	}
	.after {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		text-align: center;
	}
	.foot {
		text-align: center;
		font-size: 12.5px;
		opacity: 0.75;
		display: flex;
		flex-direction: column;
		gap: 14px;
		align-items: center;
	}
	.foot a {
		text-decoration: underline;
	}
	.report {
		max-width: 360px;
		width: 100%;
		text-align: left;
	}
	.report summary {
		cursor: pointer;
		text-align: center;
	}
	.report form {
		margin-top: 10px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		background: rgba(255, 255, 255, 0.8);
		border-radius: 14px;
		padding: 14px;
		font-size: 14px;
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
