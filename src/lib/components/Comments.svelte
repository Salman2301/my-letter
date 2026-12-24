<script lang="ts">
	import { enhance } from '$app/forms';
	import { LIMITS, REPORT_REASONS } from '$lib/letter';

	interface Props {
		comments: { id: string; name: string | null; body: string; createdAt: number }[];
		open: boolean;
		owner: boolean;
		error?: string | null;
		reported?: string | null;
	}
	let { comments, open, owner, error = null, reported = null }: Props = $props();
	let sending = $state(false);
	let reportFor = $state<string | null>(null);
	const fmt = (t: number) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
</script>

<section class="comments" aria-labelledby="comments-h">
	<h2 id="comments-h">{comments.length ? `${comments.length} ${comments.length === 1 ? 'note' : 'notes'} from readers` : 'Leave a note'}</h2>

	{#if comments.length}
		<ul>
			{#each comments as c (c.id)}
				<li>
					<div class="who"><b>{c.name ?? 'Someone'}</b> · <time datetime={new Date(c.createdAt).toISOString()}>{fmt(c.createdAt)}</time></div>
					<p>{c.body}</p>
					<div class="acts">
						{#if owner}
							<form method="POST" action="?/deleteComment" use:enhance>
								<input type="hidden" name="id" value={c.id} />
								<button class="mini">Remove</button>
							</form>
						{:else if reported === c.id}
							<span class="mini">Reported. Thank you.</span>
						{:else}
							<button type="button" class="mini" onclick={() => (reportFor = reportFor === c.id ? null : c.id)}>Report</button>
						{/if}
					</div>
					{#if reportFor === c.id && reported !== c.id}
						<form method="POST" action="?/report" class="report" use:enhance={() => async ({ update }) => { await update({ reset: false }); reportFor = null; }}>
							<input type="hidden" name="commentId" value={c.id} />
							<select name="reason" class="field" required aria-label="Why are you reporting this?">
								<option value="">Why?</option>
								{#each Object.entries(REPORT_REASONS) as [v, l] (v)}<option value={v}>{l}</option>{/each}
							</select>
							<button class="btn-ghost min-h-10">Send</button>
						</form>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	{#if open}
		<form
			method="POST"
			action="?/comment"
			class="write"
			use:enhance={() => {
				sending = true;
				return async ({ update, result }) => {
					sending = false;
					await update({ reset: result.type === 'success' });
				};
			}}
		>
			<div class="hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off" /></div>
			<label class="sr-only" for="c-body">Your note</label>
			<textarea id="c-body" name="comment" class="field" rows="3" maxlength={LIMITS.comment} placeholder="Say something kind…" required></textarea>
			<div class="row">
				<label class="sr-only" for="c-name">Your name (optional)</label>
				<input id="c-name" name="name" class="field" maxlength={LIMITS.commentName} placeholder="Your name (optional)" autocomplete="name" />
				<button class="btn-primary" disabled={sending}>{sending ? 'Posting…' : 'Post'}</button>
			</div>
			{#if error}<p class="err" role="alert">{error}</p>{/if}
		</form>
	{:else if !comments.length}
		<p class="closed">Comments are off for this letter.</p>
	{/if}
</section>

<style>
	.comments {
		max-width: 620px;
		margin: 0 auto;
	}
	h2 {
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 600;
		margin: 0 0 14px;
		text-align: center;
	}
	ul {
		list-style: none;
		padding: 0;
		margin: 0 0 18px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	li {
		background: rgba(255, 255, 255, 0.75);
		border: 1px solid var(--color-line);
		border-radius: 16px;
		padding: 12px 14px;
	}
	.who {
		font-size: 13px;
		color: var(--color-ink-faint);
	}
	.who b {
		color: var(--color-ink);
	}
	li p {
		margin: 4px 0 0;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		font-family: var(--font-serif);
		font-size: 16px;
		line-height: 1.55;
	}
	.acts {
		display: flex;
		justify-content: flex-end;
	}
	.mini {
		font-size: 12px;
		color: var(--color-ink-faint);
		text-decoration: underline;
	}
	.report {
		display: flex;
		gap: 8px;
		margin-top: 8px;
	}
	.write {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.row {
		display: flex;
		gap: 8px;
	}
	.row input {
		flex: 1;
		min-width: 0;
	}
	.hp {
		position: absolute;
		left: -9999px;
	}
	.err {
		color: var(--color-wax-deep);
		font-size: 13.5px;
	}
	.closed {
		text-align: center;
		color: var(--color-ink-faint);
		font-size: 14px;
	}
</style>
