<ol class="steps">
	<li class="step">
		<div class="vis v1" aria-hidden="true">
			<span class="pill p1">🎂 Birthday</span>
			<span class="pill p2 on">🙏 Thank you</span>
			<span class="pill p3">🪔 Diwali</span>
		</div>
		<span class="num">1</span>
		<h3>Pick the moment</h3>
		<p>Birthdays, apologies, festivals, goodbyes. Each one comes with designs made for it.</p>
	</li>
	<li class="step">
		<div class="vis v2" aria-hidden="true">
			<div class="pad">
				<span class="font-hand hand">Dear Mum,</span>
				<svg viewBox="0 0 160 40" width="160" height="40" class="scribble">
					<path
						d="M2 14c10-8 18 6 28-2s16 6 26-2 18 6 28-2 16 6 26-2 18 6 28-2M2 32c12-7 20 5 30-2s18 5 28-2 16 5 26-1"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
					/>
				</svg>
			</div>
			<span class="prompt">✨ Tap a prompt if you’re stuck</span>
		</div>
		<span class="num">2</span>
		<h3>Write it your way</h3>
		<p>In your own words. Gentle prompts help you begin when the words won’t come.</p>
	</li>
	<li class="step">
		<div class="vis v3" aria-hidden="true">
			<div class="bubble">
				<span class="env">💌</span>
				<span class="min-w-0">
					<b>Sam sent you a letter</b>
					<small>Tap to open it</small>
				</span>
			</div>
			<span class="tick">Delivered ✓✓</span>
		</div>
		<span class="num">3</span>
		<h3>Send the link</h3>
		<p>Share a private link over WhatsApp, text or email. They tap, and an envelope opens.</p>
	</li>
</ol>

<style>
	.steps {
		display: grid;
		gap: 14px;
		counter-reset: s;
	}
	@media (min-width: 768px) {
		.steps {
			grid-template-columns: repeat(3, 1fr);
			gap: 18px;
		}
	}
	.step {
		position: relative;
		padding: 14px 14px 24px;
		border-radius: 26px;
		background: rgb(255 255 255 / 0.55);
		border: 1px solid color-mix(in srgb, var(--color-line) 70%, transparent);
	}
	.num {
		position: absolute;
		top: 24px;
		left: 24px;
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: var(--color-ink);
		color: #fff;
		font-size: 14px;
		font-weight: 600;
	}
	h3 {
		margin: 18px 8px 0;
		font-family: var(--font-display);
		font-size: 26px;
		font-weight: 600;
		line-height: 1.1;
	}
	p {
		margin: 6px 8px 0;
		font-size: 15px;
		line-height: 1.5;
		color: var(--color-ink-soft);
		text-wrap: pretty;
	}
	.vis {
		position: relative;
		height: 160px;
		border-radius: 18px;
		overflow: hidden;
		display: grid;
		place-items: center;
		background: linear-gradient(160deg, #f6ebdc, #efdcc4);
	}
	/* 1 */
	.v1 {
		align-content: center;
		gap: 8px;
	}
	.pill {
		padding: 8px 14px;
		border-radius: 999px;
		background: #fff;
		font-size: 14px;
		font-weight: 500;
		box-shadow: 0 8px 18px -12px rgb(100 50 20 / 0.45);
	}
	.p1 {
		rotate: -4deg;
		translate: -24px 0;
	}
	.p2 {
		translate: 18px 0;
	}
	.p3 {
		rotate: 3deg;
		translate: -6px 0;
	}
	.pill.on {
		background: var(--color-wax);
		color: #fff;
		animation: choose 3.6s ease-in-out infinite;
	}
	@keyframes choose {
		0%,
		100% {
			transform: none;
		}
		50% {
			transform: scale(1.06);
		}
	}
	/* 2 */
	.v2 {
		background: linear-gradient(160deg, #eef0e6, #dfe5d2);
		align-content: center;
		gap: 12px;
	}
	.pad {
		width: 190px;
		padding: 14px 16px 10px;
		border-radius: 8px;
		background: #fffdf7;
		box-shadow: 0 14px 24px -16px rgb(40 60 30 / 0.45);
		color: #5a4d40;
	}
	.hand {
		font-size: 24px;
		line-height: 1;
	}
	.scribble path {
		stroke-dasharray: 520;
		stroke-dashoffset: 0;
		animation: write 4s ease-in-out infinite;
	}
	@keyframes write {
		0% {
			stroke-dashoffset: 520;
		}
		60%,
		100% {
			stroke-dashoffset: 0;
		}
	}
	.prompt {
		justify-self: center;
		font-size: 12px;
		font-weight: 500;
		padding: 5px 11px;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.8);
		color: #4f5d3c;
	}
	/* 3 */
	.v3 {
		background: linear-gradient(160deg, #e3ecef, #d2e0e4);
		align-content: center;
		justify-items: end;
		padding: 0 22px;
		gap: 6px;
	}
	.bubble {
		display: flex;
		align-items: center;
		gap: 10px;
		max-width: 100%;
		padding: 10px 14px 10px 10px;
		border-radius: 18px 18px 4px 18px;
		background: #dcf7c5;
		box-shadow: 0 10px 20px -14px rgb(20 60 40 / 0.5);
		animation: send 4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite;
	}
	.env {
		display: grid;
		place-items: center;
		flex: none;
		width: 40px;
		height: 40px;
		border-radius: 12px;
		background: #fff;
		font-size: 22px;
	}
	.bubble b {
		display: block;
		font-size: 14px;
		color: #1d2b22;
	}
	.bubble small {
		display: block;
		font-size: 12px;
		color: #4d6052;
	}
	.tick {
		font-size: 11px;
		color: #4f8fb0;
	}
	@keyframes send {
		0% {
			opacity: 0;
			transform: translateY(16px) scale(0.96);
		}
		12%,
		88% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
		}
	}
</style>
