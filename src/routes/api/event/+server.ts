import { json } from '@sveltejs/kit';
import { readContent, readStats, writeStats, today } from '$lib/server/store';

const SRC = ['ig', 'fb', 'direct', 'other'];
const CLICK = ['ig', 'tg', 'wa', 'phone', 'form'];

export const POST = async ({ request, cookies }) => {
  if (!/a1/.test(cookies.get('cookie_consent') ?? '')) return new Response(null, { status: 204 });
  const b = await request.json().catch(() => null);
  if (!b) return new Response(null, { status: 400 });

  let key = '';
  if (b.t === 'visit' && SRC.includes(b.src)) {
    const l = cookies.get('lang');
    const lang = ['sk', 'ru', 'en'].includes(l ?? '') ? l : 'sk';
    const s = readStats(); const d = (s.days[today()] ??= {});
    d.visits = (d.visits ?? 0) + 1;
    d['src_' + b.src] = (d['src_' + b.src] ?? 0) + 1;
    d['lang_' + lang] = (d['lang_' + lang] ?? 0) + 1;
    writeStats(s);
    return json({ ok: true });
  }
  if (b.t === 'click' && CLICK.includes(b.key)) key = 'click_' + b.key;
  else if (b.t === 'photo' && readContent().gallery.some((g: any) => g.id === b.id)) key = 'photo_' + b.id;
  else return new Response(null, { status: 400 });

  const s = readStats(); const d = (s.days[today()] ??= {});
  d[key] = (d[key] ?? 0) + 1;
  writeStats(s);
  return json({ ok: true });
};
