import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export default function useLenis() {
  const lenisRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return undefined;

    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 0.95,
      smoothWheel: true,
      syncTouch: false,
      prevent: (node) => Boolean(node.closest?.('[data-lenis-prevent], .pw-viewer')),
    });

    lenisRef.current = lenis;

    // Expose globally so any inner view (e.g., lazy #180-days or modals) can call resize() if needed
    window.__lenis = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Pause Lenis automatically whenever a modal/viewer locks <html> scroll (e.g., ProofWall Viewer)
    const html = document.documentElement;
    const syncLock = () => {
      if (html.style.overflow === 'hidden' || html.style.overflowY === 'hidden') {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const mo = new MutationObserver(syncLock);
    mo.observe(html, { attributes: true, attributeFilter: ['style', 'class'] });

    // Recompute scrollable bounds when lazy sections, accordions, or views resize
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => lenis.resize())
        : null;
    if (ro) ro.observe(document.body);

    // Disable cleanly if the user toggles Reduced Motion live
    const onMotionChange = (e) => {
      if (e.matches) {
        lenis.stop();
      } else {
        syncLock();
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onMotionChange);
    else mq.addListener(onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      mo.disconnect();
      if (ro) ro.disconnect();
      if (mq.removeEventListener) mq.removeEventListener('change', onMotionChange);
      else mq.removeListener(onMotionChange);
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  return lenisRef;
}