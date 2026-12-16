<script lang="ts">
  import { onMount } from 'svelte';
  import { replaceState } from '$app/navigation';
  import { fade, scale, slide } from 'svelte/transition';
  import CookieBanner from '$lib/CookieBanner.svelte';
  import CakeToggle from '$lib/CakeToggle.svelte';
  import OfferIcon from '$lib/OfferIcon.svelte';
  import { track, detectSource, setCookie } from '$lib/track';
  import { reveal } from '$lib/reveal';

  let { data } = $props();
  const parse = (c: string | null) => (c ? { a: /a1/.test(c), e: /e1/.test(c) } : null);

  let lang = $state(data.lang);
  let consent = $state(parse(data.consent));
  let cookieOpen = $state(false);
  let cat = $state('all');
  let lb = $state<number | null>(null);
  let closeBtn = $state<HTMLButtonElement>();
  let touchX = 0;
  let visited = false;
  let form = $state({ type: '', date: '', portions: '', note: '', contact: '' });
  let sent = $state(false);
  let menuOpen = $state(false);
  const minDate = new Date().toISOString().slice(0, 10);

  const t = $derived(data.i18n[lang]);
  const nav = $derived([['tvorba', t.nav_gallery], ['ponuka', t.nav_offer], ['o-mne', t.nav_about], ['objednavka', t.nav_order]]);
  const dots = ['bg-berry', 'bg-lemon', 'bg-pistachio', 'bg-berry'];
  const nm = (o: any) => o['name_' + lang] || o.name_sk;
  const usedCats = $derived(data.categories.filter((c: any) => data.gallery.some((g: any) => g.category === c.id)));
  const activeCat = $derived(cat === 'all' || usedCats.some((c: any) => c.id === cat) ? cat : 'all');
  const items = $derived(data.gallery.filter((g: any) => activeCat === 'all' || g.category === activeCat));
  const lbItems = $derived(items.filter((g: any) => g.type === 'own' && g.src));
  const cur = $derived(lb !== null ? lbItems[lb] : undefined);
  const curCat = $derived(cur ? data.categories.find((c: any) => c.id === cur.category) : undefined);
  function openLb(g: any) { const i = lbItems.findIndex((x: any) => x.id === g.id); if (i >= 0) lb = i; }
  function step(d: number) { if (lb !== null && lbItems.length) lb = (lb + d + lbItems.length) % lbItems.length; }
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' && menuOpen) menuOpen = false;
    if (lb === null) return;
    if (e.key === 'Escape') lb = null;
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  }
  $effect(() => {
    if (!cur) return;
    document.body.style.overflow = 'hidden'; // pod lightboxom sa stránka neposúva
    closeBtn?.focus();
    return () => { document.body.style.overflow = ''; };
  });
  const hero = $derived(data.gallery.find((g: any) => g.type === 'own' && g.src));
  const tint = ['#FF6B8B', '#88B04B', '#F4D35E'];
  const blobs = ['2rem 3rem 2rem 3rem', '3rem 2rem 3rem 2rem', '2.5rem', '1.5rem 3.5rem 1.5rem 3.5rem'];
  const loc = (o: any, k: string) => o[k + '_' + lang] || o[k + '_sk'];
  const fmtDate = (d: string) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
  const badgeBg: Record<string, string> = { berry: 'bg-berry', pistachio: 'bg-pistachio', lemon: 'bg-lemon' };

  function setLang(l: string) {
    lang = l;
    setCookie('lang', l, 180);
    try { replaceState(location.pathname + '?lang=' + l + location.hash, {}); } catch {}
  }
  function save(a: boolean, e: boolean) {
    consent = { a, e };
    setCookie('cookie_consent', `a${+a}e${+e}`, 180);
    visit();
  }
  function visit() {
    if (visited || !consent?.a) return;
    visited = true;
    track({ t: 'visit', src: detectSource() });
  }
  onMount(() => {
    if (new URLSearchParams(location.search).has('lang')) setCookie('lang', lang, 180);
    visit();
  });
  $effect(() => { document.documentElement.lang = lang; });

  const click = (key: string) => consent?.a && track({ t: 'click', key });
  const photo = (g: any) => consent?.a && track({ t: 'photo', id: g.id });

  function embed(g: any) {
    if (g.type === 'ig') return g.url.replace(/\/?$/, '/') + 'embed';
    return 'https://www.facebook.com/plugins/post.php?width=500&show_text=true&href=' + encodeURIComponent(g.url);
  }
  function send(ev: Event) {
    ev.preventDefault();
    click('form');
    let msg = `${t.f_type}: ${form.type}\n${t.f_date}: ${form.date}\n${t.f_portions}: ${form.portions}\n`;
    if (form.note.trim()) msg += `${t.f_note}: ${form.note}\n`;
    msg += `${t.f_contact}: ${form.contact}`;
    const wa = data.contacts.whatsapp;
    window.open(`${wa}${wa.includes('?') ? '&' : '?'}text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    sent = true;
  }

  // ---------- SEO / GEO ----------
  const pageUrl = $derived(lang === 'sk' ? data.origin + '/' : `${data.origin}/?lang=${lang}`);
  const seoTitle = $derived(`${data.site.name} – ${t.seo_title}`);
  const locale = { sk: 'sk_SK', ru: 'ru_RU', en: 'en_US' } as Record<string, string>;
  const ld = $derived({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': data.origin + '/#website', url: data.origin + '/', name: data.site.name,
        inLanguage: ['sk', 'ru', 'en']
      },
      {
        '@type': ['Bakery', 'LocalBusiness'], '@id': data.origin + '/#business',
        name: data.site.name, url: pageUrl, description: t.seo_description, slogan: t.hero_title,
        image: data.ogImage, telephone: data.contacts.phone,
        address: { '@type': 'PostalAddress', addressLocality: 'Bratislava', addressCountry: 'SK' },
        areaServed: { '@type': 'City', name: 'Bratislava' },
        knowsLanguage: ['sk', 'ru', 'en'],
        availableLanguage: ['Slovak', 'Russian', 'English'],
        sameAs: [data.contacts.instagram, data.contacts.telegram].filter(Boolean),
        potentialAction: { '@type': 'OrderAction', target: data.origin + '/#objednavka' },
        hasOfferCatalog: {
          '@type': 'OfferCatalog', name: t.offer_title,
          itemListElement: data.offers.map((o: any) => ({
            '@type': 'Offer', availability: 'https://schema.org/PreOrder',
            itemOffered: { '@type': 'Product', name: loc(o, 'title'), description: loc(o, 'desc') }
          }))
        }
      },
      {
        '@type': 'FAQPage', '@id': pageUrl + '#faq', inLanguage: lang,
        mainEntity: data.faq.map((f: any) => ({
          '@type': 'Question', name: loc(f, 'q'),
          acceptedAnswer: { '@type': 'Answer', text: loc(f, 'a') }
        }))
      }
    ]
  });
  const ldTag = $derived('<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</' + 'script>');
</script>

<svelte:head>
  <title>{seoTitle}</title>
  <meta name="description" content={t.seo_description} />
  <link rel="canonical" href={pageUrl} />
  <link rel="alternate" hreflang="sk" href={data.origin + '/'} />
  <link rel="alternate" hreflang="ru" href={data.origin + '/?lang=ru'} />
  <link rel="alternate" hreflang="en" href={data.origin + '/?lang=en'} />
  <link rel="alternate" hreflang="x-default" href={data.origin + '/'} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content={data.site.name} />
  <meta property="og:title" content={seoTitle} />
  <meta property="og:description" content={t.seo_description} />
  <meta property="og:url" content={pageUrl} />
  <meta property="og:image" content={data.ogImage} />
  <meta property="og:image:alt" content={t.hero_title} />
  <meta property="og:locale" content={locale[lang]} />
  {#each Object.keys(locale).filter((l) => l !== lang) as l}<meta property="og:locale:alternate" content={locale[l]} />{/each}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={seoTitle} />
  <meta name="twitter:description" content={t.seo_description} />
  <meta name="twitter:image" content={data.ogImage} />
  {@html ldTag}
</svelte:head>
<svelte:window onkeydown={onKey} />

<header class="relative mx-auto flex max-w-6xl items-center gap-x-3 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5 md:py-5">
  <div class="min-w-0 font-display text-xl font-black sm:text-2xl">{data.site.name}</div>
  <div class="ml-auto flex items-center gap-2 md:order-3 md:ml-0">
    <CakeToggle labelDark={t.theme_to_dark} labelLight={t.theme_to_light} initial={data.theme === 'dark' ? 'dark' : 'light'} />
    <div class="flex rounded-full border-2 border-line p-0.5" role="group" aria-label="Language">
      {#each ['sk', 'ru', 'en'] as l}
        <button class="h-10 min-w-10 rounded-full px-2.5 text-sm font-bold {lang === l ? 'bg-choc text-cream' : ''}" aria-pressed={lang === l} onclick={() => setLang(l)}>{l.toUpperCase()}</button>
      {/each}
    </div>
    <button type="button" class="burger relative z-40 grid h-11 w-11 place-items-center rounded-full border-2 border-line md:hidden {menuOpen ? 'bg-choc text-cream' : 'bg-card'}" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={t.nav_menu} onclick={() => (menuOpen = !menuOpen)}>
      <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
        <path class="b1" d="M5 7h14" /><path class="b2" d="M5 12h14" /><path class="b3" d="M5 17h14" />
      </svg>
    </button>
  </div>
  <nav class="hidden text-sm font-semibold md:order-2 md:ml-auto md:flex md:gap-x-3" aria-label="Menu">
    {#each nav as [id, label]}
      <a href="#{id}" class="inline-flex min-h-11 shrink-0 items-center px-3 hover:underline">{label}</a>
    {/each}
  </nav>

  {#if menuOpen}
    <button type="button" class="fixed inset-0 z-30 cursor-default bg-[#1C130E]/30 backdrop-blur-[2px] md:hidden" aria-label={t.close} tabindex="-1" transition:fade={{ duration: 180 }} onclick={() => (menuOpen = false)}></button>
    <nav id="mobile-menu" class="absolute inset-x-4 top-full z-40 md:hidden sm:inset-x-5" aria-label="Menu" transition:slide={{ duration: 260 }}>
      <div class="rounded-3xl border-2 border-line bg-card p-2 shadow-hard-lg">
        {#each nav as [id, label], i}
          <a href="#{id}" class="hero-in flex min-h-12 items-center gap-3 rounded-2xl px-4 text-base font-semibold hover:bg-lemon/40 active:bg-lemon/60" style="--d:{i * 60 + 80}ms" onclick={() => (menuOpen = false)}>
            <span class="h-3 w-3 shrink-0 rounded-full border-2 border-line {dots[i]}" aria-hidden="true"></span>
            {label}
          </a>
        {/each}
      </div>
    </nav>
  {/if}
</header>

<main>
  <div class="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-6 sm:px-5 md:grid-cols-[1.2fr_1fr] md:gap-10 md:pb-16 md:pt-8">
    <div>
      <div role="heading" aria-level="1" class="hero-in font-display text-[2.1rem] font-black leading-[1.1] sm:text-5xl md:text-6xl">{t.hero_title}</div>
      <svg viewBox="0 0 200 12" class="hero-line mt-3 h-3 w-40 text-berry sm:w-48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M2 6 Q 14 -2 26 6 T 50 6 T 74 6 T 98 6 T 122 6 T 146 6 T 170 6 T 198 6" /></svg>
      <p class="hero-in mt-5 max-w-lg text-base sm:text-lg" style="--d:150ms">{t.hero_text}</p>
      <a href="#objednavka" class="btn-berry cta-pulse hero-in mt-6 w-full sm:w-auto" style="--d:300ms">{t.hero_cta}</a>
      <div class="mt-7 flex flex-wrap gap-2 text-sm font-bold">
        <span class="hero-pop rounded-full bg-pistachio/40 px-4 py-1.5 sm:-rotate-2" style="--d:500ms">{t.badge_1}</span>
        <span class="hero-pop rounded-full bg-lemon px-4 py-1.5 text-onaccent sm:rotate-1" style="--d:620ms">{t.badge_2}</span>
        <span class="hero-pop rounded-full bg-berry/30 px-4 py-1.5 sm:-rotate-1" style="--d:740ms">{t.badge_3}</span>
      </div>
    </div>
    <div class="relative mx-auto w-full max-w-xs sm:max-w-sm">
      <div class="hero-photo aspect-square overflow-hidden border-2 border-line bg-lemon" style="border-radius: 42% 58% 55% 45% / 48% 45% 55% 52%">
        {#if hero}<img src={hero.src} alt={hero['caption_' + lang]} class="h-full w-full object-cover" fetchpriority="high" />
        {:else}<div class="grid h-full place-items-center font-display text-8xl" aria-hidden="true">🎂</div>{/if}
      </div>
      <div class="sticker absolute -bottom-3 -left-1 grid h-24 w-24 place-items-center rounded-full border-2 border-line bg-berry p-2 text-center text-xs font-extrabold leading-tight text-onaccent sm:-left-3">{t.badge_3}</div>
      <div class="sprinkle absolute -right-1 top-4 h-6 w-6 rounded-full border-2 border-line bg-pistachio sm:-right-4" style="--d:0ms" aria-hidden="true"></div>
      <div class="sprinkle absolute -left-2 top-1/4 h-4 w-4 rounded-full border-2 border-line bg-lemon" style="--d:1.8s" aria-hidden="true"></div>
      <div class="sprinkle absolute -right-2 bottom-8 h-5 w-5 rounded-full border-2 border-line bg-berry" style="--d:3.2s" aria-hidden="true"></div>
    </div>
  </div>

  {#if data.news.length}
    <div id="aktuality" class="mx-auto max-w-6xl scroll-mt-2 px-4 pb-4 pt-2 sm:px-5">
      <div role="heading" aria-level="2" class="font-display text-3xl font-black sm:text-4xl">{t.news_title}</div>
      <div class="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 pt-3 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
        {#each data.news as n, i (n.id)}
          <article use:reveal={i * 90} class="tilt relative w-[82%] shrink-0 snap-center rounded-2xl border-2 border-line bg-card p-5 pt-7 shadow-hard min-[480px]:w-[60%] md:w-auto md:shrink {i % 2 ? 'md:rotate-1' : 'md:-rotate-1'}">
            <span class="absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-line {badgeBg[n.color] ?? 'bg-berry'}" aria-hidden="true"></span>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              {#if loc(n, 'badge')}<span class="rounded-full border-2 border-line px-3 py-0.5 font-bold text-onaccent {badgeBg[n.color] ?? 'bg-berry'}">{loc(n, 'badge')}</span>{/if}
              <time datetime={n.date} class="font-semibold opacity-70">{fmtDate(n.date)}</time>
            </div>
            {#if n.photo}<img src={n.photo} alt={loc(n, 'title')} loading="lazy" decoding="async" class="mt-3 aspect-[4/3] w-full rounded-xl border-2 border-line object-cover" />{/if}
            <div role="heading" aria-level="3" class="mt-3 font-display text-xl font-bold leading-snug">{loc(n, 'title')}</div>
            {#if loc(n, 'text')}<p class="mt-1 text-sm leading-relaxed sm:text-base">{loc(n, 'text')}</p>{/if}
          </article>
        {/each}
      </div>
    </div>
  {/if}

  <div id="tvorba" class="mx-auto max-w-6xl scroll-mt-2 px-4 py-10 sm:px-5 md:py-14">
    <div use:reveal role="heading" aria-level="2" class="font-display text-3xl font-black sm:text-4xl">{t.gallery_title}</div>
    <p class="mt-2 max-w-xl">{t.gallery_hint}</p>
    {#if usedCats.length > 1}
      <div class="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {#each [{ id: 'all', name: t.cat_all }, ...usedCats.map((c: any) => ({ id: c.id, name: nm(c) }))] as c}
          <button class="min-h-11 shrink-0 rounded-full border-2 border-line px-4 font-semibold {activeCat === c.id ? 'bg-choc text-cream' : 'bg-cream'}" aria-pressed={activeCat === c.id} onclick={() => (cat = c.id)}>{c.name}</button>
        {/each}
      </div>
    {/if}
    <div class="mt-6 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 sm:gap-x-5 lg:grid-cols-3">
      {#each items as g, i (g.id)}
        <figure class="m-0" use:reveal={(i % 3) * 90}>
          {#if g.type === 'own'}
            <button class="zoom block aspect-[4/5] w-full overflow-hidden border-2 border-line bg-tint text-left" style="border-radius: {blobs[i % 4]}" aria-label={g['caption_' + lang]} onclick={() => { photo(g); openLb(g); }}>
              {#if g.src}<img src={g.src} srcset={g.thumb ? `${g.thumb} 640w, ${g.src} 1200w` : undefined} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={g['caption_' + lang]} loading="lazy" decoding="async" class="h-full w-full object-cover" />
              {:else}<div class="grid h-full place-items-center p-6 text-center font-display text-2xl font-bold" style="background: {tint[i % 3]}55">{g['caption_' + lang]}</div>{/if}
            </button>
          {:else if consent?.e}
            <div class="h-[540px] overflow-hidden border-2 border-line bg-card" style="border-radius: {blobs[i % 4]}">
              <iframe src={embed(g)} title={g['caption_' + lang]} class="h-full w-full border-0" loading="lazy"></iframe>
            </div>
          {:else}
            <div class="flex aspect-[4/5] flex-col justify-center border-2 border-line bg-card p-5" style="border-radius: {blobs[i % 4]}">
              <div class="font-display text-xl font-bold">{g['caption_' + lang]}</div>
              <p class="mt-2 text-sm">{t.ext_off}</p>
              <a href={g.url} target="_blank" rel="noopener" class="btn-plain mt-4 self-start" onclick={() => photo(g)}>{t.open_post}</a>
            </div>
          {/if}
          {#if g.src || g.type === 'own'}<figcaption class="px-2 pt-2 text-sm">{g['caption_' + lang]}</figcaption>{/if}
        </figure>
      {/each}
    </div>
  </div>

  <div id="ponuka" class="scroll-mt-2 bg-tint py-12 md:py-14">
    <div class="mx-auto max-w-6xl px-4 sm:px-5">
      <div use:reveal role="heading" aria-level="2" class="font-display text-3xl font-black sm:text-4xl">{t.offer_title}</div>
      <p class="mt-2 max-w-xl">{t.offer_hint}</p>
      <div class="mt-7 grid gap-4 md:grid-cols-3 md:gap-5">
        {#each data.offers as o, i}
          <div class="card offer-card" use:reveal={i * 110}>
            <OfferIcon kind={i} />
            <div role="heading" aria-level="3" class="mt-3 font-display text-2xl font-bold leading-tight">{loc(o, 'title')}</div>
            <p class="mt-2">{loc(o, 'desc')}</p>
          </div>
        {/each}
      </div>

      {#if data.flavors.length}
        <div role="heading" aria-level="3" class="mt-12 font-display text-2xl font-black sm:text-3xl">{t.combos_title}</div>
        <p class="mt-1 max-w-xl">{t.combos_hint}</p>
        <div class="mt-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {#each data.flavors as f, i}
            <div class="tilt rounded-2xl border-2 border-line bg-card p-4" use:reveal={(i % 4) * 80}>
              <div class="h-2.5 w-10 rounded-full" style="background: {tint[i % 3]}"></div>
              <div role="heading" aria-level="4" class="mt-2 font-display text-xl font-bold">{loc(f, 'name')}</div>
              <p class="mt-1 text-sm">{loc(f, 'desc')}</p>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  <div id="o-mne" class="mx-auto grid max-w-4xl scroll-mt-2 items-center gap-8 px-4 py-12 sm:px-5 md:grid-cols-[minmax(0,17rem)_1fr] md:gap-12 md:py-16">
    <div class="relative mx-auto w-full max-w-[16rem] md:max-w-none" use:reveal>
      <div class="aspect-[4/5] overflow-hidden border-2 border-line bg-berry/25" style="border-radius: 58% 42% 50% 50% / 42% 52% 48% 58%">
        {#if data.about.photo}
          <img src={data.about.photo} alt={t.about_photo_alt} class="h-full w-full object-cover" loading="lazy" decoding="async" />
        {:else}
          <div class="grid h-full place-items-center" aria-hidden="true">
            <svg viewBox="0 0 48 48" class="h-28 w-28 text-choc/70" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
              <circle cx="24" cy="17" r="7" /><path d="M10 42c1-9 6-13 14-13s13 4 14 13" /><path d="M17 13c1-4 4-6 7-6s6 2 7 6" />
            </svg>
          </div>
        {/if}
      </div>
      <div class="sprinkle absolute -bottom-2 -right-2 h-12 w-12 rounded-full border-2 border-line bg-lemon" style="--d:600ms" aria-hidden="true"></div>
      <div class="sprinkle absolute -left-2 top-6 h-7 w-7 rounded-full border-2 border-line bg-pistachio" aria-hidden="true"></div>
    </div>
    <div>
      <div use:reveal role="heading" aria-level="2" class="font-display text-3xl font-black sm:text-4xl">{t.about_title}</div>
      <p class="mt-4 text-base leading-relaxed sm:text-lg">{t.about_text}</p>
    </div>
  </div>

  <div id="objednavka" class="mx-auto max-w-6xl scroll-mt-2 px-4 pb-14 sm:px-5 md:pb-20">
    <div use:reveal role="heading" aria-level="2" class="font-display text-2xl font-black sm:text-3xl">{t.steps_title}</div>
    <ol class="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-5">
      {#each [1, 2, 3] as n}
        <li class="flex gap-3 rounded-2xl border-2 border-line bg-card p-4" use:reveal={n * 100}>
          <span style="--d:{n * 100 + 300}ms" class="step-num grid h-9 w-9 shrink-0 place-items-center rounded-full bg-berry font-display text-lg font-black text-onaccent">{n}</span>
          <div><div class="font-bold">{t['step' + n + '_t']}</div><p class="mt-1 text-sm">{t['step' + n + '_d']}</p></div>
        </li>
      {/each}
    </ol>

    <div use:reveal class="mt-8 grid gap-8 rounded-[2rem] border-2 border-line bg-pistachio/25 p-5 sm:p-8 md:grid-cols-2 md:p-10">
      <div>
        <div role="heading" aria-level="2" class="font-display text-3xl font-black sm:text-4xl">{t.order_title}</div>
        <p class="mt-3">{t.order_text}</p>
        <p class="mt-3 rounded-2xl bg-lemon/70 p-3 text-sm font-semibold text-onaccent">{t.order_note}</p>
        <div class="mt-5 flex flex-col items-stretch gap-3 sm:items-start">
          <a class="btn-plain" href={data.contacts.instagram} target="_blank" rel="noopener" onclick={() => click('ig')}>{t.dm_ig}</a>
          <a class="btn-plain" href={data.contacts.telegram} target="_blank" rel="noopener" onclick={() => click('tg')}>{t.dm_tg}</a>
          <a class="btn-plain" href={data.contacts.whatsapp} target="_blank" rel="noopener" onclick={() => click('wa')}>{t.dm_wa}</a>
          <a class="inline-flex min-h-11 items-center font-semibold underline" href="tel:{data.contacts.phone.replace(/\s/g, '')}" onclick={() => click('phone')}>{data.contacts.phone}</a>
        </div>
      </div>
      <form onsubmit={send} class="space-y-3">
        <label class="block text-sm font-semibold">{t.f_type}<input class="field mt-1" bind:value={form.type} placeholder={t.f_type_ph} required /></label>
        <div class="grid gap-3 min-[420px]:grid-cols-2">
          <label class="block min-w-0 text-sm font-semibold">{t.f_date}<input type="date" min={minDate} class="field mt-1" bind:value={form.date} required /></label>
          <label class="block min-w-0 text-sm font-semibold">{t.f_portions}<input type="number" inputmode="numeric" min="1" class="field mt-1" bind:value={form.portions} required /></label>
        </div>
        <label class="block text-sm font-semibold">{t.f_note}<textarea class="field mt-1" rows="3" bind:value={form.note}></textarea></label>
        <label class="block text-sm font-semibold">{t.f_contact}<input class="field mt-1" bind:value={form.contact} autocomplete="tel" required /></label>
        <button class="btn-berry w-full sm:w-auto" type="submit">
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.600 7.400L3 21l1.600-5.200A8.500 8.500 0 1 1 21 12z" /></svg>
          {t.f_send}
        </button>
        {#if sent}
          <div class="flex items-start gap-3 rounded-2xl border-2 border-line bg-lemon/70 p-3 text-sm font-semibold text-onaccent" role="status" in:scale={{ start: 0.92, duration: 260 }}>
            <svg viewBox="0 0 24 24" class="sent-check mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7" /></svg>
            <span>{t.f_sent}</span>
          </div>
        {:else}
          <p class="flex items-start gap-2 text-sm opacity-80">
            <svg viewBox="0 0 24 24" class="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
            <span>{t.f_hint}</span>
          </p>
        {/if}
      </form>
    </div>

    <div id="faq" use:reveal class="faq mt-8 grid scroll-mt-2 gap-6 rounded-[2rem] border-2 border-line bg-berry/10 p-5 sm:p-8 md:grid-cols-2 md:gap-8 md:p-10">
      <div>
        <div role="heading" aria-level="2" class="font-display text-3xl font-black sm:text-4xl">{t.faq_title}</div>
        <p class="mt-3">{t.faq_hint}</p>
      </div>
      <div class="space-y-2">
        {#each data.faq as f}
          <details class="group rounded-2xl border-2 border-line bg-card">
            <summary class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
              <span>{loc(f, 'q')}</span>
              <span class="text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p class="px-4 pb-4 text-sm leading-relaxed sm:text-base">{loc(f, 'a')}</p>
          </details>
        {/each}
      </div>
    </div>
  </div>
</main>

<footer class="border-t-2 border-line pb-[calc(2rem+env(safe-area-inset-bottom))] pt-8">
  <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm sm:px-5">
    <div>{data.site.name} · {t.footer_text}</div>
    <div class="flex flex-wrap gap-x-4 font-semibold">
      <a href={data.contacts.instagram} target="_blank" rel="noopener" class="inline-flex min-h-11 items-center">Instagram</a>
      <a href={data.contacts.telegram} target="_blank" rel="noopener" class="inline-flex min-h-11 items-center">Telegram</a>
      <a href={data.contacts.whatsapp} target="_blank" rel="noopener" class="inline-flex min-h-11 items-center">WhatsApp</a>
      <button class="min-h-11 underline" onclick={() => (cookieOpen = true)}>{t.footer_cookies}</button>
    </div>
  </div>
</footer>

{#if cur}
  <div class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={cur['caption_' + lang]} transition:fade={{ duration: 180 }}>
    <button class="absolute inset-0 cursor-zoom-out bg-[#1C130E]/85 backdrop-blur-md" aria-label={t.close} tabindex="-1" onclick={() => (lb = null)}></button>
    <div
      class="relative flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] border-2 border-line bg-card shadow-hard-lg"
      transition:scale={{ start: 0.94, duration: 220 }}
      ontouchstart={(e) => (touchX = e.changedTouches[0].clientX)}
      ontouchend={(e) => { const dx = e.changedTouches[0].clientX - touchX; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); }}
    >
      <div class="relative flex min-h-0 flex-1 items-center justify-center bg-tint p-3 sm:p-5">
        {#key cur.id}
          <img src={cur.src} alt={cur['caption_' + lang]} class="max-h-[68dvh] w-auto max-w-full rounded-2xl object-contain" in:fade={{ duration: 220 }} />
        {/key}
        <button bind:this={closeBtn} class="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full border-2 border-line bg-cream/90 backdrop-blur" aria-label={t.close} onclick={() => (lb = null)}>
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        {#if lbItems.length > 1}
          <button class="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-2 border-line bg-cream/90 backdrop-blur sm:left-4" aria-label={t.lb_prev} onclick={() => step(-1)}>
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button class="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border-2 border-line bg-cream/90 backdrop-blur sm:right-4" aria-label={t.lb_next} onclick={() => step(1)}>
            <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        {/if}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t-2 border-line px-5 py-3">
        <div class="min-w-0">
          <div class="font-display text-lg font-bold leading-snug">{cur['caption_' + lang] || cur.caption_sk}</div>
          {#if curCat}<span class="mt-1 inline-block rounded-full bg-berry/30 px-3 py-0.5 text-xs font-bold">{nm(curCat)}</span>{/if}
        </div>
        {#if lbItems.length > 1}<div class="text-sm font-semibold opacity-70" aria-live="polite">{(lb ?? 0) + 1} / {lbItems.length}</div>{/if}
      </div>
    </div>
  </div>
{/if}

<CookieBanner {t} {consent} bind:open={cookieOpen} onsave={save} />
