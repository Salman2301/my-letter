<script lang="ts">
	import Editor from '$lib/components/editor/Editor.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Write a letter · my letter</title>
	<meta name="description" content="Write a heartfelt letter on beautiful stationery and share it with a private link." />
</svelte:head>

<SiteHeader />

<main class="mx-auto max-w-2xl px-4 pb-10 sm:px-6">
	<h1 class="font-display mt-2 mb-5 text-4xl font-semibold tracking-tight sm:text-5xl">Write your letter</h1>
	<Editor mode="create" initial={data.initial} design={data.design} errors={form?.errors} submitLabel="Seal & get link" />
</main>
