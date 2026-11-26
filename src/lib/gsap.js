// GSAP + ScrollTrigger, loaded once, lazily (code-split), shared by every scroll scene
// (the First 180 Days pin on the home page, the hands scene on the about page).
let promise = null;

export function loadGsap() {
  if (!promise) {
    promise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => {
      const gsap = g.gsap || g.default;
      const ScrollTrigger = st.ScrollTrigger || st.default;
      gsap.registerPlugin(ScrollTrigger);
      return { gsap, ScrollTrigger };
    });
    promise.catch(() => { /* failed to load: callers keep their static fallback */ });
  }
  return promise;
}

// The site uses `scroll-behavior: smooth`. ScrollTrigger measures by jumping the page and back; smooth scrolling
// turns that jump into an animation and a pin lands in the wrong place. Measure with instant scrolling, then
// restore the site's setting, so anchor links elsewhere keep scrolling smoothly.
const root = typeof document !== 'undefined' ? document.documentElement : null;
let saved = null;
export function instantScroll() { if (root && saved === null) { saved = root.style.scrollBehavior; root.style.scrollBehavior = 'auto'; } }
export function restoreScroll() { if (root && saved !== null) { root.style.scrollBehavior = saved; saved = null; } }
