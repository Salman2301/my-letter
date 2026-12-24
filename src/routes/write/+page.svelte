<script lang="ts">
	import LetterForm from '$lib/components/LetterForm.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import type { FormValues } from '$lib/letter';

	let { data, form } = $props();

	const initial = $derived<FormValues>(
		form?.values ? ({ ...data.initial, ...form.values } as FormValues) : data.initial
	);
</script>

<svelte:head>
	<title>Write a letter · my letter</title>
	<meta name="description" content="Write a heartfelt letter and share it with a private link." />
</svelte:head>

<SiteHeader cta={false} />

<main class="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
	<h1 class="font-display mt-2 mb-6 text-4xl font-semibold tracking-tight sm:text-5xl">
		Write your letter
	</h1>
	<LetterForm mode="create" {initial} errors={form?.errors} submitLabel="Seal & get link" />
</main>
