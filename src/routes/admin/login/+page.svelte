<script>
  let { form } = $props();
</script>
<svelte:head><title>Prihlásenie</title><meta name="robots" content="noindex" /></svelte:head>
<main class="grid min-h-[100dvh] place-items-center p-4">
  <form method="POST" class="card w-full max-w-sm space-y-4">
    <div role="heading" aria-level="1" class="font-display text-2xl font-black">Prihlásenie</div>
    <input class="field" type="password" name="password" placeholder="Heslo" autocomplete="current-password" required />
    {#if form?.error}<p class="text-sm font-semibold text-berry">{form.error}</p>{/if}
    <button class="btn-berry" type="submit">Prihlásiť sa</button>
  </form>
</main>
