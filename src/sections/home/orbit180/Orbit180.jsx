import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { enabled, whileVisible, onLayout } from '../../../lib/motion';
import { timeAt, stateAt, progressAtDay } from './timeline';
import { detectTier } from './device';
import { readSceneColors } from './colors';
// overlay-motion.js was overlay.js: Windows ignores case, so it collided with Overlay.jsx and broke the build.
import OrbitOverlay from './Overlay.jsx';
import { createOverlay } from './overlay-motion.js';
import useWordReveal, { RevealWords } from '../../../hooks/useWordReveal';

// ORBIT · 180 — the first 180 days as a star being born.
// The stage pins (CSS sticky) for about eight screens of scrolling. Scroll becomes (day, pull, finale) in
// timeline.js; the 3D scene (scene.js, loaded only when the section comes near) and the HTML overlay
// (overlay.js: profile card, glass notifications, phase panel, the two futures) both draw from that one value.
// Reduced motion, no WebGL or a screen too short to pin: no 3D is downloaded and the section is a plain page.
// The light/dark switch belongs to this section only; the rest of the site stays light.

// Screens big enough for the pinned scene. Phones in portrait qualify; phones in landscape get the plain page.
const LIVE = '(min-height: 560px) and (min-width: 700px), (min-height: 640px)';
const THEME_KEY = 'orbit-theme';

function loadTheme() {
  try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : 'dark'; } catch (e) { return 'dark'; }
}
function saveTheme(t) { try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked */ } }
const layoutFor = (w, h) => (w >= 900 && w > h ? 'wide' : 'tall');

