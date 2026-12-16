<script lang="ts">
  import { enhance } from '$app/forms';
  let { data, form } = $props();
  const st = $derived(data.stats);
  const c = $derived(data.content);
  const catName = (id: string) => c.categories.find((x: any) => x.id === id)?.name_sk ?? 'bez kategórie';
  const blank = { title_sk: '', title_ru: '', title_en: '', desc_sk: '', desc_ru: '', desc_en: '' };
  const blankFlavor = { name_sk: '', name_ru: '', name_en: '', desc_sk: '', desc_ru: '', desc_en: '' };
  const blankFaq = { q_sk: '', q_ru: '', q_en: '', a_sk: '', a_ru: '', a_en: '' };
  const offers = $derived([...c.offers, blank]);
  const flavors = $derived([...c.flavors, blankFlavor]);
  const faq = $derived([...c.faq, blankFaq]);
  const nice = { ig: 'Instagram', fb: 'Facebook', direct: 'Priamo', other: 'Inde' } as Record<string, string>;
  let selected = $state<string[]>([]);
  const allIds = $derived(c.gallery.map((g: any) => g.id));
  const allSelected = $derived(allIds.length > 0 && allIds.every((id: string) => selected.includes(id)));
  const bulk = () => async ({ update }: any) => { await update({ reset: false }); selected = []; };
  const keep = () => async ({ update }: any) => update({ reset: false });
</script>
<svelte:head><title>Správa webu</title><meta name="robots" content="noindex" /></svelte:head>

