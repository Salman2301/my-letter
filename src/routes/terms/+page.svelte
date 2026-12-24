<script lang="ts">
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
</script>

<svelte:head>
	<title>Rules &amp; privacy · my letter</title>
</svelte:head>

<SiteHeader />

<main class="mx-auto max-w-2xl px-4 pb-10 sm:px-6">
	<h1 class="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
		Rules &amp; privacy
	</h1>
	<div
		class="text-ink-soft [&_h2]:text-ink mt-6 space-y-8 text-[16px] leading-relaxed [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold"
	>
		<section>
			<h2>The short version</h2>
			<p>
				my letter is a small, free tool for sending heartfelt letters. Be kind, keep it legal, and
				only send letters to people who’d want to hear from you.
			</p>
		</section>
		<section>
			<h2>What’s not allowed</h2>
			<ul class="list-disc space-y-1 pl-5">
				<li>Harassment, bullying, threats or hate.</li>
				<li>Spam, scams, phishing or links meant to trick people.</li>
				<li>Sexual content involving minors, or anything illegal.</li>
				<li>Pretending to be someone you’re not in order to deceive.</li>
			</ul>
			<p class="mt-2">
				Every letter has a “Report this letter” link. Letters reported by several people are hidden
				automatically, and we may remove anything that breaks these rules.
			</p>
		</section>
		<section>
			<h2>What we store</h2>
			<ul class="list-disc space-y-1 pl-5">
				<li>Your letter: the names you enter, the text, and the style you picked.</li>
				<li>
					An optional passcode, stored only as a one-way hash. We can’t read it or recover it.
				</li>
				<li>
					How many times the letter was opened, and when it was first opened. You see this on your
					private page.
				</li>
				<li>
					A salted, one-way hash of your IP address, used only to rate-limit abuse. We never store
					the raw IP.
				</li>
			</ul>
			<p class="mt-2">
				There are no accounts, no ads, no analytics trackers and no third-party cookies. One small
				cookie on your device remembers which letters you wrote, so your own visits don’t count as
				opens.
			</p>
		</section>
		<section>
			<h2>Who can read a letter</h2>
			<p>
				Anyone with its link. Links are long and random, and they are never listed or indexed, but
				treat them like a key. Add a passcode for extra privacy, or an expiry so the link stops
				working after a while.
			</p>
		</section>
		<section>
			<h2>Deleting</h2>
			<p>
				Open your private link and tap “Delete letter”. It’s removed from our database straight
				away. Expired letters stay unreadable, and you can delete them the same way.
			</p>
		</section>
	</div>
</main>

<SiteFooter />
