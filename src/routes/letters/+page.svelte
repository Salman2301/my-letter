<script lang="ts">
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import { thumbUrl } from '$lib/designs/render';
	import { getOccasion } from '$lib/occasions';

	let { data } = $props();
	let filter = $state<'all' | 'opened' | 'waiting' | 'scheduled'>('all');

	const counts = $derived({
		all: data.letters.length,
		opened: data.letters.filter((l) => l.views > 0 || l.state === 'burned').length,
		waiting: data.letters.filter((l) => l.state === 'ok' && l.views === 0).length,
		scheduled: data.letters.filter((l) => l.state === 'scheduled').length
	});
	const shown = $derived(
		data.letters.filter((l) =>
			filter === 'all' ? true : filter === 'opened' ? l.views > 0 || l.state === 'burned' : filter === 'waiting' ? l.state === 'ok' && l.views === 0 : l.state === 'scheduled'
		)
	);
	const day = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
	function badge(l: (typeof data.letters)[number]) {
		if (l.state === 'burned') return { cls: 'done', text: 'Read · vanished' };
		if (l.state === 'expired') return { cls: 'muted', text: 'Expired' };
		if (l.state === 'hidden') return { cls: 'warn', text: 'Hidden' };
		if (l.state === 'scheduled' && l.revealAt) return { cls: 'wait', text: `Opens ${day(l.revealAt)}` };
		if (l.views > 0) return { cls: 'done', text: l.views === 1 ? 'Opened' : `Opened ${l.views}×` };
		return { cls: 'wait', text: 'Not opened yet' };
	}
</script>

<svelte:head>
	<title>My letters · my letter</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<SiteHeader />

<main class="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
	<div class="head">
		<div>
			<h1>My letters</h1>
			<p class="sub">Letters you’ve written on this device.</p>
		</div>
		<a href="/write" class="btn-primary">+ New letter</a>
	</div>

	{#if data.deleted}<p class="note" role="status">Letter deleted.</p>{/if}

	{#if data.letters.length}
		<div class="tabs" role="tablist" aria-label="Filter letters">
			{#each [['all', 'All'], ['opened', 'Opened'], ['waiting', 'Waiting'], ['scheduled', 'Scheduled']] as [k, label] (k)}
				<button type="button" role="tab" aria-selected={filter === k} class={{ on: filter === k }} onclick={() => (filter = k as typeof filter)}>
					{label} <span>{counts[k as keyof typeof counts]}</span>
				</button>
			{/each}
		</div>

		<ul class="grid">
			{#each shown as l (l.slug)}
				<li>
					<a href="/e/{l.slug}" class="card-link">
						<img src={thumbUrl(l.design)} alt="" width="120" height="197" loading="lazy" />
						<div class="info">
							<span class={['badge', badge(l).cls]}>{badge(l).text}</span>
							<h2>To {l.recipient}</h2>
							<p class="occ">{getOccasion(l.occasion).emoji} {getOccasion(l.occasion).name} · {day(l.createdAt)}</p>
							{#if l.excerpt && l.state !== 'burned'}<p class="ex">{l.excerpt}{l.excerpt.length >= 140 ? '…' : ''}</p>{/if}
							<p class="flags">
								{#if l.isPublic}<span>🌍 Open letter</span>{/if}
								{#if l.hasPasscode}<span>🔒</span>{/if}
								{#if l.readOnce}<span>🔥 Once</span>{/if}
								{#if l.music}<span>🎵</span>{/if}
								{#if l.voiceSeconds}<span>🎙️</span>{/if}
								{#if l.photoCount}<span>📷</span>{/if}
							</p>
						</div>
					</a>
				</li>
			{:else}
				<li class="empty-filter">Nothing here.</li>
			{/each}
		</ul>
	{:else}
		<section class="empty">
			<p class="big" aria-hidden="true">💌</p>
			<h2>No letters yet</h2>
			<p>When you write one on this device, it shows up here so you can see when it’s opened, edit it or share it again.</p>
			<a href="/write" class="btn-primary">Write your first letter</a>
		</section>
	{/if}
</main>

<style>
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px;
		margin: 6px 0 20px;
	}
	h1 {
		font-family: var(--font-display);
		font-size: clamp(34px, 8vw, 48px);
		font-weight: 600;
		line-height: 1;
		margin: 0;
	}
	.sub {
		color: var(--color-ink-faint);
		margin: 6px 0 0;
		font-size: 15px;
	}
	.note {
		background: rgba(255, 255, 255, 0.7);
		border-radius: 12px;
		padding: 8px 12px;
		font-size: 14px;
		margin-bottom: 14px;
	}
	.tabs {
		display: flex;
		gap: 6px;
		overflow-x: auto;
		margin-bottom: 16px;
		scrollbar-width: none;
	}
	.tabs button {
		flex: none;
		padding: 8px 14px;
		border-radius: 99px;
		border: 1px solid var(--color-line);
		background: rgba(255, 255, 255, 0.6);
		font-size: 14px;
	}
	.tabs button span {
		color: var(--color-ink-faint);
		margin-left: 2px;
	}
	.tabs button.on {
		background: var(--color-ink);
		color: #fff;
		border-color: var(--color-ink);
	}
	.tabs button.on span {
		color: #fff9;
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
		gap: 12px;
	}
	.card-link {
		display: flex;
		gap: 14px;
		padding: 12px;
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.7);
		border: 1px solid var(--color-line);
		transition: transform 0.15s, box-shadow 0.15s;
		height: 100%;
	}
	.card-link:hover {
		transform: translateY(-2px);
		box-shadow: 0 12px 28px -16px rgba(40, 25, 10, 0.4);
	}
	.card-link img {
		width: 84px;
		height: auto;
		aspect-ratio: 390 / 640;
		object-fit: cover;
		border-radius: 10px;
		flex: none;
		align-self: flex-start;
	}
	.info {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}
	.badge {
		align-self: flex-start;
		font-size: 11.5px;
		font-weight: 600;
		padding: 3px 9px;
		border-radius: 99px;
	}
	.badge.done {
		background: #e3f3ea;
		color: #23704a;
	}
	.badge.wait {
		background: #fbf0d6;
		color: #8a6514;
	}
	.badge.warn {
		background: #f8e1dd;
		color: var(--color-wax-deep);
	}
	.badge.muted {
		background: #eee8df;
		color: var(--color-ink-faint);
	}
	h2 {
		font-family: var(--font-display);
		font-size: 22px;
		font-weight: 600;
		margin: 2px 0 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.occ {
		font-size: 13px;
		color: var(--color-ink-faint);
		margin: 0;
	}
	.ex {
		font-family: var(--font-serif);
		font-size: 14px;
		color: var(--color-ink-soft);
		margin: 4px 0 0;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		overflow-wrap: anywhere;
	}
	.flags {
		display: flex;
		gap: 8px;
		font-size: 12.5px;
		color: var(--color-ink-faint);
		margin: 4px 0 0;
	}
	.empty,
	.empty-filter {
		text-align: center;
		padding: 40px 16px;
		color: var(--color-ink-soft);
	}
	.empty .big {
		font-size: 54px;
		margin: 0;
	}
	.empty h2 {
		white-space: normal;
		font-size: 30px;
	}
	.empty p {
		max-width: 420px;
		margin: 8px auto 20px;
	}
</style>
