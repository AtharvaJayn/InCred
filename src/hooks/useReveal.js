import { useEffect } from 'react';
import { enabled, observeOnce } from '../lib/motion';

// [data-reveal]: one-shot reveal. Under reduced motion / no motion it is simply marked revealed.
// With no argument it covers the whole document once (App); views that mount later (the lazy About page) pass a
// ref to their own root so their reveals are picked up too.
export default function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef ? rootRef.current : document;
    if (!root) return undefined;
    const els = root.querySelectorAll('[data-reveal]');
    if (!enabled) { els.forEach((el) => el.classList.add('is-in')); return undefined; }
    return observeOnce(els, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  }, [rootRef]);
}
