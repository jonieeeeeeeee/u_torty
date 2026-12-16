import { parse, stringify } from 'smol-toml';
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'src/lib/server/data');
// Dáta zabalené do buildu: na Verceli (aj inde) sa použijú, ak sa súbor na disku nedá prečítať.
const bundled = import.meta.glob('./data/*.toml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const read = (f: string) => {
  try { return parse(readFileSync(join(dir, f), 'utf8')) as any; }
  catch { return parse(bundled['./data/' + f] ?? '') as any; }
};
const write = (f: string, d: any) => {
  const tmp = join(dir, f + '.tmp');
  writeFileSync(tmp, stringify(d));
  renameSync(tmp, join(dir, f));
};

export const readContent = () => {
  const c = read('content.toml');
  // pre starší content.toml bez nových sekcií
  c.categories ??= [];
  c.offers ??= [];
  c.flavors ??= [];
  c.faq ??= [];
  c.news ??= [];
  c.gallery ??= [];
  c.about ??= {};
  c.about.photo ??= '';
  return c;
};
export const writeContent = (c: any) => write('content.toml', c);
export const readStats = () => { const s = read('analytics.toml'); s.days ??= {}; return s; };
export const writeStats = (s: any) => write('analytics.toml', s);
export const today = () => new Date().toISOString().slice(0, 10);
