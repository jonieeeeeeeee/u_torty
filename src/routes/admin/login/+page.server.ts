import { fail, redirect } from '@sveltejs/kit';
import { isAuthed, verifyPassword, startSession, failed, succeeded, locked } from '$lib/server/auth';

export const load = ({ cookies }) => { if (isAuthed(cookies)) throw redirect(303, '/admin'); };

export const actions = {
  default: async ({ request, cookies, getClientAddress }) => {
    const ip = getClientAddress();
    if (locked(ip)) return fail(429, { error: 'Príliš veľa pokusov. Skús to o pár minút.' });
    const pw = String((await request.formData()).get('password') ?? '');
    if (!verifyPassword(pw)) { await failed(ip); return fail(401, { error: 'Nesprávne heslo.' }); }
    succeeded(ip);
    startSession(cookies);
    throw redirect(303, '/admin');
  }
};
