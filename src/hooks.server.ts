import { redirect, type Handle } from '@sveltejs/kit';
import { isAuthed } from '$lib/server/auth';
import { pickLang, pickTheme } from '$lib/server/lang';

export const handle: Handle = async ({ event, resolve }) => {
  const p = event.url.pathname;
  const admin = p.startsWith('/admin');
  if (admin && p !== '/admin/login' && !isAuthed(event.cookies)) {
    if (event.request.method === 'GET') throw redirect(303, '/admin/login');
    return new Response('Unauthorized', { status: 401 });
  }
  const lang = pickLang(event.url, event.cookies);
  const theme = pickTheme(event.cookies);
  const res = await resolve(event, {
    // <html lang> a data-theme sú hotové už v prvom HTML (bez prebliknutia, správne pre vyhľadávače)
    transformPageChunk: ({ html }) => html.replace('%lang%', lang).replace('%theme%', theme)
  });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (admin) {
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('X-Frame-Options', 'DENY');
  } else {
    res.headers.set('Vary', 'Cookie');
  }
  return res;
};
