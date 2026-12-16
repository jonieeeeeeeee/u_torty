import { fail, redirect } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { readContent, writeContent, readStats, writeStats, today } from '$lib/server/store';
import { endSession } from '$lib/server/auth';

const L = ['sk', 'ru', 'en'];
const s = (v: FormDataEntryValue | null, max = 2000) => String(v ?? '').trim().slice(0, max);

const MAX_IN = 15_000_000; // vstup pred kompresiou (fotky z mobilu majú často 5–10 MB)
const DIR = join(process.cwd(), 'static/uploads');
const NOT_IMG = 'Nahraj obrázok (JPG, PNG, WebP, GIF) do 15 MB.';

/** Skontroluje, otočí podľa EXIF, zmenší a prevedie do WebP. Voliteľne vyrobí aj malý náhľad. */
async function saveImage(file: any, width = 1200, thumbWidth = 0): Promise<{ src: string; thumb: string } | null> {
  if (!file || typeof file.arrayBuffer !== 'function' || !file.size || file.size > MAX_IN) return null;
  const buf = Buffer.from(await file.arrayBuffer());
  try {
    const base = () => sharp(buf, { limitInputPixels: 100_000_000 }).rotate(); // rotate() = podľa EXIF, metadáta (aj GPS) sa vypustia
    const id = randomUUID();
    const out = { src: `/uploads/${id}.webp`, thumb: '' };
    await base().resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 4 }).toFile(join(DIR, `${id}.webp`));
    if (thumbWidth) {
      await base().resize({ width: thumbWidth, withoutEnlargement: true }).webp({ quality: 72, effort: 4 }).toFile(join(DIR, `${id}-s.webp`));
      out.thumb = `/uploads/${id}-s.webp`;
    }
    return out;
  } catch {
    return null; // nie je to platný obrázok
  }
}
function removeImage(src: string) {
  if (!/^\/uploads\/[\w-]+\.(jpg|png|webp|gif)$/.test(src ?? '')) return;
  try { unlinkSync(join(process.cwd(), 'static', src)); } catch {}
}
const meta = (f: FormData, c: any) => ({
  category: c.categories.some((x: any) => x.id === s(f.get('category'))) ? s(f.get('category')) : '',
  hidden: false,
  caption_sk: s(f.get('caption_sk'), 120), caption_ru: s(f.get('caption_ru'), 120), caption_en: s(f.get('caption_en'), 120)
});
/** Prečíta opakujúce sa riadky formulára (názvy polí = kľúče); ru/en sa pri prázdnote doplnia zo sk. */
function rows(f: FormData, keys: string[], max = 300, long: string[] = []) {
  const cols = keys.map((k) => f.getAll(k).map((v) => s(v, long.includes(k) ? 1500 : max)));
  return cols[0].map((_, i) => {
    const r: Record<string, string> = {};
    keys.forEach((k, j) => {
      const base = k.replace(/_(ru|en)$/, '_sk');
      r[k] = cols[j][i] || (/_(ru|en)$/.test(k) ? cols[keys.indexOf(base)]?.[i] ?? '' : '');
    });
    return r;
  });
}


// Hotové štítky s prekladmi (aby sa nemusela trápiť s prekladom pri rýchlom ozname)
const BADGES: Record<string, { sk: string; ru: string; en: string; color: string }> = {
  free: { sk: 'Voľné termíny', ru: 'Есть свободные даты', en: 'Dates available', color: 'pistachio' },
  limited: { sk: 'Limitovaná ponuka', ru: 'Ограниченное предложение', en: 'Limited offer', color: 'berry' },
  vacation: { sk: 'Dovolenka', ru: 'Отпуск', en: 'On holiday', color: 'lemon' },
  new: { sk: 'Novinka', ru: 'Новинка', en: 'New', color: 'berry' }
};
const COLORS = ['berry', 'pistachio', 'lemon'];

function bulkHidden(f: FormData, hidden: boolean) {
  const sel = new Set(f.getAll('ids').map((v) => s(v, 20)));
  const c = readContent();
  const hit = c.gallery.filter((g: any) => sel.has(g.id));
  if (!hit.length) return fail(400, { error: 'Najprv vyber aspoň jednu fotku.' });
  for (const g of hit) g.hidden = hidden;
  writeContent(c);
  return { ok: (hidden ? 'Skryté' : 'Zobrazené') + ` fotky: ${hit.length}.` };
}

