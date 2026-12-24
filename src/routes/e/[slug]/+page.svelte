<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import ShareButtons from '$lib/components/ShareButtons.svelte';
	import DesignStyle from '$lib/components/DesignStyle.svelte';
	import DesignedEnvelope from '$lib/components/DesignedEnvelope.svelte';
	import Editor from '$lib/components/editor/Editor.svelte';
	import { getOccasion } from '$lib/occasions';
	import { getTrack } from '$lib/music';

	let { data, form } = $props();

	const letter = $derived(data.letter);
	const occasion = $derived(getOccasion(letter.occasion));
	const shareUrl = $derived(`${page.url.origin}/l/${letter.slug}`);
	const manageUrl = $derived(data.token ? `${page.url.origin}/e/${letter.slug}?k=${encodeURIComponent(data.token)}` : null);
	const shareText = $derived(letter.isPublic ? `An open letter to ${letter.recipient} 💌` : `I wrote you a letter 💌`);

	let editing = $state(false);
	let savedAt = $state<number | null>(null);
	let copiedManage = $state(false);

	const fmt = (t: number) =>
		new Date(t).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

	const status = $derived.by(() => {
		if (data.state === 'burned') return { tone: 'done', text: `Read ${data.burnedAt ? fmt(data.burnedAt) : ''}. The words are gone now, as you wanted.` };
		if (data.state === 'expired') return { tone: 'warn', text: 'The link has expired. Edit it to set a new expiry.' };
		if (data.state === 'hidden') return { tone: 'warn', text: 'Hidden after several people reported it.' };
		if (data.state === 'scheduled' && data.revealAt) return { tone: 'wait', text: `Sealed until ${fmt(data.revealAt)}. Send the link any time; it opens then.` };
		if (data.views > 0)
			return { tone: 'done', text: `Opened ${data.views === 1 ? 'once' : `${data.views} times`}${data.firstOpenedAt ? `, first on ${fmt(data.firstOpenedAt)}` : ''}.` };
		return { tone: 'wait', text: 'Not opened yet.' };
	});

	const features = $derived(
		[
			letter.isPublic ? '🌍 Open letter' : data.hasPasscode ? '🔒 Passcode' : '🔗 Private link',
			data.revealAt ? `⏳ Opens ${new Date(data.revealAt).toLocaleDateString()}` : null,
			letter.readOnce ? '🔥 Read once' : null,
			data.expiresAt ? `⌛ Expires ${new Date(data.expiresAt).toLocaleDateString()}` : null,
			letter.music ? `🎵 ${getTrack(letter.music)?.title ?? 'Music'}` : null,
			data.voice ? '🎙️ Voice note' : null,
			letter.photoCount ? `📷 ${letter.photoCount} photo${letter.photoCount > 1 ? 's' : ''}` : null
		].filter(Boolean) as string[]
	);

	async function copyManage() {
		if (!manageUrl) return;
		try {
			await navigator.clipboard.writeText(manageUrl);
			copiedManage = true;
			setTimeout(() => (copiedManage = false), 1800);
		} catch {
			/* ignore */
		}
	}
</script>

<svelte:head>
	<title>{data.isNew ? 'Sealed!' : 'Your letter'} · my letter</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<DesignStyle designs={[data.design]} />
<SiteHeader />

