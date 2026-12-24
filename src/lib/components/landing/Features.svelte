<script lang="ts">
	import { onMount } from 'svelte';

	// Countdown demo: starts at a fixed value so server and browser render the same thing.
	let left = $state(2 * 86400 + 7 * 3600 + 41 * 60 + 12);
	const pad = (n: number) => String(n).padStart(2, '0');
	const parts = $derived([
		[pad(Math.floor(left / 86400)), 'days'],
		[pad(Math.floor((left % 86400) / 3600)), 'hrs'],
		[pad(Math.floor((left % 3600) / 60)), 'min'],
		[pad(left % 60), 'sec']
	]);
	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const t = setInterval(() => (left = left > 0 ? left - 1 : 2 * 86400), 1000);
		return () => clearInterval(t);
	});

	const wave = [
		6, 10, 16, 22, 14, 26, 32, 20, 12, 18, 28, 36, 24, 14, 8, 16, 26, 30, 18, 10, 20, 34, 26, 16,
		10, 14, 22, 12, 8, 6
	];
</script>

<ul class="bento">
	<!-- Stickers -->
	<li class="f-card c-stickers">
		<div class="demo" aria-hidden="true">
			<div class="mini-paper">
				<span class="ln w60"></span><span class="ln"></span><span class="ln w80"></span><span
					class="ln w70"
				></span>
				<span class="stk s1">🌸</span>
				<span class="stk s2">🎉</span>
				<span class="stk s3">💛</span>
			</div>
			<span class="cursor">👆</span>
		</div>
		<h3>Stickers, placed by you</h3>
		<p>Drop little emoji stickers anywhere on the page, exactly where they belong.</p>
	</li>

	<!-- Music -->
	<li class="f-card c-music">
		<div class="demo" aria-hidden="true">
			<div class="player">
				<span class="disc">♪</span>
				<span class="min-w-0 flex-1">
					<span class="t1">Their song</span>
					<span class="t2">Plays softly while they read</span>
				</span>
				<span class="eq">
					{#each Array(5) as _, i (i)}<i style="--i:{i}"></i>{/each}
				</span>
			</div>
		</div>
		<h3>A song in the background</h3>
		<p>Pick a gentle soundtrack that starts when they open your letter.</p>
	</li>

	<!-- Voice -->
	<li class="f-card c-voice">
		<div class="demo" aria-hidden="true">
			<div class="voice">
				<span class="play">
					<svg viewBox="0 0 16 16" width="14" height="14">
						<path d="M4.5 2.5v11l9-5.5z" fill="currentColor" />
					</svg>
				</span>
				<span class="wave">
					{#each wave as h, i (i)}<i style="--h:{h}px;--i:{i}"></i>{/each}
				</span>
				<span class="dur">0:24</span>
			</div>
			<span class="mic">🎙️ <span class="font-hand text-[19px]">“Hi you…”</span></span>
		</div>
		<h3>Your own voice</h3>
		<p>Record a voice note and read it to them yourself. Nothing sounds more like you.</p>
	</li>

	<!-- Scheduled reveal -->
	<li class="f-card c-reveal">
		<div class="demo" aria-hidden="true">
			<div class="count">
				<span class="lbl">🎂 Opens on their birthday</span>
				<span class="tiles">
					{#each parts as [v, u] (u)}
						<span class="tile"><b>{v}</b><small>{u}</small></span>
					{/each}
				</span>
			</div>
		</div>
		<h3>Opens when it should</h3>
		<p>
			Send it today, and it stays sealed until their birthday, your anniversary, or midnight on New
			Year.
		</p>
	</li>

	<!-- Passcode -->
	<li class="f-card c-lock">
		<div class="demo" aria-hidden="true">
			<div class="lock">
				<svg class="padlock" viewBox="0 0 40 46" width="40" height="46">
					<path
						class="shackle"
						d="M11 20v-7a9 9 0 0 1 18 0v7"
						fill="none"
						stroke="currentColor"
						stroke-width="4"
						stroke-linecap="round"
					/>
					<rect x="5" y="19" width="30" height="24" rx="6" fill="currentColor" />
					<circle cx="20" cy="30" r="3" fill="#fff" />
				</svg>
				<span class="dots">
					{#each Array(4) as _, i (i)}<i style="--i:{i}"></i>{/each}
				</span>
			</div>
		</div>
		<h3>A passcode, if you like</h3>
		<p>Lock it with a word only the two of you know. We keep only a one-way hash.</p>
	</li>

	<!-- Read once / expiry -->
	<li class="f-card c-once">
		<div class="demo" aria-hidden="true">
			<div class="once">
				<span class="ln w60"></span><span class="ln"></span><span class="ln w80"></span><span
					class="ln w50"
				></span>
				<span class="badge">Read once</span>
			</div>
		</div>
		<h3>Read once, then gone</h3>
		<p>Some words are for one reading only. Or set an expiry, and the link quietly lets go.</p>
	</li>

	<!-- Open letters -->
	<li class="f-card c-open">
		<div class="demo open-demo" aria-hidden="true">
			<div class="open-letter">
				<span class="ol-tag">Open letter</span>
				<span class="ol-title">To every teacher who stayed late</span>
				<span class="ln"></span><span class="ln w80"></span>
				<span class="share">
					<span class="sb" title="X">
						<svg viewBox="0 0 24 24" width="13" height="13">
							<path
								d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"
								fill="currentColor"
							/>
						</svg>
					</span>
					<span class="sb" title="LinkedIn">
						<svg viewBox="0 0 24 24" width="13" height="13">
							<path
								d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"
								fill="currentColor"
							/>
						</svg>
					</span>
					<span class="sb" title="Facebook">
						<svg viewBox="0 0 24 24" width="13" height="13">
							<path
								d="M14 8.5V6.8c0-.8.5-1.3 1.4-1.3H17V2.2C16.4 2.1 15.3 2 14.2 2 11.8 2 10 3.5 10 6.3v2.2H7.5V12H10v10h4V12h2.7l.4-3.5z"
								fill="currentColor"
							/>
						</svg>
					</span>
					<span class="sb" title="WhatsApp">
						<svg viewBox="0 0 24 24" width="13" height="13">
							<path
								d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"
								fill="currentColor"
							/>
						</svg>
					</span>
				</span>
			</div>
			<div class="comments">
				<span class="cm m1"><b>Asha</b> Mr. Kapoor, this was you. Thank you. 🍎</span>
				<span class="cm m2"><b>Tom</b> Sending this to my old maths teacher.</span>
				<span class="cm m3"><b>Lin</b> Crying on the bus 🥹</span>
			</div>
		</div>
		<h3>Open letters, for everyone</h3>
		<p>
			Make a letter public and let people leave kind words. Share it on X, LinkedIn, Facebook or
			WhatsApp in a tap.
		</p>
	</li>
</ul>

<style>
	.bento {
		display: grid;
		gap: 12px;
		grid-auto-flow: column;
		grid-auto-columns: min(84%, 320px);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: 16px;
		margin-inline: -16px;
		padding: 4px 16px 18px;
		scrollbar-width: none;
	}
	.bento::-webkit-scrollbar {
		display: none;
	}
	.bento > li {
		scroll-snap-align: start;
	}
	@media (min-width: 640px) {
		.bento {
			grid-auto-flow: row;
			grid-auto-columns: auto;
			overflow: visible;
			margin-inline: 0;
			padding: 0;
			gap: 14px;
			grid-template-columns: repeat(2, 1fr);
		}
		.c-open {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.bento {
			grid-template-columns: repeat(6, 1fr);
		}
		.c-stickers,
		.c-music,
		.c-voice {
			grid-column: span 2;
		}
		.c-reveal,
		.c-lock {
			grid-column: span 3;
		}
		.c-once {
			grid-column: span 2;
		}
		.c-open {
			grid-column: span 4;
		}
	}
	.f-card {
		display: flex;
		flex-direction: column;
		padding: 14px 14px 22px;
		border-radius: 26px;
		background: #fffdf9;
		border: 1px solid color-mix(in srgb, var(--color-line) 75%, transparent);
		box-shadow:
			0 1px 0 rgb(0 0 0 / 0.03),
			0 20px 40px -30px rgb(90 50 20 / 0.45);
	}
	.f-card h3 {
		margin: 18px 8px 0;
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.01em;
		color: var(--color-ink);
	}
	.f-card p {
		margin: 6px 8px 0;
		font-size: 15px;
		line-height: 1.5;
		color: var(--color-ink-soft);
		text-wrap: pretty;
	}
	.demo {
		position: relative;
		height: 168px;
		border-radius: 18px;
		overflow: hidden;
		display: grid;
		place-items: center;
		background: var(--demo-bg, linear-gradient(160deg, #f7ede0, #f1e2cf));
	}
	.ln {
		display: block;
		height: 6px;
		border-radius: 9px;
		background: color-mix(in srgb, var(--color-ink) 14%, transparent);
		width: 100%;
	}
	.w50 {
		width: 50%;
	}
	.w60 {
		width: 60%;
	}
	.w70 {
		width: 70%;
	}
	.w80 {
		width: 80%;
	}

	/* stickers */
	.c-stickers {
		--demo-bg: linear-gradient(160deg, #fde9e4, #f7d9cf);
	}
	.mini-paper {
		position: relative;
		width: 150px;
		height: 118px;
		padding: 18px 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		background: #fffaf3;
		border-radius: 8px;
		rotate: -3deg;
		box-shadow: 0 14px 24px -14px rgb(120 50 30 / 0.45);
	}
	.stk {
		position: absolute;
		font-size: 30px;
		line-height: 1;
		filter: drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff)
			drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 3px 3px rgb(0 0 0 / 0.25));
		animation: place 6s cubic-bezier(0.3, 1.5, 0.5, 1) infinite;
	}
	.s1 {
		left: -14px;
		top: -12px;
		rotate: -14deg;
	}
	.s2 {
		right: -12px;
		top: 30px;
		rotate: 12deg;
		animation-delay: 0.9s;
	}
	.s3 {
		left: 46px;
		bottom: -14px;
		rotate: 6deg;
		animation-delay: 1.8s;
	}
	@keyframes place {
		0%,
		8% {
			opacity: 0;
			transform: scale(1.8) translateY(-10px);
		}
		16%,
		88% {
			opacity: 1;
			transform: none;
		}
		96%,
		100% {
			opacity: 0;
			transform: scale(0.8);
		}
	}
	.cursor {
		position: absolute;
		font-size: 22px;
		right: 22%;
		bottom: 16%;
		animation: tap 2s ease-in-out infinite;
	}
	@keyframes tap {
		50% {
			transform: translate(-6px, -6px) scale(0.92);
		}
	}

	/* music */
	.c-music {
		--demo-bg: linear-gradient(160deg, #2f2a4e, #4a3a66);
	}
	.player {
		display: flex;
		align-items: center;
		gap: 12px;
		width: min(250px, 86%);
		padding: 12px 14px;
		border-radius: 16px;
		background: rgb(255 255 255 / 0.1);
		border: 1px solid rgb(255 255 255 / 0.14);
		color: #fff;
		backdrop-filter: blur(6px);
	}
	.disc {
		flex: none;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		font-size: 18px;
		background: conic-gradient(from 0deg, #f4c3d2, #c9bfe6, #f7d9a6, #f4c3d2);
		color: #2f2a4e;
		animation: spin 6s linear infinite;
	}
	@keyframes spin {
		to {
			rotate: 360deg;
		}
	}
	.t1 {
		display: block;
		font-size: 14px;
		font-weight: 600;
	}
	.t2 {
		display: block;
		font-size: 11.5px;
		opacity: 0.7;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.eq {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 24px;
	}
	.eq i {
		width: 4px;
		height: 60%;
		border-radius: 2px;
		background: #f4c3d2;
		transform-origin: bottom;
		animation: eq 0.9s ease-in-out infinite alternate;
		animation-delay: calc(var(--i) * -0.23s);
	}
	@keyframes eq {
		from {
			transform: scaleY(0.25);
		}
		to {
			transform: scaleY(1.6);
		}
	}

	/* voice */
	.c-voice {
		--demo-bg: linear-gradient(160deg, #e6efe6, #d6e5d6);
	}
	.voice {
		display: flex;
		align-items: center;
		gap: 10px;
		width: min(270px, 88%);
		padding: 10px 14px 10px 10px;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 12px 24px -14px rgb(30 70 40 / 0.45);
	}
	.play {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: #3f6b4c;
		color: #fff;
	}
	.wave {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 36px;
		min-width: 0;
	}
	.wave i {
		width: 3px;
		height: var(--h);
		border-radius: 2px;
		background: #b9cfbe;
		animation: played 4s linear infinite;
		animation-delay: calc(var(--i) * 0.11s);
	}
	@keyframes played {
		0%,
		60% {
			background: #3f6b4c;
		}
		61%,
		100% {
			background: #b9cfbe;
		}
	}
	.dur {
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		color: #4d6b55;
	}
	.mic {
		position: absolute;
		left: 18px;
		top: 16px;
		color: #3f6b4c;
		font-size: 14px;
	}

	/* reveal */
	.c-reveal {
		--demo-bg: linear-gradient(160deg, #fff1d6, #fbe0b5);
	}
	.count {
		display: grid;
		justify-items: center;
		gap: 12px;
	}
	.lbl {
		font-size: 13px;
		font-weight: 600;
		color: #8a5a1c;
		padding: 5px 12px;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.65);
	}
	.tiles {
		display: flex;
		gap: 8px;
	}
	.tile {
		display: grid;
		justify-items: center;
		width: 58px;
		padding: 9px 0 7px;
		border-radius: 14px;
		background: #fff;
		box-shadow: 0 10px 20px -12px rgb(140 90 20 / 0.5);
	}
	.tile b {
		font-family: var(--font-display);
		font-size: 28px;
		line-height: 1;
		font-weight: 600;
		color: var(--color-ink);
		font-variant-numeric: tabular-nums;
	}
	.tile small {
		margin-top: 3px;
		font-size: 10px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-ink-faint);
	}

	/* lock */
	.c-lock {
		--demo-bg: linear-gradient(160deg, #f3e3e0, #e9cfcb);
	}
	.lock {
		display: grid;
		justify-items: center;
		gap: 14px;
		color: var(--color-wax);
	}
	.shackle {
		animation: unlock 5s ease-in-out infinite;
	}
	@keyframes unlock {
		0%,
		70% {
			transform: none;
		}
		78%,
		92% {
			transform: translateY(-5px);
		}
		100% {
			transform: none;
		}
	}
	.dots {
		display: flex;
		gap: 10px;
	}
	.dots i {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--color-wax);
		border: 2px solid var(--color-wax);
		animation: dot 5s steps(1) infinite;
		animation-delay: calc(var(--i) * 0.45s);
	}
	@keyframes dot {
		0% {
			background: transparent;
		}
		12%,
		90% {
			background: var(--color-wax);
		}
	}

	/* read once */
	.c-once {
		--demo-bg: linear-gradient(160deg, #e8eaf3, #d9ddee);
	}
	.once {
		position: relative;
		width: 150px;
		padding: 20px 16px;
		display: flex;
		flex-direction: column;
		gap: 10px;
		background: #fff;
		border-radius: 8px;
		box-shadow: 0 14px 24px -14px rgb(40 50 100 / 0.4);
	}
	.once .ln {
		animation: dissolve 5s ease-in-out infinite;
	}
	.once .ln:nth-child(2) {
		animation-delay: 0.15s;
	}
	.once .ln:nth-child(3) {
		animation-delay: 0.3s;
	}
	.once .ln:nth-child(4) {
		animation-delay: 0.45s;
	}
	@keyframes dissolve {
		0%,
		45% {
			opacity: 1;
			filter: none;
			transform: none;
		}
		65%,
		85% {
			opacity: 0;
			filter: blur(4px);
			transform: translateY(-6px) scaleX(1.06);
		}
		100% {
			opacity: 1;
		}
	}
	.badge {
		position: absolute;
		right: -14px;
		top: -10px;
		font-size: 11px;
		font-weight: 600;
		padding: 4px 9px;
		border-radius: 999px;
		color: #fff;
		background: #4a5596;
		rotate: 6deg;
	}

	/* open letters */
	.c-open {
		--demo-bg: linear-gradient(160deg, #f6eee2, #eedfc9);
	}
	.open-demo {
		height: 200px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		padding: 0 14px;
	}
	.open-letter {
		flex: none;
		width: 170px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 16px 14px 12px;
		background: #fffaf3;
		border-radius: 10px;
		box-shadow: 0 14px 24px -14px rgb(120 70 30 / 0.45);
	}
	.ol-tag {
		align-self: flex-start;
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-wax);
	}
	.ol-title {
		font-family: var(--font-display);
		font-size: 18px;
		font-weight: 600;
		line-height: 1.1;
		color: var(--color-ink);
	}
	.share {
		display: flex;
		gap: 6px;
		margin-top: 4px;
	}
	.sb {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		background: var(--color-ink);
		color: #fff;
	}
	.comments {
		display: none;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}
	@media (min-width: 400px) {
		.comments {
			display: flex;
		}
	}
	.cm {
		max-width: 260px;
		padding: 8px 12px;
		border-radius: 14px 14px 14px 4px;
		background: #fff;
		font-size: 12.5px;
		line-height: 1.35;
		color: var(--color-ink-soft);
		box-shadow: 0 8px 18px -12px rgb(90 50 20 / 0.4);
		animation: cm 7s ease-out infinite;
	}
	.cm b {
		display: block;
		font-size: 11.5px;
		color: var(--color-ink);
	}
	.m2 {
		animation-delay: 0.6s;
	}
	.m3 {
		animation-delay: 1.2s;
	}
	@keyframes cm {
		0%,
		4% {
			opacity: 0;
			transform: translateY(10px);
		}
		12%,
		90% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
		}
	}
</style>
