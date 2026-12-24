<script lang="ts">
	import { page } from '$app/state';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
</script>

<svelte:head>
	<title>{page.status === 404 ? 'Not found' : 'Something went wrong'} · my letter</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<SiteHeader />

<main class="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
	<p class="font-display text-wax/70 text-7xl font-semibold">{page.status}</p>
	<h1 class="font-display mt-2 text-3xl font-semibold">
		{page.status === 404 ? 'This letter got lost in the post' : 'Something went wrong'}
	</h1>
	<p class="text-ink-soft mt-3">{page.error?.message}</p>
	<a href="/write" class="btn-primary mt-8">Write a letter</a>
</main>