<main class="mx-auto max-w-2xl px-4 pb-16 sm:px-6">
	{#if !editing}
		<section class="hero dl-backdrop" data-design={data.design.id}>
			{#if data.isNew}<p class="kicker">Sealed with care</p>{/if}
			<div class="env"><DesignedEnvelope design={data.design} recipient={letter.recipient} sender={letter.sender} /></div>
			<h1>{data.isNew ? `Your letter to ${letter.recipient} is ready` : `Your letter to ${letter.recipient}`}</h1>
			<p class={['status', status.tone]} role="status">{status.text}</p>
			<div class="chips">
				<span>{occasion.emoji} {occasion.name}</span>
				{#each features as f (f)}<span>{f}</span>{/each}
			</div>
		</section>

		{#if data.state !== 'burned'}
			<section class="card share">
				<h2>Send it</h2>
				<div class="link-row">
					<input class="field mono" readonly value={shareUrl} aria-label="Share link" onfocus={(e) => e.currentTarget.select()} />
				</div>
				<ShareButtons url={shareUrl} text={shareText} social={letter.isPublic} />
				{#if data.hasPasscode}<p class="hint">Remember to tell them the passcode yourself.</p>{/if}
			</section>
		{/if}

		<section class="actions">
			<a class="btn-ghost" href="/l/{letter.slug}">Preview as {letter.recipient}</a>
			{#if data.state !== 'burned'}<button type="button" class="btn-ghost" onclick={() => (editing = true)}>Edit letter</button>{/if}
			<a class="btn-ghost" href="/letters">All my letters</a>
		</section>

		{#if manageUrl}
			<section class="card keep">
				<h2>Keep this page</h2>
				<p>This browser remembers your letters under <a href="/letters">My letters</a>. On another device, use this private link to edit or delete it. Don’t share it.</p>
				<button type="button" class="link" onclick={copyManage}>{copiedManage ? 'Copied!' : 'Copy my private edit link'}</button>
			</section>
		{/if}

		{#if savedAt}<p class="saved" role="status">Changes saved.</p>{/if}

		<form
			method="POST"
			action="?/delete"
			class="delete"
			use:enhance={({ cancel }) => {
				if (!confirm(`Delete your letter to ${letter.recipient}? The link will stop working. This can’t be undone.`)) cancel();
			}}
		>
			{#if data.token}<input type="hidden" name="k" value={data.token} />{/if}
			<button class="danger">Delete letter</button>
		</form>
	{:else}
		<div class="edit-head">
			<h1 class="font-display text-3xl font-semibold">Edit your letter</h1>
			<button type="button" class="btn-ghost" onclick={() => (editing = false)}>Cancel</button>
		</div>
		<Editor
			mode="edit"
			initial={data.initial}
			design={data.design}
			errors={form?.errors}
			hasPasscode={data.hasPasscode}
			revealAt={data.revealAt}
			expiresAt={data.expiresAt}
			voice={data.voice}
			photos={data.photos}
			action="?/save"
			submitLabel="Save changes"
			hidden={data.token ? { k: data.token } : {}}
			onsaved={() => {
				editing = false;
				savedAt = Date.now();
			}}
		/>
	{/if}
</main>

<style>
	.hero {
		text-align: center;
		border-radius: 28px;
		padding: 28px 16px 22px;
		margin: 4px -6px 18px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
	}
	.kicker {
		font-size: 12.5px;
		font-weight: 600;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--color-wax);
		margin: 0;
	}
	.env {
		transform: scale(0.82);
		margin: -18px 0 -22px;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(30px, 7vw, 44px);
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.01em;
		margin: 0;
	}
	.status {
		margin: 0;
		font-size: 15px;
		padding: 7px 14px;
		border-radius: 99px;
		background: rgba(255, 255, 255, 0.75);
	}
	.status.done::before {
		content: '● ';
		color: #2f9e62;
	}
	.status.wait::before {
		content: '● ';
		color: #c49a2c;
	}
	.status.warn::before {
		content: '● ';
		color: var(--color-wax);
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		justify-content: center;
	}
	.chips span {
		font-size: 12.5px;
		padding: 4px 10px;
		border-radius: 99px;
		background: rgba(255, 255, 255, 0.6);
	}
	.card h2 {
		font-size: 17px;
		font-weight: 600;
		margin: 0 0 12px;
	}
	.share {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.share h2 {
		margin: 0;
	}
	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 14px;
	}
	.hint {
		font-size: 13px;
		color: var(--color-ink-faint);
		text-align: center;
		margin: 0;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		justify-content: center;
		margin: 18px 0;
	}
	.keep p {
		font-size: 14px;
		color: var(--color-ink-soft);
		margin: 0 0 8px;
		line-height: 1.5;
	}
	.keep a,
	.link {
		color: var(--color-wax-deep);
		text-decoration: underline;
		text-underline-offset: 3px;
		font-size: 14px;
	}
	.saved {
		text-align: center;
		color: #2f7a52;
		margin-top: 14px;
	}
	.delete {
		text-align: center;
		margin-top: 28px;
	}
	.danger {
		font-size: 14px;
		color: var(--color-wax-deep);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.edit-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 6px 0 16px;
	}
</style>
