export function track(body: Record<string, string>) {
  fetch('/api/event', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
}
export function detectSource(): string {
  const utm = new URLSearchParams(location.search).get('utm_source')?.toLowerCase() ?? '';
  const ref = document.referrer ? new URL(document.referrer).hostname : '';
  const s = utm || ref;
  if (/instagram/.test(s)) return 'ig';
  if (/facebook|fb\.com|fb\.me/.test(s)) return 'fb';
  if (!s || ref === location.hostname) return 'direct';
  return 'other';
}
export function setCookie(name: string, value: string, days: number) {
  document.cookie = `${name}=${value}; Max-Age=${days * 86400}; Path=/; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
}
