// Jemné odkrytie prvku pri scrolle. Bez JS alebo pri „znížený pohyb“ je všetko hneď viditeľné.
export function reveal(node: HTMLElement, delay = 0) {
  if (typeof matchMedia === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const r = node.getBoundingClientRect();
  if (r.top < innerHeight * 0.92 && r.bottom > 0) return; // už je na obrazovke, nehýbeme ním
  node.style.setProperty('--rv-delay', delay + 'ms');
  node.classList.add('rv');
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { node.classList.add('rv-in'); io.disconnect(); }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  io.observe(node);
  return { destroy: () => io.disconnect() };
}
