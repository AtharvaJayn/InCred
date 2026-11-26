// Shared motion primitives (port of window.SiteMotion).
// `enabled` is true only when JS runs and reduced motion is off (html.motion, set by the head script in index.html).
// observeOnce: one-shot IntersectionObserver that adds .is-in (or calls fn) and unobserves.
// whileVisible: rAF-throttled scroll handler, attached only while the element is near the viewport.
// onLayout: run fn on resize (debounced, ignoring small height-only changes from mobile URL bars),
//           after document.fonts.ready, and after a view change.
// Every helper returns a cleanup function so React effects can tear it down.

const root = document.documentElement;
export const enabled = root.classList.contains('motion');

export function observeOnce(els, opts, fn) {
  els = Array.prototype.slice.call(els || []);
  if (!els.length) return () => {};
  const hit = fn || ((el) => el.classList.add('is-in'));
  if (!('IntersectionObserver' in window)) { els.forEach(hit); return () => {}; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { hit(e.target); io.unobserve(e.target); } });
  }, opts || { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

export function whileVisible(el, fn, margin) {
  let queued = false;
  const frame = () => { queued = false; fn(); };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  if (!('IntersectionObserver' in window)) {
    window.addEventListener('scroll', onScroll, { passive: true }); fn();
    return () => window.removeEventListener('scroll', onScroll);
  }
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { window.addEventListener('scroll', onScroll, { passive: true }); fn(); }
    else window.removeEventListener('scroll', onScroll);
  }, { rootMargin: (margin || 150) + 'px 0px' });
  io.observe(el);
  return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
}

const layoutFns = new Set();
let lastW = window.innerWidth, lastH = window.innerHeight, timer = 0;
function runLayout() { layoutFns.forEach((f) => f()); }
window.addEventListener('resize', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 120) return;
    lastW = w; lastH = h; runLayout();
  }, 120);
}, { passive: true });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(runLayout);
document.addEventListener('viewchange', () => requestAnimationFrame(runLayout));

export function onLayout(fn) {
  layoutFns.add(fn);
  return () => layoutFns.delete(fn);
}
