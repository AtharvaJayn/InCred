import { useEffect } from 'react';
import { enabled, observeOnce, whileVisible, onLayout } from '../lib/motion';

// Chapter: sticky aside + stacked deck + step sync.
// Attach the returned ref target to the `.chapter` element (the one with data-chapter).
export default function useChapter(ref) {
  useEffect(() => {
    const ch = ref.current;
    if (!ch) return undefined;
    const mq = window.matchMedia('(max-width: 900px)');
    const panels = Array.prototype.slice.call(ch.querySelectorAll('.panel'));
    const steps = Array.prototype.slice.call(ch.querySelectorAll('.chapter__step'));
    const deck = ch.querySelector('.chapter__panels--stack');
    const bar = ch.querySelector('.chapter__steps');
    if (!panels.length) return undefined;
    panels.forEach((p, i) => p.style.setProperty('--i', String(i)));

    const cleanups = [];
    if (enabled) cleanups.push(observeOnce(panels, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }));
    else panels.forEach((p) => p.classList.add('is-in'));

    function setStep(n) {
      steps.forEach((s, i) => {
        s.classList.toggle('is-active', i === n);
        s.classList.toggle('is-done', i < n);
        if (i === n) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
    }

    function sync() {
      if (!steps.length || !ch.offsetParent) return;
      // The active step belongs to the card painted at the centre of the viewport: the last (top-most painted)
      // card whose box spans the centre line, or, in a gap between cards, the last card above it.
      const mid = window.innerHeight / 2;
      let idx = 0;
      panels.forEach((p, i) => {
        const r = p.getBoundingClientRect();
        if (r.top <= mid) idx = i;
      });
      const s = panels[idx].getAttribute('data-step');
      setStep(s === null ? Math.min(idx, steps.length - 1) : parseInt(s, 10));
    }

    function layout() {
      if (!deck) return;
      ch.style.removeProperty('--head-h');
      deck.style.removeProperty('--deck-h');
      if (!enabled) { deck.classList.add('is-flowed'); return; }
      if (!ch.offsetParent) return; // inside a hidden view: measure on viewchange
      deck.classList.remove('is-flowed');
      // Phones (11 Nov 2026): the section number + heading (.chapter__intro) are pinned above the step bar,
      // so the cards have to stop below both. --intro-h is only set at phone width; desktop is untouched.
      ch.style.removeProperty('--intro-h');
      const intro = mq.matches ? ch.querySelector('.chapter__intro') : null;
      const introH = intro && getComputedStyle(intro).position === 'sticky' ? Math.round(intro.offsetHeight) : 0;
      if (introH) ch.style.setProperty('--intro-h', introH + 'px');
      if (mq.matches && bar) ch.style.setProperty('--head-h', Math.round(bar.offsetHeight) + introH + 'px');
      let tallest = 0, top = 0;
      panels.forEach((p) => {
        tallest = Math.max(tallest, p.offsetHeight);
        top = Math.max(top, parseFloat(getComputedStyle(p).top) || 0);
      });
      const fits = top + tallest + 32 <= window.innerHeight;
      deck.classList.toggle('is-flowed', !fits);
      if (fits) deck.style.setProperty('--deck-h', Math.ceil(tallest) + 'px');
      sync();
    }

    layout();
    cleanups.push(onLayout(layout));
    if (mq.addEventListener) { mq.addEventListener('change', layout); cleanups.push(() => mq.removeEventListener('change', layout)); }
    cleanups.push(whileVisible(ch, sync, 0));
    return () => cleanups.forEach((c) => c());
  }, [ref]);
}
