// The Proof Wall's imperative side: turns scroll (and, for filters and the viewer, time) into build progress P,
// writes each tile's reveal as a CSS variable (diffed, no React renders per frame) and drives the particle layer.
// Phases:  'build'   scroll-driven, scrubbable both ways; auto-completes if the visitor stops mid-way
//          'settled' the wall is plain images: canvas hidden, render loop stopped, spotlight + hover on
//          'anim'    a time-based transition (filter dissolve/rebuild, viewer shatter)
import { whileVisible } from '../../lib/motion.js';
import { revealAt, DUR, JIT } from './layout.js';
import { TIER } from './tiers.js';
import { readParticleColors } from './colors.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeIn = (k) => k * k * k;
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const BUILD_SHARE = 0.7;   // the build uses the first 70% of the pinned scroll; the rest holds the finished wall

export function createEngine(sec, { tier, theme, onTier }) {
  const track = sec.querySelector('.pw-track');
  const pin = sec.querySelector('.pw-pin');
  const canvas = sec.querySelector('.pw-canvas');
  const countEl = sec.querySelector('[data-pw-count]');
  const st = {
    tier, theme, live: false, phase: 'settled', P: 1, total: 0,
    tiles: [], els: new Map(), wall: null, offset: { x: 0, y: 0 },
    layer: null, loading: null, images: new Map(), imagesReady: false, items: [],
    raf: 0, auto: null, anim: null, idle: 0, shatter: null, geomKey: '', geom: null, pendingBuild: false,
    shown: new Map(), landed: new Map(), count: -1, fps: { n: 0, sum: 0, last: 0 }, dead: false,
  };

  // ---------- tiles ----------
  // --r: the real image (0..1). --l: the tile's paper (its average colour) filling in as its particles land,
  // so the pixels assemble on the screenshot's own background instead of on the dark wall.
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  function applyReveal(P) {
    let count = 0;
    for (const t of st.tiles) {
      let r, l;
      if (st.shatter) {
        r = t.id === st.shatter.id ? revealAt(st.shatter.delay, P, st.shatter.jit, st.shatter.dur) : 1;
        l = r;
      } else {
        r = revealAt(t.delay, P);
        l = Math.max(r, smooth((P - (t.delay + DUR * 0.55)) / (JIT + DUR * 0.45 + 0.02)));
      }
      r = Math.round(r * 100) / 100; l = Math.round(l * 50) / 50;
      if (r >= 0.6) count++;
      const el = st.els.get(t.id);
      if (!el) continue;
      if (st.landed.get(t.id) !== l) { st.landed.set(t.id, l); el.style.setProperty('--l', l); }
      if (st.shown.get(t.id) === r) continue;
      st.shown.set(t.id, r);
      el.style.setProperty('--r', r);
      if (r >= 0.98) el.classList.add('is-lit'); else if (r < 0.3) el.classList.remove('is-lit');
    }
    // the counter shows results, not tiles: on phones some sit behind "+N more"
    const shown = st.tiles.length ? Math.round((count / st.tiles.length) * st.total) : 0;
    if (countEl && shown !== st.count && !st.shatter) { st.count = shown; countEl.textContent = shown; }
  }

  // ---------- particle layer ----------
  function measure() {
    if (!st.wall) return;
    const c = canvas.getBoundingClientRect(), w = st.wall.getBoundingClientRect();
    st.offset = { x: w.left - c.left, y: w.top - c.top };
    if (st.layer) st.layer.resize(pin.clientWidth, pin.clientHeight, TIER[st.tier === 'lite' ? 'lite' : 'full'].maxDpr);
  }

  function ensureGeometry() {
    if (!st.layer || !st.imagesReady || !st.tiles.length) return false;
    const key = st.tiles.map((t) => t.id + ':' + Math.round(t.x) + ',' + Math.round(t.y) + ',' + Math.round(t.w)).join('|') + st.tier;
    if (key !== st.geomKey) {
      st.layer.buildWall(st.tiles, st.images, st.offset, TIER[st.tier === 'lite' ? 'lite' : 'full'].particles);
      st.geomKey = key;
      st.geom = 'wall';
    }
    return true;
  }

  function loadLayer() {
    if (st.layer || st.loading || !st.live || st.tier === 'static') return;
    st.loading = import('./particles.js').then((m) => {
      st.loading = null;
      if (st.dead || !st.live || st.layer) return;
      st.layer = m.default(canvas, { tier: st.tier, theme: st.theme, colors: readParticleColors(sec) });
      measure();
      if (st.phase === 'build') { ensureGeometry(); kick(); }
    }).catch(() => { st.loading = null; /* no particles: the tiles still fade in on the same timing */ });
  }

  function dropLayer() {
    if (!st.layer || st.phase === 'anim') return;
    st.layer.dispose();
    st.layer = null; st.geomKey = ''; st.geom = null;
  }

  function preload() {
    if (st.imagesReady || st.preloading) return;
    st.preloading = Promise.all(st.items.map((it) => new Promise((done) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = img.onerror = () => done();
      img.src = it.src;
      st.images.set(it.id, img);
    }))).then(() => {
      st.imagesReady = true;
      if (st.phase === 'build' && ensureGeometry()) kick();
    });
  }

  function showCanvas(on) {
    canvas.classList.toggle('is-on', on);
    if (!on && st.layer) st.layer.clear();
  }

  // ---------- frames ----------
  function draw(P) {
    applyReveal(P);
    if (st.layer && st.geom && canvas.classList.contains('is-on')) {
      st.layer.setProgress(P);
      st.layer.render();
    }
  }

  function watchFps(now) {
    if (st.tier !== 'full') return;
    const f = st.fps;
    if (f.last) {
      const dt = now - f.last;
      if (dt < 200) { f.sum += dt; f.n++; }
      if (f.n >= 45) {
        if (f.sum / f.n > 28) {      // under ~36 fps: drop to the lighter version for the rest of the visit
          st.tier = 'lite';
          st.geomKey = '';
          measure();
          if (onTier) onTier('lite');
        }
        f.n = 0; f.sum = 0;
      }
    }
    f.last = now;
  }

  function frame(now) {
    st.raf = 0;
    let more = false;
    if (st.auto) {
      const k = clamp((now - st.auto.t0) / st.auto.dur, 0, 1);
      st.P = st.auto.from + (1 - st.auto.from) * easeOut(k);
      if (k >= 1) { st.auto = null; settle(); return; }
      more = true;
    }
    if (st.anim) {
      const a = st.anim;
      const k = clamp((now - a.t0) / a.dur, 0, 1);
      st.P = a.from + (a.to - a.from) * a.ease(k);
      if (k >= 1) { draw(st.P); st.anim = null; a.done(); return; }
      more = true;
    }
    draw(st.P);
    if (more) { watchFps(now); st.raf = requestAnimationFrame(frame); } else st.fps.last = 0;
  }
  function kick() { if (!st.raf) st.raf = requestAnimationFrame(frame); }

  function settle() {
    clearTimeout(st.idle);
    st.auto = null; st.anim = null; st.shatter = null;
    st.phase = 'settled'; st.P = 1;
    applyReveal(1);
    if (countEl) countEl.textContent = st.total;
    sec.classList.add('is-settled');
    sec.classList.remove('is-busy');
    showCanvas(false);
    if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
  }

  function resetBuild() {
    st.phase = 'build'; st.P = 0; st.auto = null;
    sec.classList.remove('is-settled', 'is-busy');
    showCanvas(true);
    applyReveal(0);
  }

  // ---------- scroll ----------
  function trackProgress() {
    const tr = track.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(pin).top) || 0;
    const run = tr.height - pin.offsetHeight;
    return run > 0 ? clamp((top - tr.top) / run, 0, 1) : 0;
  }

  function startAuto() {
    if (st.phase !== 'build' || st.P <= 0.03 || st.P >= 1) return;
    st.auto = { from: st.P, t0: performance.now(), dur: Math.max(380, (1 - st.P) * 1100) };
    kick();
  }

  function onScroll() {
    if (!st.live || st.dead) return;
    if (st.phase !== 'build') return;
    const target = clamp(trackProgress() / BUILD_SHARE, 0, 1);
    if (st.auto) {
      if (target < st.auto.from - 0.02) st.auto = null;    // scrolling back: hand control back to the scroll
      else return;
    }
    st.P = target;
    clearTimeout(st.idle);
    if (target >= 1) { settle(); return; }
    if (target > 0.03) st.idle = setTimeout(startAuto, 650);
    kick();
  }

  // ---------- observers ----------
  const offScroll = whileVisible(sec, onScroll, 300);
  let nearIO = null;
  if ('IntersectionObserver' in window) {
    nearIO = new IntersectionObserver((entries) => {
      const e = entries[0];
      st.near = e.isIntersecting;
      if (e.isIntersecting) { preload(); loadLayer(); }
      else {
        dropLayer();                                      // free the GPU while the section is far away
        if (st.live && st.phase === 'settled' && e.boundingClientRect.top > 0) resetBuild();   // replay when coming back from above
      }
    }, { rootMargin: '120% 0px' });
    nearIO.observe(sec);
  } else { preload(); }
  // plain version: the tiles fade in once, the first time the wall is on screen
  let inIO = null;
  if ('IntersectionObserver' in window) {
    inIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { sec.classList.add('is-inview'); inIO.disconnect(); }
    }, { threshold: 0.12 });
    inIO.observe(sec);
  } else sec.classList.add('is-inview');
  sec.classList.add('is-settled');   // until the pinned scene switches on, the wall is simply there

  // ---------- public ----------
  return {
    setItems(items) { st.items = items; },

    setLive(on) {
      if (on === st.live) return;
      st.live = on;
      // 11 Nov 2026: the 3D particle code (three.js, ~530 KB) now waits until the wall is near the screen;
      // before, switching the scene on at page load fetched it straight away. Was: resetBuild(); onScroll(); loadLayer();
      if (on) { resetBuild(); onScroll(); if (st.near || !nearIO) loadLayer(); }
      else { if (st.layer) { st.layer.dispose(); st.layer = null; st.geomKey = ''; st.geom = null; } settle(); }
    },

    setLayout(tiles, wall, total) {
      st.tiles = tiles; st.wall = wall; st.total = total;
      st.els = new Map([...wall.querySelectorAll('.pw-tile[data-id]')].map((el) => [el.dataset.id, el]));
      st.shown = new Map(); st.landed = new Map(); st.count = -1;
      measure();
      if (st.pendingBuild) {                       // second half of a filter change: build the new layout in
        st.pendingBuild = false;
        if (ensureGeometry()) {
          applyReveal(0);
          st.anim = { from: 0, to: 1, dur: 1050, ease: easeOut, t0: performance.now(), done: settle };
          kick();
        } else settle();
        return;
      }
      if (st.phase === 'settled' || !st.live) { applyReveal(1); if (countEl) countEl.textContent = total; return; }
      ensureGeometry();
      draw(st.P);
    },

    /** Dissolve the wall into particles, run `apply` (switch the filter), then build the new wall in. */
    transition(apply) {
      if (!st.live || !st.layer || st.layer.lost || st.phase !== 'settled' || !st.imagesReady) { apply(); return; }
      if (!ensureGeometry()) { apply(); return; }
      st.phase = 'anim';
      sec.classList.add('is-busy');
      showCanvas(true);
      st.anim = { from: 1, to: 0, dur: 460, ease: easeIn, t0: performance.now(), done: () => { st.pendingBuild = true; apply(); } };
      kick();
    },

    /** The open viewer image breaks into particles that fly back into tile `id`. Returns false if not possible. */
    shatter(rect, img, id) {
      const t = st.tiles.find((x) => x.id === id);
      if (!t || !st.live || !st.layer || st.layer.lost || st.phase === 'anim' || !img || !img.naturalWidth) return false;
      measure();
      const c = canvas.getBoundingClientRect();
      const from = { x: rect.left - c.left, y: rect.top - c.top, w: rect.width, h: rect.height };
      const to = { x: st.offset.x + t.x, y: st.offset.y + t.y, w: t.w, h: t.h };
      let timing;
      try { timing = st.layer.buildShatter(img, from, to, TIER[st.tier === 'lite' ? 'lite' : 'full'].shatter); }
      catch { return false; }
      st.geomKey = ''; st.geom = 'shatter';     // the wall geometry is rebuilt next time it's needed
      st.shatter = { id, ...timing };
      st.phase = 'anim';
      sec.classList.add('is-busy');
      st.shown.delete(id); st.landed.delete(id);
      showCanvas(true);
      st.anim = { from: 0, to: 1, dur: 900, ease: easeInOut, t0: performance.now(), done: settle };
      kick();
      return true;
    },

    setTheme(theme) {
      st.theme = theme;
      if (st.layer) { st.layer.setTheme(theme, readParticleColors(sec)); if (st.phase !== 'settled') draw(st.P); }
    },

    remeasure() { measure(); st.geomKey = ''; if (st.phase === 'build') { ensureGeometry(); draw(st.P); } },

    destroy() {
      st.dead = true;
      offScroll(); if (nearIO) nearIO.disconnect(); if (inIO) inIO.disconnect();
      clearTimeout(st.idle);
      if (st.raf) cancelAnimationFrame(st.raf);
      if (st.layer) { st.layer.dispose(); st.layer = null; }
      sec.classList.remove('is-settled', 'is-busy', 'is-inview');
    },
  };
}