export const load = () => {
  const c = readContent();
  const days = Object.entries(readStats().days as Record<string, any>)
    .filter(([d]) => Date.now() - Date.parse(d) < 30 * 864e5).map(([, v]) => v);
  const sum = (k: string) => days.reduce((n, d) => n + (d[k] ?? 0), 0);
  const top = c.gallery.map((g: any) => ({ id: g.id, caption: g.caption_sk || g.url, n: sum('photo_' + g.id) }))
    .filter((x: any) => x.n).sort((a: any, b: any) => b.n - a.n).slice(0, 5);
  return {
    content: c,
    stats: {
      visits: sum('visits'),
      src: { ig: sum('src_ig'), fb: sum('src_fb'), direct: sum('src_direct'), other: sum('src_other') },
      lang: { sk: sum('lang_sk'), ru: sum('lang_ru'), en: sum('lang_en') },
      clicks: { ig: sum('click_ig'), tg: sum('click_tg'), wa: sum('click_wa'), phone: sum('click_phone'), form: sum('click_form') },
      top
    }
  };
};

export const actions = {
  logout: ({ cookies }) => { endSession(cookies); throw redirect(303, '/admin/login'); },

  upload: async ({ request }) => {
    const f = await request.formData();
    const files = f.getAll('photo').filter((x: any) => x && x.size).slice(0, 20);
    if (!files.length) return fail(400, { error: NOT_IMG });
    const c = readContent();
    const m = meta(f, c);
    const made: any[] = [];
    let bad = 0;
    for (const file of files) { // po jednom, aby sa nezahltila pamäť
      const img = await saveImage(file, 1200, 640);
      if (!img) { bad++; continue; }
      made.push({ id: randomUUID().slice(0, 8), type: 'own', src: img.src, thumb: img.thumb, url: '', ...m });
    }
    if (!made.length) return fail(400, { error: NOT_IMG });
    c.gallery.unshift(...made);
    writeContent(c);
    const msg = made.length === 1 ? 'Fotka je nahratá.' : `Nahraných fotiek: ${made.length}.`;
    return { ok: bad ? `${msg} Preskočených (nie sú to obrázky): ${bad}.` : msg };
  },

  addEmbed: async ({ request }) => {
    const f = await request.formData();
    const url = s(f.get('url'), 500);
    const type = /^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[\w-]+/.test(url) ? 'ig'
      : /^https:\/\/(www\.|m\.)?(facebook\.com|fb\.watch)\//.test(url) ? 'fb' : '';
    if (!type) return fail(400, { error: 'Vlož odkaz na príspevok z Instagramu alebo Facebooku.' });
    const clean = type === 'ig' ? url.match(/^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[\w-]+/)![0] : url;
    const c = readContent();
    c.gallery.unshift({ id: randomUUID().slice(0, 8), type, src: '', thumb: '', url: clean, ...meta(f, c) });
    writeContent(c);
    return { ok: 'Príspevok je pridaný.' };
  },

  move: async ({ request }) => {
    const f = await request.formData();
    const c = readContent();
    const i = c.gallery.findIndex((g: any) => g.id === s(f.get('id')));
    if (i < 0) return fail(404);
    const dir = s(f.get('dir'));
    const j = dir === 'up' ? i - 1 : dir === 'down' ? i + 1 : Math.floor(Math.random() * c.gallery.length);
    if (j < 0 || j >= c.gallery.length) return;
    const [g] = c.gallery.splice(i, 1);
    c.gallery.splice(j, 0, g);
    writeContent(c);
  },

  toggle: async ({ request }) => {
    const id = s((await request.formData()).get('id'));
    const c = readContent();
    const g = c.gallery.find((x: any) => x.id === id);
    if (g) { g.hidden = !g.hidden; writeContent(c); }
  },

  setCategory: async ({ request }) => {
    const f = await request.formData();
    const c = readContent();
    const g = c.gallery.find((x: any) => x.id === s(f.get('id')));
    if (!g) return fail(404);
    g.category = c.categories.some((x: any) => x.id === s(f.get('category'))) ? s(f.get('category')) : '';
    writeContent(c);
  },

  remove: async ({ request }) => {
    const id = s((await request.formData()).get('id'));
    const c = readContent();
    const g = c.gallery.find((x: any) => x.id === id);
    if (!g) return;
    removeImage(g.src);
    removeImage(g.thumb);
    c.gallery = c.gallery.filter((x: any) => x.id !== id);
    writeContent(c);
  },



  // ----- hromadné akcie nad vybranými fotkami -----
  bulkDelete: async ({ request }) => {
    const sel = new Set((await request.formData()).getAll('ids').map((v) => s(v, 20)));
    const c = readContent();
    const gone = c.gallery.filter((g: any) => sel.has(g.id));
    if (!gone.length) return fail(400, { error: 'Najprv vyber aspoň jednu fotku.' });
    for (const g of gone) { removeImage(g.src); removeImage(g.thumb); }
    c.gallery = c.gallery.filter((g: any) => !sel.has(g.id));
    writeContent(c);
    return { ok: `Zmazané fotky: ${gone.length}.` };
  },

  bulkShow: async ({ request }) => bulkHidden(await request.formData(), false),
  bulkHide: async ({ request }) => bulkHidden(await request.formData(), true),

  bulkCategory: async ({ request }) => {
    const f = await request.formData();
    const sel = new Set(f.getAll('ids').map((v) => s(v, 20)));
    const c = readContent();
    const hit = c.gallery.filter((g: any) => sel.has(g.id));
    if (!hit.length) return fail(400, { error: 'Najprv vyber aspoň jednu fotku.' });
    const cat = c.categories.some((x: any) => x.id === s(f.get('category'))) ? s(f.get('category')) : '';
    for (const g of hit) g.category = cat;
    writeContent(c);
    return { ok: `Kategória zmenená pri fotkách: ${hit.length}.` };
  },

  // ----- oznamy / aktuality -----
  addNews: async ({ request }) => {
    const f = await request.formData();
    const title = s(f.get('title_sk'), 80);
    if (!title) return fail(400, { error: 'Oznam potrebuje aspoň slovenský nadpis.' });
    let img = null;
    const file = f.get('photo') as any;
    if (file && file.size) {
      img = await saveImage(file, 900);
      if (!img) return fail(400, { error: NOT_IMG });
    }
    const preset = s(f.get('preset'));
    let badge = { sk: '', ru: '', en: '', color: 'berry' };
    if (BADGES[preset]) badge = { ...BADGES[preset] };
    else if (preset === 'custom' && s(f.get('badge_sk'), 30)) {
      const sk = s(f.get('badge_sk'), 30);
      badge = { sk, ru: s(f.get('badge_ru'), 30) || sk, en: s(f.get('badge_en'), 30) || sk, color: COLORS.includes(s(f.get('color'))) ? s(f.get('color')) : 'berry' };
    }
    const c = readContent();
    c.news.unshift({
      id: randomUUID().slice(0, 8), date: today(), hidden: false,
      badge_sk: badge.sk, badge_ru: badge.ru, badge_en: badge.en, color: badge.color,
      title_sk: title, title_ru: s(f.get('title_ru'), 80) || title, title_en: s(f.get('title_en'), 80) || title,
      text_sk: s(f.get('text_sk'), 600), text_ru: s(f.get('text_ru'), 600) || s(f.get('text_sk'), 600), text_en: s(f.get('text_en'), 600) || s(f.get('text_sk'), 600),
      photo: img?.src ?? ''
    });
    writeContent(c);
    return { ok: 'Oznam je zverejnený.' };
  },

  toggleNews: async ({ request }) => {
    const id = s((await request.formData()).get('id'));
    const c = readContent();
    const n = c.news.find((x: any) => x.id === id);
    if (n) { n.hidden = !n.hidden; writeContent(c); }
  },

  removeNews: async ({ request }) => {
    const id = s((await request.formData()).get('id'));
    const c = readContent();
    const n = c.news.find((x: any) => x.id === id);
    if (!n) return;
    removeImage(n.photo);
    c.news = c.news.filter((x: any) => x.id !== id);
    writeContent(c);
  },

  // ----- kategórie -----
  addCategory: async ({ request }) => {
    const f = await request.formData();
    const sk = s(f.get('name_sk'), 40);
    if (!sk) return fail(400, { error: 'Zadaj aspoň slovenský názov kategórie.' });
    const c = readContent();
    if (c.categories.length >= 20) return fail(400, { error: 'Kategórií je už dosť (max. 20).' });
    c.categories.push({ id: 'c' + randomUUID().slice(0, 6), name_sk: sk, name_ru: s(f.get('name_ru'), 40), name_en: s(f.get('name_en'), 40) });
    writeContent(c);
    return { ok: 'Kategória je pridaná.' };
  },

  saveCategory: async ({ request }) => {
    const f = await request.formData();
    const sk = s(f.get('name_sk'), 40);
    if (!sk) return fail(400, { error: 'Slovenský názov kategórie nesmie byť prázdny.' });
    const c = readContent();
    const cat = c.categories.find((x: any) => x.id === s(f.get('id')));
    if (!cat) return fail(404);
    Object.assign(cat, { name_sk: sk, name_ru: s(f.get('name_ru'), 40), name_en: s(f.get('name_en'), 40) });
    writeContent(c);
    return { ok: 'Kategória je uložená.' };
  },

  removeCategory: async ({ request }) => {
    const id = s((await request.formData()).get('id'));
    const c = readContent();
    c.categories = c.categories.filter((x: any) => x.id !== id);
    for (const g of c.gallery) if (g.category === id) g.category = '';
    writeContent(c);
    return { ok: 'Kategória je zmazaná. Jej fotky zostali v galérii bez kategórie.' };
  },

  // ----- fotka v „O mne“ -----
  uploadAbout: async ({ request }) => {
    const img = await saveImage((await request.formData()).get('photo'), 900);
    if (!img) return fail(400, { error: NOT_IMG });
    const c = readContent();
    removeImage(c.about.photo);
    c.about.photo = img.src;
    writeContent(c);
    return { ok: 'Fotka v sekcii O mne je uložená.' };
  },

  removeAbout: async () => {
    const c = readContent();
    removeImage(c.about.photo);
    c.about.photo = '';
    writeContent(c);
    return { ok: 'Fotka je odstránená, zobrazí sa náhradný rámček.' };
  },

  // ----- texty, ponuka, SEO -----
  saveTexts: async ({ request }) => {
    const f = await request.formData();
    const c = readContent();
    c.site.name = s(f.get('name'), 60) || c.site.name;
    for (const l of L) c.i18n[l].about_text = s(f.get('about_' + l), 3000) || c.i18n[l].about_text;
    for (const k of ['instagram', 'telegram', 'whatsapp', 'phone']) c.contacts[k] = s(f.get(k), 200);
    writeContent(c);
    return { ok: 'Texty sú uložené.' };
  },

  saveOffers: async ({ request }) => {
    const f = await request.formData();
    const c = readContent();
    c.offers = rows(f, ['title_sk', 'title_ru', 'title_en', 'desc_sk', 'desc_ru', 'desc_en'], 300, ['desc_sk', 'desc_ru', 'desc_en']).filter((x) => x.title_sk);
    c.flavors = rows(f, ['name_sk', 'name_ru', 'name_en', 'fdesc_sk', 'fdesc_ru', 'fdesc_en']).filter((x) => x.name_sk)
      .map((x) => ({ name_sk: x.name_sk, name_ru: x.name_ru, name_en: x.name_en, desc_sk: x.fdesc_sk, desc_ru: x.fdesc_ru, desc_en: x.fdesc_en }));
    writeContent(c);
    return { ok: 'Ponuka je uložená.' };
  },

  saveSeo: async ({ request }) => {
    const f = await request.formData();
    const c = readContent();
    for (const l of L) {
      c.i18n[l].seo_title = s(f.get('seo_title_' + l), 90) || c.i18n[l].seo_title;
      c.i18n[l].seo_description = s(f.get('seo_description_' + l), 220) || c.i18n[l].seo_description;
    }
    c.faq = rows(f, ['q_sk', 'q_ru', 'q_en', 'a_sk', 'a_ru', 'a_en'], 300, ['a_sk', 'a_ru', 'a_en']).filter((x) => x.q_sk && x.a_sk);
    writeContent(c);
    return { ok: 'SEO texty a časté otázky sú uložené.' };
  },

  resetStats: () => { const st = readStats(); st.days = {}; writeStats(st); return { ok: 'Štatistiky sú vynulované.' }; }
};
