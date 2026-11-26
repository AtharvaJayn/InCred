import { useEffect } from 'react';
import { enabled, onLayout } from '../lib/motion';
import { loadGsap, instantScroll, restoreScroll } from '../lib/gsap';

// The about page's hands scene: pin the stage and scrub one timeline with scroll.
// Order follows the storyboard: empty wall -> hands slide in -> fingertips near -> contact spark ->
// light expands into a ring -> "The birth of Authority". Timings are scroll, not seconds.
//
// States: .is-pending (motion on, GSAP loading: the empty wall, so nothing jumps), .is-live (timeline in charge),
// .is-done (end of the scrub: the glow keeps breathing). No class: the static final composition (reduced motion,
// or GSAP failed to load).
const SCROLL_VH = 3.2; // viewport heights of scroll for the whole scene

export default function useAuthorityScene(ref) {
  useEffect(() => {
    const sec = ref.current;
    if (!sec || !enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let disposed = false, mm = null, ST = null;
    // Local wrappers: removing these on unmount must not remove the First 180's own listeners.
    const onRefreshInit = () => instantScroll(), onRefreshDone = () => restoreScroll();
    sec.classList.add('is-pending');

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (disposed) return;
      ST = ScrollTrigger;
      ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
      ScrollTrigger.addEventListener('refresh', onRefreshDone);
      mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const q = gsap.utils.selector(sec);
        const stage = q('.ab-stage')[0];
        const at = '846 481'; // the meeting point, in the SVG's own coordinates
        sec.classList.add('is-live');

        const tl = gsap.timeline({ defaults: { ease: 'none' } });
        tl.fromTo(q('.ab-hint'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.05 }, 0)
          // 1. the hands slide in from opposite sides, then the last stretch slowly
          .fromTo(q('.ab-arm--l'), { xPercent: -58 }, { xPercent: -8, duration: 0.36, ease: 'power2.out' }, 0.06)
          .fromTo(q('.ab-arm--r'), { xPercent: 58 }, { xPercent: 8, duration: 0.36, ease: 'power2.out' }, 0.06)
          .to(q('.ab-arm--l'), { xPercent: 0, duration: 0.16, ease: 'sine.inOut' }, 0.42)
          .to(q('.ab-arm--r'), { xPercent: 0, duration: 0.16, ease: 'sine.inOut' }, 0.42)
          // the two halves are named as each hand settles
          .fromTo(q('.ab-label--l'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power1.out' }, 0.2)
          .fromTo(q('.ab-label--l .ab-label__h'), { letterSpacing: '.48em' }, { letterSpacing: '.2em', duration: 0.16, ease: 'power2.out' }, 0.2)
          .fromTo(q('.ab-label--r'), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power1.out' }, 0.27)
          .fromTo(q('.ab-label--r .ab-label__h'), { letterSpacing: '.48em' }, { letterSpacing: '.2em', duration: 0.16, ease: 'power2.out' }, 0.27)
          // 2. fingertips nearly meet: a glow builds between them
          .fromTo(q('.ab-glow'), { opacity: 0, scale: 0.3, svgOrigin: at }, { opacity: 0.5, scale: 0.75, duration: 0.13 }, 0.45)
          // 3. contact: spark, flash, rays
          .fromTo(q('.ab-spark'), { opacity: 0, scale: 0, svgOrigin: at }, { opacity: 1, scale: 1.3, duration: 0.05, ease: 'back.out(3)' }, 0.58)
          .to(q('.ab-spark'), { scale: 1, duration: 0.06, ease: 'sine.out' }, 0.63)
          .to(q('.ab-glow'), { opacity: 1, scale: 1.45, duration: 0.07, ease: 'expo.out' }, 0.58)
          .fromTo(q('.ab-flash'), { opacity: 0 }, { opacity: 0.5, duration: 0.025, ease: 'power2.in' }, 0.58)
          .to(q('.ab-flash'), { opacity: 0, duration: 0.07, ease: 'power2.out' }, 0.605)
          .fromTo(q('.ab-rays'), { opacity: 0, scale: 0.2, svgOrigin: at }, { opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out' }, 0.6)
          // 4. the light expands into a radiant circle and warms both hands
          .fromTo(q('.ab-warm'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.6)
          .fromTo(q('.ab-ring:not(.ab-ring--outer)'), { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 0.8, duration: 0.16, ease: 'power1.inOut' }, 0.64)
          .fromTo(q('.ab-ring--outer'), { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 0.45, duration: 0.18, ease: 'power1.inOut' }, 0.68)
          // 5. the birth of authority
          .fromTo(q('.ab-title__pre'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power1.out' }, 0.8)
          .fromTo(q('.ab-title__main'), { autoAlpha: 0, letterSpacing: '.42em', filter: 'blur(8px)' },
            { autoAlpha: 1, letterSpacing: '.06em', filter: 'blur(0px)', duration: 0.12, ease: 'power2.out' }, 0.84)
          .fromTo(q('.ab-tag'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.06, ease: 'power1.out' }, 0.94)
          .to({}, { duration: 0.12 }); // hold the final frame for a moment before the page moves on

        const y0 = window.scrollY;
        instantScroll();
        ScrollTrigger.create({
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * SCROLL_VH),
          scrub: 0.6,
          animation: tl,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => sec.classList.toggle('is-done', self.progress > 0.985),
        });
        sec.classList.remove('is-pending');
        ScrollTrigger.refresh();
        if (window.scrollY !== y0) window.scrollTo(0, y0);
        restoreScroll();
        return () => sec.classList.remove('is-live', 'is-done');
      });
    }, () => { if (!disposed) sec.classList.remove('is-pending'); }); // no GSAP: the static composition

    const offLayout = onLayout(() => { if (ST && mm) ST.refresh(); });

    return () => {
      disposed = true;
      offLayout();
      if (mm) mm.revert();
      if (ST) {
        ST.removeEventListener('refreshInit', onRefreshInit);
        ST.removeEventListener('refresh', onRefreshDone);
      }
      sec.classList.remove('is-pending', 'is-live', 'is-done');
    };
  }, [ref]);
}
