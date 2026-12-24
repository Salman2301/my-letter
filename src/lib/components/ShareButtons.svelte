<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		url: string;
		/** the message that goes with the link */
		text: string;
		/** show the social networks (open letters); private letters get copy / WhatsApp / email only */
		social?: boolean;
	}
	let { url, text, social = false }: Props = $props();
	let copied = $state(false);
	let canShare = $state(false);
	onMount(() => (canShare = typeof navigator.share === 'function'));

	const enc = encodeURIComponent;
	const links = $derived([
		{ id: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/?text=${enc(`${text} ${url}`)}`, show: true },
		{ id: 'x', label: 'X', href: `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`, show: social },
		{ id: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, show: social },
		{ id: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, show: social },
		{ id: 'email', label: 'Email', href: `mailto:?subject=${enc(text)}&body=${enc(`${text}\n\n${url}`)}`, show: true }
	].filter((l) => l.show));

	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			copied = true;
			setTimeout(() => (copied = false), 2200);
		} catch {
			/* clipboard blocked: the link is visible to copy by hand */
		}
	}
	async function nativeShare() {
		try {
			await navigator.share({ title: text, text, url });
		} catch {
			/* cancelled */
		}
	}
</script>

<div class="share">
	<button type="button" class="btn-primary main" onclick={copy}>
		{#if copied}✓ Link copied{:else}Copy link{/if}
	</button>
	{#if canShare}
		<button type="button" class="btn-ghost" onclick={nativeShare}>Share…</button>
	{/if}
	<div class="row">
		{#each links as l (l.id)}
			<a class={['net', l.id]} href={l.href} target="_blank" rel="noopener noreferrer">
				<span class="ico" aria-hidden="true">
					{#if l.id === 'whatsapp'}<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.5-.3Z"/></svg>
					{:else if l.id === 'x'}<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg>
					{:else if l.id === 'linkedin'}<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4v11H3v-11Zm7 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6v5.4h-4v-4.8c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v4.9h-4v-11Z"/></svg>
					{:else if l.id === 'facebook'}<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 21v-7.7h2.6l.4-3h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.2c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg>
					{:else}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>{/if}
				</span>
				<span class="lbl">{l.label}</span>
			</a>
		{/each}
	</div>
</div>

<style>
	.share {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		align-items: center;
		justify-content: center;
	}
	.main {
		min-width: 160px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		justify-content: center;
		width: 100%;
	}
	.net {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 9px 14px;
		border-radius: 99px;
		background: #fff;
		border: 1px solid var(--color-line);
		font-size: 14px;
		font-weight: 500;
		color: var(--color-ink);
		transition: transform 0.12s, border-color 0.12s;
	}
	.net:hover {
		transform: translateY(-1px);
		border-color: var(--color-ink-faint);
	}
	.ico {
		width: 18px;
		height: 18px;
		display: grid;
	}
	.ico :global(svg) {
		width: 18px;
		height: 18px;
	}
	.whatsapp .ico {
		color: #1faa53;
	}
	.linkedin .ico {
		color: #0a66c2;
	}
	.facebook .ico {
		color: #1877f2;
	}
</style>
