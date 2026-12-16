import { error } from '@sveltejs/kit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const types: Record<string, string> = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

export const GET = ({ params }) => {
  const m = /^[\w-]+\.(jpg|png|webp|gif)$/.exec(params.file);
  if (!m) throw error(404);
  try {
    const body = readFileSync(join(process.cwd(), 'static/uploads', params.file));
    return new Response(body, { headers: { 'content-type': types[m[1]], 'cache-control': 'public, max-age=31536000, immutable' } });
  } catch { throw error(404); }
};