function Orbit180({ id = 'first-180' }) {
  const ref = useRef(null);
  const [theme, setTheme] = useState(loadTheme);
  const [tier, setTier] = useState(detectTier);
  const live = useRef({ on: false, scene: null, ui: null, run: 0 });
  const headWrapRef = useRef(null), headRef = useRef(null);
  useWordReveal(headWrapRef, headRef);

  // ---------- scroll engine, overlay and scene ----------
  useEffect(() => {
    const sec = ref.current;
    if (!sec) return undefined;
    const st = live.current;
    const track = sec.querySelector('.orb-track'), pin = sec.querySelector('.orb-pin');
    const canvas = sec.querySelector('.orb-canvas');
    const mq = window.matchMedia(LIVE);
    const flags = { disposed: false, pinVisible: false };
    let loading = null, nearIO = null, pinIO = null, ro = null;

    const progress = () => {
      const tr = track.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const run = tr.height - pin.offsetHeight;
      return run > 0 ? Math.min(1, Math.max(0, (top - tr.top) / run)) : 0;
    };

    function update() {
      if (!st.on) return;
      const t = timeAt(progress());
      if (st.ui) st.ui.update(stateAt(t.day, t.finale, t.pull));
      if (st.scene) st.scene.update(t);
    }

    function size() {
      if (!st.scene) return;
      const w = pin.clientWidth, h = pin.clientHeight;
      if (w && h) st.scene.resize(w, h, layoutFor(w, h));
    }

    function activate() {
      if (st.scene) st.scene.setActive(st.on && flags.pinVisible && !document.hidden);
    }

    // The 3D code is a separate chunk, fetched only when the section is about a screen away.
    function loadScene() {
      if (loading || flags.disposed || sec.dataset.tier === 'static') return;
      loading = import('./scene.js').then((m) => {
        if (flags.disposed || !st.on) { loading = null; return; }
        const t = sec.dataset.tier === 'lite' ? 'lite' : 'full';
        st.scene = m.default(canvas, {
          tier: t,
          theme: sec.dataset.orbitTheme,
          colors: readSceneColors(sec),
          onSlow: () => { if (st.scene) st.scene.setTier('lite'); setTier('lite'); },
          onFirstFrame: () => sec.classList.add('has-scene'),   // fade the canvas in only once it has drawn
        });
        size();
        update();
        activate();
      }).catch(() => { loading = null; /* no scene: the overlay still tells the story over the plain background */ });
    }

    function setMode() {
      const next = enabled && mq.matches && sec.dataset.tier !== 'static';
      if (next !== st.on) {
        st.on = next;
        sec.classList.toggle('is-live', next);
        if (next) {
          st.ui = createOverlay(sec);
          // coming back on (e.g. after resizing past the breakpoint): re-observe so the watcher reports again
          // and the scene is loaded anew; it only fires on changes, and the section has not moved.
          if (nearIO) { nearIO.unobserve(sec); nearIO.observe(sec); }
        } else {
          if (st.ui) { st.ui.dispose(); st.ui = null; }
          if (st.scene) { st.scene.dispose(); st.scene = null; loading = null; }
          sec.classList.remove('has-scene');
        }
      }
      if (st.on && nearIO === null && 'IntersectionObserver' in window) {
        nearIO = new IntersectionObserver((e) => { if (e[0].isIntersecting) loadScene(); }, { rootMargin: '100% 0px' });
        nearIO.observe(sec);
      }
      size();
      update();
      activate();
    }

    if ('IntersectionObserver' in window) {
      pinIO = new IntersectionObserver((e) => { flags.pinVisible = e[0].isIntersecting; activate(); });
      pinIO.observe(pin);
    } else flags.pinVisible = true;
    if ('ResizeObserver' in window) { ro = new ResizeObserver(size); ro.observe(pin); }
    const onVis = () => activate();
    document.addEventListener('visibilitychange', onVis);

    const offScroll = whileVisible(sec, update, 200);
    const offLayout = onLayout(setMode);
    mq.addEventListener('change', setMode);
    setMode();

    return () => {
      flags.disposed = true;
      offScroll(); offLayout(); mq.removeEventListener('change', setMode);
      document.removeEventListener('visibilitychange', onVis);
      if (nearIO) nearIO.disconnect();
      if (pinIO) pinIO.disconnect();
      if (ro) ro.disconnect();
      if (st.ui) { st.ui.dispose(); st.ui = null; }
      if (st.scene) { st.scene.dispose(); st.scene = null; }
      st.on = false;
      sec.classList.remove('is-live', 'has-scene');
    };
  }, []);

  // ---------- theme and palette: recolour the scene in place ----------
  useLayoutEffect(() => {
    const sec = ref.current, st = live.current;
    if (st.scene && sec) st.scene.setTheme(theme, readSceneColors(sec));
  }, [theme]);

  useEffect(() => {
    // The site's palette switcher changes data-palette on <html>; follow it.
    const mo = new MutationObserver(() => {
      const sec = ref.current, st = live.current;
      if (st.scene && sec) st.scene.setTheme(sec.dataset.orbitTheme, readSceneColors(sec));
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
    return () => mo.disconnect();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((t) => { const next = t === 'dark' ? 'light' : 'dark'; saveTheme(next); return next; });
  }, []);

  // Month buttons: travel to that day in the scroll scene, or jump to the matching row on the plain page.
  const jump = useCallback((day) => {
    const sec = ref.current;
    if (!sec) return;
    if (sec.classList.contains('is-live')) {
      const track = sec.querySelector('.orb-track'), pin = sec.querySelector('.orb-pin');
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const y = track.getBoundingClientRect().top + window.scrollY - top + progressAtDay(day) * (track.offsetHeight - pin.offsetHeight);
      window.scrollTo({ top: Math.round(y) + 1 });
    } else {
      sec.querySelector('.orb-pin')?.scrollIntoView({ block: 'start' });
    }
  }, []);

  return (
    <section className="orb" id={id} aria-labelledby={id + '-h'} ref={ref} data-orbit-theme={theme} data-tier={tier}>
      <div className="wrap orb-head" ref={headWrapRef}>
        <p className="orb-kicker">The first 180 days</p>
        {/* REPLACED (7 Nov 2026) to match the home page's 180-days headline: the two-line headline and the lede.
        <h2 id={id + '-h'}>What your first six months look like.{' '}<em>From an empty profile to a voice in your field.</em></h2>
        <p className="orb-lede">
          Scroll through an example engagement: what you would see on your profile, and what we would be doing behind it.
          The profile and every number here are illustrative.
        </p> */}
        <h2 id={id + '-h'} className="orb-h" ref={headRef} aria-label="How would your profile transform in 180 days?">
          <RevealWords text="How would your profile transform in 180 days?" />
        </h2>
      </div>
      <div className="orb-track">
        <div className="orb-pin">
          <canvas className="orb-canvas" aria-hidden="true" />
          <OrbitOverlay theme={theme} onToggleTheme={toggleTheme} onJump={jump} />
        </div>
      </div>
    </section>
  );
}

export default memo(Orbit180);
