<script lang="ts">
  let { t, consent, open = $bindable(false), onsave } = $props();
  let a = $state(false);
  let e = $state(false);
  $effect(() => { if (open) { a = consent?.a ?? false; e = consent?.e ?? false; } });
</script>

{#if consent === null && !open}
  <div class="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-3 z-40 max-h-[85dvh] overflow-y-auto max-w-md rounded-3xl border-2 border-line bg-card p-5 shadow-hard-lg sm:right-auto sm:bottom-4" role="dialog" aria-label="Cookies">
    <p class="font-display text-base leading-snug sm:text-lg">{t.cookie_text}</p>
    <div class="mt-4 grid gap-2 sm:flex sm:flex-wrap">
      <button class="btn-berry" onclick={() => onsave(true, true)}>{t.cookie_all}</button>
      <button class="btn-plain" onclick={() => onsave(false, false)}>{t.cookie_necessary}</button>
      <button class="btn-plain" onclick={() => (open = true)}>{t.cookie_settings}</button>
    </div>
  </div>
{/if}

{#if open}
  <div class="fixed inset-0 z-50 grid place-items-center bg-black/60 p-3" role="dialog" aria-modal="true" aria-label={t.cookie_settings}>
    <div class="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-line bg-cream p-5 sm:p-6">
      <div class="space-y-4">
        <label class="flex items-start gap-3"><input type="checkbox" checked disabled class="mt-1.5 h-5 w-5 accent-pistachio" />
          <span><b>{t.c_nec_t}</b><br /><span class="text-sm">{t.c_nec_d}</span></span></label>
        <label class="flex items-start gap-3"><input type="checkbox" bind:checked={a} class="mt-1.5 h-5 w-5 accent-berry" />
          <span><b>{t.c_ana_t}</b><br /><span class="text-sm">{t.c_ana_d}</span></span></label>
        <label class="flex items-start gap-3"><input type="checkbox" bind:checked={e} class="mt-1.5 h-5 w-5 accent-berry" />
          <span><b>{t.c_ext_t}</b><br /><span class="text-sm">{t.c_ext_d}</span></span></label>
      </div>
      <div class="mt-6 flex gap-2">
        <button class="btn-berry" onclick={() => { onsave(a, e); open = false; }}>{t.cookie_save}</button>
        <button class="btn-plain" onclick={() => (open = false)} aria-label="×">×</button>
      </div>
    </div>
  </div>
{/if}
