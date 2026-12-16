import { env } from '$env/dynamic/private';
import { readContent } from '$lib/server/store';
import { pickLang, pickTheme } from '$lib/server/lang';

export const load = ({ cookies, url }) => {
  const c = readContent();
  const origin = (env.SITE_URL || url.origin).replace(/\/+$/, '');
  const gallery = c.gallery.filter((g: any) => !g.hidden);
  const firstPhoto = gallery.find((g: any) => g.type === 'own' && g.src);
  return {
    lang: pickLang(url, cookies),
    theme: pickTheme(cookies),
    consent: cookies.get('cookie_consent') ?? null,
    origin,
    ogImage: origin + (firstPhoto ? firstPhoto.src : '/og-default.png'),
    site: c.site, contacts: c.contacts, i18n: c.i18n,
    categories: c.categories, offers: c.offers, flavors: c.flavors, faq: c.faq,
    about: c.about,
    news: c.news.filter((n: any) => !n.hidden).sort((a: any, b: any) => b.date.localeCompare(a.date)).slice(0, 6),
    gallery
  };
};