{#snippet meta()}
  <select name="category" class="field">
    <option value="">Bez kategórie</option>
    {#each c.categories as k}<option value={k.id}>{k.name_sk}</option>{/each}
  </select>
  <input class="field" name="caption_sk" placeholder="Popisok SK" />
  <input class="field" name="caption_ru" placeholder="Popisok RU" />
  <input class="field" name="caption_en" placeholder="Popisok EN" />
{/snippet}

<main class="mx-auto max-w-4xl space-y-6 p-4 pb-20 sm:space-y-8 sm:p-5">
  <div class="flex items-center justify-between gap-3">
    <div role="heading" aria-level="1" class="font-display text-2xl font-black sm:text-3xl">Správa webu</div>
    <form method="POST" action="?/logout"><button class="btn-plain">Odhlásiť</button></form>
  </div>

  {#if form?.error}<p class="rounded-2xl bg-berry/30 p-3 font-semibold">{form.error}</p>{/if}
  {#if form?.ok}<p class="rounded-2xl bg-pistachio/40 p-3 font-semibold">{form.ok}</p>{/if}

  <div class="card space-y-4">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Posledných 30 dní</div>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div class="rounded-2xl bg-lemon/50 p-3"><div class="text-3xl font-black">{st.visits}</div>návštev</div>
      {#each Object.entries(st.src) as [k, v]}<div class="rounded-2xl border bg-cream p-3"><div class="text-2xl font-black">{v}</div>z {nice[k]}</div>{/each}
    </div>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
      <div class="rounded-2xl bg-berry/20 p-3"><div class="text-2xl font-black">{st.clicks.ig}</div>Instagram DM</div>
      <div class="rounded-2xl bg-berry/20 p-3"><div class="text-2xl font-black">{st.clicks.tg}</div>Telegram</div>
      <div class="rounded-2xl bg-berry/20 p-3"><div class="text-2xl font-black">{st.clicks.wa}</div>WhatsApp</div>
      <div class="rounded-2xl bg-berry/20 p-3"><div class="text-2xl font-black">{st.clicks.phone}</div>Telefón</div>
      <div class="rounded-2xl bg-berry/20 p-3"><div class="text-2xl font-black">{st.clicks.form}</div>Formulár</div>
    </div>
    <div class="grid gap-3 sm:grid-cols-2">
      <div>
        <b>Najobľúbenejšie torty</b>
        {#each st.top as x}<div class="flex justify-between border-b py-1"><span>{x.caption}</span><b>{x.n}</b></div>{:else}<p class="text-sm">Zatiaľ nič.</p>{/each}
      </div>
      <div>
        <b>Jazyk návštevníkov</b>
        <div class="flex gap-4 py-1">{#each Object.entries(st.lang) as [k, v]}<span>{k.toUpperCase()}: <b>{v}</b></span>{/each}</div>
      </div>
    </div>
    <form method="POST" action="?/resetStats" use:enhance onsubmit={(e) => { if (!confirm('Naozaj vynulovať štatistiky?')) e.preventDefault(); }}><button class="btn-plain">Vynulovať štatistiky</button></form>
  </div>

  <div class="card space-y-4">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Oznamy a aktuality</div>
    <p class="text-sm">Krátke správy pre zákazníkov (voľné termíny, dovolenka, limitovaná ponuka…). Na webe sa zobrazia ako nástenka nad galériou. Keď nie je žiadny zobrazený oznam, celá sekcia zmizne. Stačí slovenčina, ostatné jazyky sú voliteľné a inak sa použije slovenský text.</p>
    <form method="POST" action="?/addNews" enctype="multipart/form-data" use:enhance class="space-y-2 rounded-2xl bg-lemon/30 p-3">
      <div class="grid gap-2 sm:grid-cols-2">
        <label class="block text-sm font-semibold">Štítok
          <select name="preset" class="field mt-1">
            <option value="">Bez štítku</option>
            <option value="free">Voľné termíny</option>
            <option value="limited">Limitovaná ponuka</option>
            <option value="vacation">Dovolenka</option>
            <option value="new">Novinka</option>
            <option value="custom">Vlastný štítok…</option>
          </select>
        </label>
        <label class="block text-sm font-semibold">Fotka (nepovinné)<input class="field mt-1" type="file" name="photo" accept="image/*" /></label>
      </div>
      <details class="rounded-2xl border p-2 text-sm">
        <summary class="min-h-11 cursor-pointer py-2 font-semibold">Vlastný štítok (len ak vyššie vyberieš „Vlastný štítok“)</summary>
        <div class="grid gap-2 pb-2 sm:grid-cols-2">
          <input class="field" name="badge_sk" maxlength="30" placeholder="Štítok SK" />
          <select name="color" class="field" aria-label="Farba štítku"><option value="berry">Ružový</option><option value="pistachio">Zelený</option><option value="lemon">Žltý</option></select>
          <input class="field" name="badge_ru" maxlength="30" placeholder="RU (voliteľné)" />
          <input class="field" name="badge_en" maxlength="30" placeholder="EN (voliteľné)" />
        </div>
      </details>
      <input class="field" name="title_sk" maxlength="80" placeholder="Nadpis *" required />
      <textarea class="field" name="text_sk" rows="3" maxlength="600" placeholder="Krátky text"></textarea>
      <details class="rounded-2xl border p-2 text-sm">
        <summary class="min-h-11 cursor-pointer py-2 font-semibold">Preklady (nepovinné)</summary>
        <div class="grid gap-2 pb-2 sm:grid-cols-2">
          <input class="field" name="title_ru" maxlength="80" placeholder="Заголовок RU" />
          <input class="field" name="title_en" maxlength="80" placeholder="Title EN" />
          <textarea class="field" name="text_ru" rows="3" maxlength="600" placeholder="Текст RU"></textarea>
          <textarea class="field" name="text_en" rows="3" maxlength="600" placeholder="Text EN"></textarea>
        </div>
      </details>
      <button class="btn-berry">Zverejniť oznam</button>
    </form>
    {#each c.news as n (n.id)}
      <div class="flex flex-wrap items-center gap-3 rounded-2xl border p-2 {n.hidden ? 'opacity-50' : ''}">
        <div class="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-lemon/50">{#if n.photo}<img src={n.photo} alt="" class="h-full w-full object-cover" />{/if}</div>
        <div class="min-w-0 flex-1 basis-40 text-sm">
          <b>{n.title_sk}</b><br />{n.date}{n.badge_sk ? ' · ' + n.badge_sk : ''}{n.hidden ? ' · skrytý' : ' · zobrazený'}
        </div>
        <form method="POST" action="?/toggleNews" use:enhance><input type="hidden" name="id" value={n.id} /><button class="btn-plain !px-3 !py-1">{n.hidden ? 'Zobraziť' : 'Skryť'}</button></form>
        <form method="POST" action="?/removeNews" use:enhance onsubmit={(e) => { if (!confirm('Zmazať oznam natrvalo?')) e.preventDefault(); }}><input type="hidden" name="id" value={n.id} /><button class="btn-plain !px-3 !py-1">Zmazať</button></form>
      </div>
    {:else}<p class="text-sm">Zatiaľ žiadne oznamy.</p>{/each}
  </div>

  <div class="card space-y-4">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Kategórie galérie</div>
    <p class="text-sm">Vytvor si vlastné kategórie (napr. „Svadobné“, „Vianočné“). Stačí slovenský názov, ruský a anglický sú voliteľné. Ak ich nevyplníš, použije sa slovenský. Kategória sa na webe zobrazí, až keď v nej bude aspoň jedna viditeľná fotka.</p>
    {#each c.categories as k (k.id)}
      <div class="grid gap-2 rounded-2xl border p-3 sm:grid-cols-3">
        <form method="POST" action="?/saveCategory" use:enhance={keep} class="contents">
          <input type="hidden" name="id" value={k.id} />
          <input class="field" name="name_sk" value={k.name_sk} placeholder="Názov SK" aria-label="Názov SK" required />
          <input class="field" name="name_ru" value={k.name_ru} placeholder="Название RU" aria-label="Názov RU" />
          <input class="field" name="name_en" value={k.name_en} placeholder="Name EN" aria-label="Názov EN" />
          <div class="flex flex-wrap items-center gap-2 sm:col-span-3">
            <button class="btn-berry !px-4 !py-1.5">Uložiť</button>
            <span class="text-sm">{c.gallery.filter((g: any) => g.category === k.id).length} fotiek</span>
          </div>
        </form>
        <form method="POST" action="?/removeCategory" use:enhance onsubmit={(e) => { if (!confirm('Zmazať kategóriu? Fotky v nej zostanú, len bez kategórie.')) e.preventDefault(); }} class="sm:col-span-3">
          <input type="hidden" name="id" value={k.id} /><button class="btn-plain !px-4 !py-1.5">Zmazať kategóriu</button>
        </form>
      </div>
    {:else}<p class="text-sm">Zatiaľ žiadne kategórie.</p>{/each}
    <form method="POST" action="?/addCategory" use:enhance class="grid gap-2 rounded-2xl bg-lemon/30 p-3 sm:grid-cols-3">
      <input class="field" name="name_sk" placeholder="Nová kategória SK *" required />
      <input class="field" name="name_ru" placeholder="RU (voliteľné)" />
      <input class="field" name="name_en" placeholder="EN (voliteľné)" />
      <button class="btn-berry sm:col-span-3 sm:w-fit">Pridať kategóriu</button>
    </form>
  </div>

  <div class="grid gap-5 md:grid-cols-2">
    <form method="POST" action="?/upload" enctype="multipart/form-data" use:enhance class="card space-y-2">
      <div role="heading" aria-level="2" class="font-display text-xl font-bold">Nahrať fotku</div>
      <input class="field" type="file" name="photo" accept="image/*" multiple required />
      <p class="text-xs">Môžeš vybrať aj viac fotiek naraz (max. 20). Kategória a popisky sa použijú pri všetkých.</p>
      {@render meta()}
      <button class="btn-berry">Nahrať</button>
    </form>
    <form method="POST" action="?/addEmbed" use:enhance class="card space-y-2">
      <div role="heading" aria-level="2" class="font-display text-xl font-bold">Pridať príspevok z IG/FB</div>
      <input class="field" type="url" name="url" placeholder="https://www.instagram.com/p/..." required />
      {@render meta()}
      <button class="btn-berry">Pridať</button>
    </form>
  </div>

  <div class="card space-y-3">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Galéria</div>
    <form id="bulk" method="POST" use:enhance={bulk} class="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-line bg-cream p-2 text-sm">
      <label class="inline-flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" class="h-5 w-5" checked={allSelected} onchange={(e) => (selected = e.currentTarget.checked ? [...allIds] : [])} />
        Vybrať všetko
      </label>
      <span class="font-semibold">Vybrané: {selected.length}</span>
      <button class="btn-plain !px-3 !py-1" formaction="?/bulkShow" disabled={!selected.length}>Zobraziť</button>
      <button class="btn-plain !px-3 !py-1" formaction="?/bulkHide" disabled={!selected.length}>Skryť</button>
      <select name="category" class="field !w-auto !py-1.5 text-sm" aria-label="Kategória pre vybrané fotky">
        <option value="">Bez kategórie</option>
        {#each c.categories as k}<option value={k.id}>{k.name_sk}</option>{/each}
      </select>
      <button class="btn-plain !px-3 !py-1" formaction="?/bulkCategory" disabled={!selected.length}>Presunúť do kategórie</button>
      <button class="btn-berry !px-3 !py-1" formaction="?/bulkDelete" disabled={!selected.length} onclick={(e) => { if (!confirm(`Naozaj natrvalo zmazať vybrané fotky (${selected.length})?`)) e.preventDefault(); }}>Zmazať vybrané</button>
    </form>
    {#each c.gallery as g (g.id)}
      <div class="flex flex-wrap items-center gap-3 rounded-2xl border p-2 {selected.includes(g.id) ? 'border-berry bg-berry/10' : ''} {g.hidden ? 'opacity-60' : ''}">
        <label class="grid h-11 w-9 shrink-0 cursor-pointer place-items-center" aria-label="Vybrať fotku">
          <input type="checkbox" class="h-5 w-5" form="bulk" name="ids" value={g.id} bind:group={selected} />
        </label>
        <div class="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-lemon/50">{#if g.src}<img src={g.src} alt="" class="h-full w-full object-cover" />{/if}</div>
        <div class="min-w-0 flex-1 basis-40 text-sm"><b>{g.caption_sk || g.url}</b><br />{g.type === 'own' ? 'Vlastná fotka' : g.type.toUpperCase()}{g.hidden ? ' · skrytá' : ''}</div>
        <form method="POST" action="?/setCategory" use:enhance={keep}>
          <input type="hidden" name="id" value={g.id} />
          <select name="category" class="field !w-auto !py-1.5 text-sm" aria-label="Kategória" onchange={(e) => e.currentTarget.form?.requestSubmit()}>
            <option value="" selected={!g.category}>Bez kategórie</option>
            {#each c.categories as k}<option value={k.id} selected={g.category === k.id}>{k.name_sk}</option>{/each}
          </select>
        </form>
        {#each [['up', '↑'], ['down', '↓'], ['shuffle', 'Zamiešať']] as [d, label]}
          <form method="POST" action="?/move" use:enhance><input type="hidden" name="id" value={g.id} /><input type="hidden" name="dir" value={d} /><button class="btn-plain !px-3 !py-1">{label}</button></form>
        {/each}
        <form method="POST" action="?/toggle" use:enhance><input type="hidden" name="id" value={g.id} /><button class="btn-plain !px-3 !py-1">{g.hidden ? 'Zobraziť' : 'Skryť'}</button></form>
        <form method="POST" action="?/remove" use:enhance onsubmit={(e) => { if (!confirm('Zmazať natrvalo?')) e.preventDefault(); }}><input type="hidden" name="id" value={g.id} /><button class="btn-plain !px-3 !py-1">Zmazať</button></form>
      </div>
    {/each}
  </div>

  <div class="card space-y-3">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Fotka v sekcii „O mne“</div>
    <div class="flex flex-wrap items-center gap-4">
      <div class="aspect-[4/5] w-24 shrink-0 overflow-hidden border-2 border-line bg-berry/25" style="border-radius: 58% 42% 50% 50% / 42% 52% 48% 58%">
        {#if c.about.photo}<img src={c.about.photo} alt="" class="h-full w-full object-cover" />{/if}
      </div>
      <div class="min-w-0 flex-1 basis-60 space-y-2">
        <form method="POST" action="?/uploadAbout" enctype="multipart/form-data" use:enhance class="space-y-2">
          <input class="field" type="file" name="photo" accept="image/*" required />
          <button class="btn-berry">{c.about.photo ? 'Zmeniť fotku' : 'Nahrať fotku'}</button>
        </form>
        {#if c.about.photo}
          <form method="POST" action="?/removeAbout" use:enhance onsubmit={(e) => { if (!confirm('Odstrániť fotku?')) e.preventDefault(); }}><button class="btn-plain">Odstrániť fotku</button></form>
        {:else}<p class="text-sm">Kým fotku nenahráš, na webe sa zobrazí pekný náhradný rámček. Najlepšie vyzerá portrét na výšku.</p>{/if}
      </div>
    </div>
  </div>

  <form method="POST" action="?/saveTexts" use:enhance={keep} class="card space-y-4">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Texty a kontakty</div>
    <label class="block text-sm font-semibold">Názov cukrárne<input class="field mt-1" name="name" value={c.site.name} /></label>
    {#each ['sk', 'ru', 'en'] as l}
      <label class="block text-sm font-semibold">O mne ({l.toUpperCase()})<textarea class="field mt-1" rows="4" name="about_{l}">{c.i18n[l].about_text}</textarea></label>
    {/each}
    <div class="grid gap-3 sm:grid-cols-2">
      {#each [['instagram', 'Instagram odkaz'], ['telegram', 'Telegram odkaz'], ['whatsapp', 'WhatsApp odkaz (https://wa.me/421...)'], ['phone', 'Telefón']] as [k, label]}
        <label class="block text-sm font-semibold">{label}<input class="field mt-1" name={k} value={c.contacts[k]} /></label>
      {/each}
    </div>
    <button class="btn-berry">Uložiť texty</button>
  </form>

  <form method="POST" action="?/saveOffers" use:enhance={keep} class="card space-y-4">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">Ponuka (bez cien)</div>
    <div role="heading" aria-level="3" class="font-display text-xl font-bold">Čo pre vás viem pripraviť</div>
    <p class="text-sm">Aby položka zmizla, vymaž jej názov SK. Posledný prázdny riadok slúži na pridanie novej. RU a EN sa pri prázdnom poli doplnia zo slovenčiny.</p>
    {#each offers as o}
      <div class="grid gap-2 rounded-2xl border p-3 sm:grid-cols-3">
        <input class="field" name="title_sk" placeholder="Názov SK" value={o.title_sk} />
        <input class="field" name="title_ru" placeholder="Название RU" value={o.title_ru} />
        <input class="field" name="title_en" placeholder="Title EN" value={o.title_en} />
        <textarea class="field" rows="3" name="desc_sk" placeholder="Popis SK">{o.desc_sk}</textarea>
        <textarea class="field" rows="3" name="desc_ru" placeholder="Описание RU">{o.desc_ru}</textarea>
        <textarea class="field" rows="3" name="desc_en" placeholder="Description EN">{o.desc_en}</textarea>
      </div>
    {/each}
    <div role="heading" aria-level="3" class="font-display text-xl font-bold">Obľúbené kombinácie</div>
    {#each flavors as f}
      <div class="grid gap-2 rounded-2xl border p-3 sm:grid-cols-3">
        <input class="field" name="name_sk" placeholder="Názov SK" value={f.name_sk} />
        <input class="field" name="name_ru" placeholder="Название RU" value={f.name_ru} />
        <input class="field" name="name_en" placeholder="Name EN" value={f.name_en} />
        <input class="field" name="fdesc_sk" placeholder="Popis SK" value={f.desc_sk} />
        <input class="field" name="fdesc_ru" placeholder="Описание RU" value={f.desc_ru} />
        <input class="field" name="fdesc_en" placeholder="Description EN" value={f.desc_en} />
      </div>
    {/each}
    <button class="btn-berry">Uložiť ponuku</button>
  </form>

  <form method="POST" action="?/saveSeo" use:enhance={keep} class="card space-y-4">
    <div role="heading" aria-level="2" class="font-display text-2xl font-bold">SEO a časté otázky</div>
    <p class="text-sm">Titulok a popis, ktoré uvidí Google, sociálne siete a AI vyhľadávače. Otázky a odpovede sa zobrazujú aj na webe (dole) a idú do štruktúrovaných dát. Dávaj pozor, aby lehoty (napr. „7 dní vopred“) sedeli s textom pri formulári.</p>
    {#each ['sk', 'ru', 'en'] as l}
      <div class="space-y-2 rounded-2xl border p-3">
        <b>{l.toUpperCase()}</b>
        <input class="field" name="seo_title_{l}" value={c.i18n[l].seo_title} placeholder="Titulok (názov cukrárne sa pridá automaticky)" maxlength="90" />
        <textarea class="field" rows="3" name="seo_description_{l}" maxlength="220" placeholder="Popis do 160 znakov">{c.i18n[l].seo_description}</textarea>
      </div>
    {/each}
    <div role="heading" aria-level="3" class="font-display text-xl font-bold">Časté otázky</div>
    {#each faq as f}
      <div class="grid gap-2 rounded-2xl border p-3 sm:grid-cols-3">
        <input class="field" name="q_sk" placeholder="Otázka SK" value={f.q_sk} />
        <input class="field" name="q_ru" placeholder="Вопрос RU" value={f.q_ru} />
        <input class="field" name="q_en" placeholder="Question EN" value={f.q_en} />
        <textarea class="field" rows="4" name="a_sk" placeholder="Odpoveď SK">{f.a_sk}</textarea>
        <textarea class="field" rows="4" name="a_ru" placeholder="Ответ RU">{f.a_ru}</textarea>
        <textarea class="field" rows="4" name="a_en" placeholder="Answer EN">{f.a_en}</textarea>
      </div>
    {/each}
    <button class="btn-berry">Uložiť SEO a otázky</button>
  </form>
</main>
