<script lang="ts">
	import { PAPERS, type PaperId, type ScriptId } from '$lib/occasions';
	import { toParagraphs } from '$lib/letter';

	interface Props {
		recipient: string;
		sender: string | null;
		closing: string | null;
		paper: PaperId;
		script: ScriptId;
		body: string;
		date?: string | null;
		/** compact = used in the live preview */
		compact?: boolean;
	}
	let {
		recipient,
		sender,
		closing,
		paper,
		script,
		body,
		date = null,
		compact = false
	}: Props = $props();

	const p = $derived(PAPERS[paper]);
	const paragraphs = $derived(toParagraphs(body));
	const dateLabel = $derived(
		date
			? new Date(date).toLocaleDateString(undefined, {
					day: 'numeric',
					month: 'long',
					year: 'numeric'
				})
			: null
	);
</script>

<article
	class={['paper', { compact, hand: script === 'hand', dark: paper === 'midnight' }]}
	style="--bg:{p.bg};--ink:{p.ink};--muted:{p.muted};--accent:{p.accent}"
	aria-label="Letter for {recipient || 'someone'}"
>
	{#if dateLabel}<p class="date">{dateLabel}</p>{/if}
	<p class="greeting">Dear {recipient || '…'},</p>
	<div class="body">
		{#each paragraphs as lines, i (i)}
			<p>
				{#each lines as line, j (j)}{#if j > 0}<br />{/if}{line}{/each}
			</p>
		{/each}
	</div>
	{#if closing || sender}
		<div class="signoff">
			{#if closing}<p class="closing">{closing}</p>{/if}
			{#if sender}<p class="sender">{sender}</p>{/if}
		</div>
	{/if}
</article>

<style>
	.paper {
		position: relative;
		background-color: var(--bg);
		background-image:
			radial-gradient(120% 80% at 0% 0%, rgba(255, 255, 255, 0.55), transparent 60%),
			radial-gradient(100% 70% at 100% 100%, rgba(0, 0, 0, 0.035), transparent 60%);
		color: var(--ink);
		border-radius: 6px;
		padding: clamp(28px, 7vw, 64px) clamp(22px, 7vw, 68px) clamp(36px, 8vw, 72px);
		box-shadow:
			0 1px 1px rgba(0, 0, 0, 0.04),
			0 12px 32px -12px rgba(60, 40, 20, 0.28),
			0 40px 80px -40px rgba(60, 40, 20, 0.25);
		font-family: var(--font-serif);
		font-size: clamp(17px, 2.2vw, 19px);
		line-height: 1.75;
		overflow-wrap: anywhere;
	}
	.paper.dark {
		background-image:
			radial-gradient(120% 80% at 0% 0%, rgba(255, 255, 255, 0.06), transparent 60%),
			radial-gradient(100% 70% at 100% 100%, rgba(0, 0, 0, 0.25), transparent 60%);
	}
	.paper.hand {
		font-family: var(--font-hand);
		font-size: clamp(23px, 3vw, 27px);
		line-height: 1.45;
		font-weight: 500;
	}
	.date {
		text-align: right;
		color: var(--muted);
		font-size: 0.82em;
		margin-bottom: 1.6em;
		font-family: var(--font-serif);
		font-style: italic;
	}
	.hand .date {
		font-size: 0.66em;
	}
	.greeting {
		font-family: var(--font-display);
		font-size: 1.55em;
		font-weight: 600;
		line-height: 1.2;
		margin-bottom: 0.9em;
	}
	.hand .greeting {
		font-family: var(--font-hand);
		font-size: 1.3em;
	}
	.body p + p {
		margin-top: 1em;
	}
	.signoff {
		margin-top: 2.2em;
		text-align: right;
	}
	.closing {
		font-style: italic;
		color: var(--muted);
	}
	.hand .closing {
		font-style: normal;
	}
	.sender {
		margin-top: 0.15em;
		font-family: var(--font-hand);
		font-size: 1.6em;
		font-weight: 600;
		line-height: 1.1;
		color: var(--accent);
	}
	.compact {
		font-size: 16px;
		padding: 28px 24px 36px;
	}
	.compact.hand {
		font-size: 22px;
	}
</style>
