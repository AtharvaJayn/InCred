import { useEffect } from 'react';
import F from '../lib/first180Data';
import { enabled, whileVisible, onLayout } from '../lib/motion';
import { loadGsap, instantScroll, restoreScroll } from '../lib/gsap';

// The First 180 Days. Every frame renders from F.stateAt(day). On every screen size the stage pins and scrolling
// scrubs through the 180 days (GSAP + ScrollTrigger, loaded lazily when the section is within a viewport of the
// screen). Phones get a compact layout of the same pinned stage (see site.css). Under reduced motion nothing here
// runs and the section stays the static list.
//
// Rendering here is deliberately imperative (refs + classList/textContent): it runs on every scroll frame, and
// pushing it through React state would re-render the whole card ~60 times a second.
export default function useFirst180(sectionRef) {
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || !enabled) return undefined;

    const SCROLL_PER_WEIGHT = 0.62; // viewport heights of scroll per unit of phase weight
    const cleanups = [];
    let disposed = false;

    const $ = (s) => sec.querySelector(s);
    const stage = $('.f180-stage'), card = $('.f180-card'), announcer = $('#f180-announce');
    const phases = [].slice.call(sec.querySelectorAll('.f180-phase'));
    const marks = [].slice.call(sec.querySelectorAll('.f180-rail__mark'));
    const acts = [].slice.call(sec.querySelectorAll('.f180-act'));
    const feats = {};
    [].slice.call(sec.querySelectorAll('.f180-feat')).forEach((li) => { feats[li.getAttribute('data-id')] = li; });
    // Two odometers (the small one in the top bar, the big one above the panel): [hundreds, tens, ones] columns each.
    const odoSets = [].slice.call(sec.querySelectorAll('.f180-odo__digits'))
      .map((d) => [].slice.call(d.querySelectorAll('.f180-odo__col')));
    const railFill = $('.f180-rail__fill'), topN = $('.f180-top__n'), topTitle = $('.f180-top__title');
    const outFollowers = $('[data-out="followers"]'), outImpr = $('[data-out="impressions"]');
    const outHeadline = $('[data-out="headline"]'), outAbout = $('[data-out="about"]');
    const sparkLine = $('.f180-spark__line'), plot = $('.f180-spark__plot'), dot = $('.f180-spark__dot');
    const SVG_W = 300, SVG_H = 64, SPARK_PAD = 4;

    let mode = null; // 'pinned' (by ScrollTrigger) | 'pending' (CSS sticky until GSAP is in) | null (static)
    let prev = {};
    const plotSize = { w: 0, h: 0 };
    let announceTimer = 0;

    function changed(key, val) { if (prev[key] === val) return false; prev[key] = val; return true; }
    function resetRender() { prev = {}; }

    // ---------- one render, driven by stateAt ----------
    function render(day) {
      const s = F.stateAt(day);
      sec.style.setProperty('--f180-t', s.atmosphere.toFixed(4));
      odometer(s.day);
      if (railFill) railFill.style.setProperty('--p', s.progress.toFixed(4));

      if (changed('phase', s.phaseIndex)) {
        phases.forEach((li, i) => li.classList.toggle('is-on', i === s.phaseIndex));
        marks.forEach((m, i) => m.classList.toggle('is-past', i <= s.phaseIndex));
        topN.textContent = F.fill(F.COPY.phaseOf, { n: s.phaseIndex + 1, total: F.PHASES.length });
        topTitle.textContent = s.phaseTitle;
        if (prev.announced !== undefined) announce(F.fill(F.COPY.announce, { from: s.phaseFrom, to: s.phaseTo, title: s.phaseTitle }));
        prev.announced = s.phaseIndex;
      }
      if (changed('rebuilt', s.rebuilt)) {
        card.classList.toggle('is-rebuilt', s.rebuilt);
        outHeadline.textContent = s.headline;
        outAbout.textContent = s.about;
        if (prev.swapReady) { card.classList.remove('is-swap'); void card.offsetWidth; card.classList.add('is-swap'); }
        prev.swapReady = true;
      }
      if (changed('followers', s.followersLabel)) outFollowers.textContent = s.followersLabel;
      if (changed('impressions', s.impressionsLabel)) outImpr.textContent = s.impressionsLabel;
      if (changed('dip', s.dip)) card.classList.toggle('is-dip', s.dip);

      // sparkline: the line drawn so far (axes grow with time), dot on today's reach
      const pts = s.spark, last = pts[pts.length - 1];
      if (changed('spark', s.day.toFixed(3))) {
        sparkLine.setAttribute('d', pts.map((p, i) =>
          (i ? 'L' : 'M') + (p[0] * SVG_W).toFixed(1) + ' ' + (SVG_H - SPARK_PAD - p[1] * (SVG_H - SPARK_PAD * 2)).toFixed(1)
        ).join(' '));
        if (!plotSize.w) measurePlot();
        const pad = SPARK_PAD * plotSize.h / SVG_H;
        dot.style.setProperty('--dx', (last[0] * plotSize.w).toFixed(1) + 'px');
        dot.style.setProperty('--dy', (plotSize.h - pad - last[1] * (plotSize.h - pad * 2)).toFixed(1) + 'px');
      }

      const actKey = s.activity.join('|');
      if (changed('activity', actKey)) {
        acts.forEach((li, i) => {
          const rank = s.activity.indexOf(F.ACTIVITY[i].text);
          li.classList.toggle('is-on', rank !== -1);
          if (rank !== -1) li.setAttribute('data-rank', String(rank)); else li.removeAttribute('data-rank');
        });
        card.classList.toggle('is-empty', s.activity.length === 0);
      }

      const featKey = s.features.map((f) => f.id + ':' + f.title + ':' + (f.sub || '') + ':' + (f.chip || '')).join('|');
      if (changed('features', featKey)) {
        const on = {};
        s.features.forEach((f, rank) => {
          const li = feats[f.id]; if (!li) return;
          on[f.id] = true;
          li.querySelector('.f180-feat__title').textContent = f.title;
          li.querySelector('.f180-feat__sub').textContent = f.sub || '';
          li.querySelector('.f180-chip').textContent = f.chip || '';
          li.classList.toggle('is-top', rank === 0);
        });
        Object.keys(feats).forEach((id) => feats[id].classList.toggle('is-on', !!on[id]));
      }
    }

    // Odometer: each column rolls continuously; a column only turns while the one to its right goes 9 -> 0.
    function odometer(day) {
      const ones = day % 10;
      const tens = Math.floor(day / 10) % 10 + Math.max(0, ones - 9);
      const hundreds = Math.floor(day / 100) + Math.max(0, (day % 100) - 99);
      const v = [hundreds, tens, ones];
      for (let i = 0; i < 3; i++) {
        const val = v[i].toFixed(3);
        if (changed('odo' + i, val)) odoSets.forEach((cols) => cols[i].style.setProperty('--v', val));
      }
    }

    function measurePlot() { plotSize.w = plot.clientWidth; plotSize.h = plot.clientHeight; }

    // Polite, and only for phase changes. Debounced so a fast scrub announces where it lands.
    function announce(text) {
      clearTimeout(announceTimer);
      announceTimer = setTimeout(() => { announcer.textContent = text; }, 450);
    }

    // ---------- GSAP + ScrollTrigger, loaded lazily ----------
    let mm = null, ScrollTrigger = null;
    function getGsap() {
      return loadGsap().then((g) => { ScrollTrigger = g.ScrollTrigger; return g.gsap; });
    }
    function navBottom() {
      const nav = document.getElementById('site-nav');
      return nav ? Math.round(nav.getBoundingClientRect().bottom) : 68;
    }
    function scrollLength() {
      const total = F.WEIGHTS.reduce((a, b) => a + b, 0) + F.HOLD;
      return Math.round(window.innerHeight * SCROLL_PER_WEIGHT * total);
    }

    function startPin(gsap) {
      if (mm || disposed) return;
      ScrollTrigger.addEventListener('refreshInit', instantScroll);
      ScrollTrigger.addEventListener('refresh', restoreScroll);
      mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The spacer reserved since page load (.is-reserving) is exactly as tall as the pin. It stays until the pin's
        // own spacer is in, so the page never gets shorter (which would clamp the scroll position), then goes.
        const y0 = window.scrollY;
        instantScroll();
        mode = 'pinned';
        sec.classList.remove('is-pending');
        sec.classList.add('is-live', 'is-pinned');
        resetRender(); plotSize.w = 0;
        const st = ScrollTrigger.create({
          trigger: stage,
          pin: true,
          start: () => 'top ' + navBottom() + 'px',
          end: () => '+=' + scrollLength(),
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => render(F.dayAtProgress(self.progress)),
          onRefresh: (self) => { plotSize.w = 0; resetRender(); render(F.dayAtProgress(self.progress)); },
        });
        // The pin's spacer is in now; drop the reserved one (same height, so nothing moves) and measure once,
        // keeping instant scrolling for the whole handover.
        sec.classList.remove('is-reserving');
        ScrollTrigger.removeEventListener('refresh', restoreScroll);
        ScrollTrigger.refresh();
        ScrollTrigger.addEventListener('refresh', restoreScroll);
        if (window.scrollY !== y0) window.scrollTo(0, y0);
        ScrollTrigger.update();
        restoreScroll();
        render(F.dayAtProgress(st.progress));
        return () => { // cleanup when the media query stops matching
          sec.classList.remove('is-pinned', 'is-reserving');
          if (mode === 'pinned') { mode = null; sec.classList.remove('is-live'); sec.style.removeProperty('--f180-t'); }
        };
      });
    }

    // Until GSAP is in, the stage runs on CSS sticky over the reserved spacer, with the same day mapping.
    const track = stage.parentElement; // .f180-track: the stage's natural position
    function setScrollVar() { sec.style.setProperty('--f180-scroll', scrollLength() + 'px'); }
    function pendingDay() {
      const travelled = navBottom() - Math.round(track.getBoundingClientRect().top + window.scrollY) + window.scrollY;
      return F.dayAtProgress(travelled / scrollLength());
    }
    function enterPending() {
      if (mode) return;
      mode = 'pending';
      sec.classList.add('is-live', 'is-pending', 'is-reserving');
      setScrollVar(); resetRender(); plotSize.w = 0;
      render(pendingDay());
    }
    function exitPending() {
      if (mode !== 'pending') return;
      mode = null;
      sec.classList.remove('is-live', 'is-pending', 'is-reserving');
    }

    // Hand over to ScrollTrigger only once scrolling has paused, so its measuring never interrupts an anchor jump.
    let readyGsap = null, idleTimer = 0;
    function armHandover() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { if (readyGsap && !mm) startPin(readyGsap); }, 250);
    }
    const onWindowScroll = () => { if (readyGsap && !mm) armHandover(); };
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    cleanups.push(() => window.removeEventListener('scroll', onWindowScroll));

    function loadPin() {
      if (mm) return;
      getGsap().then((gsap) => { if (!disposed) { readyGsap = gsap; armHandover(); } },
        () => { if (!disposed) exitPending(); }); // failed to load: back to the static list
    }

    // ---------- wiring ----------
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) loadPin();
      }, { rootMargin: '100% 0px 100% 0px' });
      io.observe(sec);
      cleanups.push(() => io.disconnect());
    } else { loadPin(); }

    cleanups.push(whileVisible(sec, () => { if (mode === 'pending') render(pendingDay()); }, 200));

    cleanups.push(onLayout(() => {
      plotSize.w = 0;
      if (mode === 'pinned' && ScrollTrigger) ScrollTrigger.refresh();
      else if (mode === 'pending') { setScrollVar(); resetRender(); render(pendingDay()); }
    }));

    enterPending();

    return () => {
      disposed = true;
      cleanups.forEach((c) => c());
      clearTimeout(idleTimer);
      clearTimeout(announceTimer);
      if (mm) mm.revert();
      if (ScrollTrigger) {
        ScrollTrigger.removeEventListener('refreshInit', instantScroll);
        ScrollTrigger.removeEventListener('refresh', restoreScroll);
      }
      sec.classList.remove('is-live', 'is-pending', 'is-reserving', 'is-pinned');
    };
  }, [sectionRef]);
}
