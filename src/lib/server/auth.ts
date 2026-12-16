import { env } from '$env/dynamic/private';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { dev } from '$app/environment';
import type { Cookies } from '@sveltejs/kit';

const NAME = 'admin_session';
const TTL = 8 * 3600;
const mac = (v: string) => createHmac('sha256', env.SESSION_SECRET ?? '').update(v).digest('hex');

export function verifyPassword(pw: string): boolean {
  const [salt, hash] = (env.ADMIN_PASSWORD_HASH ?? '').split(':');
  if (!salt || !hash || !env.SESSION_SECRET) return false;
  const a = scryptSync(pw, salt, 64);
  const b = Buffer.from(hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function startSession(cookies: Cookies) {
  const exp = String(Math.floor(Date.now() / 1000) + TTL);
  cookies.set(NAME, `${exp}.${mac(exp)}`, { path: '/', httpOnly: true, secure: !dev, sameSite: 'strict', maxAge: TTL });
}
export const endSession = (cookies: Cookies) => cookies.delete(NAME, { path: '/' });

export function isAuthed(cookies: Cookies): boolean {
  const [exp, sig] = (cookies.get(NAME) ?? '').split('.');
  if (!exp || !sig || !env.SESSION_SECRET) return false;
  const good = Buffer.from(mac(exp));
  const got = Buffer.from(sig);
  return good.length === got.length && timingSafeEqual(good, got) && Number(exp) > Date.now() / 1000;
}

const tries = new Map<string, { n: number; until: number }>();
export const locked = (ip: string) => (tries.get(ip)?.until ?? 0) > Date.now();
export async function failed(ip: string) {
  const t = tries.get(ip) ?? { n: 0, until: 0 };
  t.n++;
  if (t.n >= 5) { t.until = Date.now() + 5 * 60_000; t.n = 0; }
  tries.set(ip, t);
  await new Promise((r) => setTimeout(r, 1000 + t.n * 500));
}
export const succeeded = (ip: string) => tries.delete(ip);
