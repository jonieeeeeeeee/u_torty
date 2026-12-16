import type { Cookies } from '@sveltejs/kit';

export const LANGS = ['sk', 'ru', 'en'];

/** Jazyk: ?lang=xx v odkaze (aby ho videli aj vyhľadávače) > cookie > slovenčina. */
export function pickLang(url: URL, cookies: Cookies): string {
  const q = url.searchParams.get('lang') ?? '';
  if (LANGS.includes(q)) return q;
  const c = cookies.get('lang') ?? '';
  return LANGS.includes(c) ? c : 'sk';
}

export const pickTheme = (cookies: Cookies): 'light' | 'dark' | '' => {
  const t = cookies.get('theme');
  return t === 'dark' || t === 'light' ? t : '';
};
