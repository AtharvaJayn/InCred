import { revealAt } from './layout.js';
import { TIER } from './tiers.js';
import { readParticleColors } from './colors.js';

export function createEngine(sectionEl, { tier = 'full', onTier } = {}) {
  const trackEl = sectionEl.querySelector('.pw-track');
  const pinEl = sectionEl.querySelector('.pw-pin');
  const canvas = sectionEl.querySelector('.pw-canvas');
  const countEl = sectionEl.querySelector('[data-pw-count]');

  let currentTier = tier;
  let live = false;
  let wallEl = null;
  let tiles = [];
  let totalCount = 0;

  let layer = null;
  let loadingLayer = null;
  let geometryReady = false;
  let imagesPreloaded = false;
  let preloadItemsCache = [];
  const images = new Map();

  let targetP = 0;
  let smoothP = 0;
  let inRange = false;
  let busy = false;
  let destroyed = false;
  let rafId = 0;

  function stopAnim() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function setCount(n) {
    if (countEl) countEl.textContent = String(Math.max(0, Math.round(n)));
  }

  function tilePairs() {
    if (!wallEl) return [];
    const map = new Map();
    wallEl.querySelectorAll('.pw-tile').forEach((el) => {
      map.set(el.dataset.id, el);
    });
    return tiles.map((t) => ({ tile: t, el: map.get(t.id) })).filter((x) => x.el);
  }

  function applyProgressToTiles(P) {
    const pairs = tilePairs();
    let landed = 0;

    for (let i = 0; i < pairs.length; i++) {
      const { tile, el } = pairs[i];
      const r = revealAt(tile.delay, P);
      el.style.setProperty('--r', r.toFixed(3));
      el.style.setProperty('--l', r > 0.01 ? r.toFixed(3) : '0');
      if (r >= 0.96) {
        if (!el.classList.contains('is-lit')) el.classList.add('is-lit');
        landed++;
      } else if (r < 0.12) {
        el.classList.remove('is-lit');
      }
    }

    const displayCount =
      P >= 0.995
        ? totalCount
        : P <= 0.005
          ? 0
          : Math.min(totalCount, Math.max(Math.round(totalCount * Math.min(1, P)), landed));
    setCount(displayCount);
  }

  function applySettledStatic() {
    if (!wallEl) return;
    wallEl.querySelectorAll('.pw-tile').forEach((el) => {
      el.style.setProperty('--r', '1');
      el.style.setProperty('--l', '1');
    });
    setCount(totalCount);
    sectionEl.classList.add('is-settled');
    sectionEl.classList.remove('is-busy');
    if (canvas) canvas.classList.remove('is-on');
  }

  function preloadImages(items) {
    if (imagesPreloaded || !items.length) return;
    imagesPreloaded = true;
    let remaining = items.length;

    const onOneDone = () => {
      remaining--;
      // Re-sample particle colors once thumbnails finish decoding (if still mid-build or before build)
      if (remaining === 0 && !destroyed && layer && !layer.lost && live && !busy && smoothP < 0.98) {
        rebuildGeometry();
        if (smoothP > 0.002) {
          layer.setProgress(smoothP);
          layer.render();
        }
      }
    };

    for (const it of items) {
      if (images.has(it.id)) {
        remaining--;
        continue;
      }
      const img = new Image();
      img.decoding = 'async';
      img.addEventListener('load', onOneDone, { once: true });
      img.addEventListener('error', onOneDone, { once: true });
      img.src = it.src;
      images.set(it.id, img);
    }
  }

  async function ensureLayer() {
    if (destroyed || !live || !canvas || currentTier === 'static') return null;
    if (layer && !layer.lost) return layer;
    if (layer && layer.lost) {
      layer.dispose();
      layer = null;
    }
    if (!loadingLayer) {
      loadingLayer = import('./particles.js')
        .then((mod) => {
          if (destroyed || !canvas) return null;
          const colors = readParticleColors(sectionEl);
          const created = mod.default(canvas, {
            tier: currentTier,
            theme: 'dark',
            colors,
          });
          layer = created;
          geometryReady = false;
          return created;
        })
        .catch(() => {
          currentTier = 'static';
          if (onTier) onTier('static');
          return null;
        })
        .finally(() => {
          loadingLayer = null;
        });
    }
    return loadingLayer;
  }

  function syncCanvasSize(activeLayer) {
    if (!activeLayer || !canvas) return null;
    const cr = canvas.getBoundingClientRect();
    if (cr.width < 2 || cr.height < 2) return null;
    const cfg = TIER[currentTier] || TIER.lite;
    activeLayer.resize(cr.width, cr.height, cfg.maxDpr);
    return cr;
  }

  function rebuildGeometry() {
    if (!layer || layer.lost || !wallEl || !tiles.length) return false;
    const cr = syncCanvasSize(layer);
    if (!cr) return false;
    const wr = wallEl.getBoundingClientRect();
    const offset = { x: wr.left - cr.left, y: wr.top - cr.top };
    const cfg = TIER[currentTier] || TIER.lite;
    layer.setTheme('dark', readParticleColors(sectionEl));
    layer.buildWall(tiles, images, offset, cfg.particles);
    geometryReady = true;
    return true;
  }

  // Scroll progress: stays at 0 until the grid is 100% visible & pinned, then smoothly scrubs 0 -> 1.04
  function readScrollTarget() {
    if (!trackEl || !pinEl) return 0;
    const stickyTop = parseFloat(getComputedStyle(pinEl).top) || 0;
    const trackRect = trackEl.getBoundingClientRect();
    const runway = Math.max(1, trackEl.offsetHeight - pinEl.offsetHeight);
    const scrolled = stickyTop - trackRect.top;

    // Grid not yet fully arrived at top -> keep clean empty mosaic frames visible (P = 0)
    if (scrolled <= 0) return 0;
    // Past the pinned runway -> fully settled
    if (scrolled >= runway) return 1.04;

    // 4% arrival hold -> 88% smooth scroll-driven build -> 8% settled breathing room before unpin
    const leadIn = runway * 0.04;
    const activeSpan = Math.max(1, runway * 0.88);
    const norm = Math.max(0, Math.min(1, (scrolled - leadIn) / activeSpan));
    return norm * 1.04;
  }

  function tickScroll() {
    rafId = 0;
    if (destroyed || busy || !live || currentTier === 'static') return;

    const diff = targetP - smoothP;
    if (Math.abs(diff) < 0.0012) {
      smoothP = targetP;
    } else {
      // Silky exponential smoothing so wheel ticks feel slow and fluid
      smoothP += diff * 0.14;
    }

    if (layer && !layer.lost) {
      if (!geometryReady && tiles.length) rebuildGeometry();

      if (smoothP > 0.002 && smoothP < 1.03) {
        if (canvas && !canvas.classList.contains('is-on')) canvas.classList.add('is-on');
        layer.setProgress(smoothP);
        layer.render();
      } else {
        layer.clear();
        if (canvas) canvas.classList.remove('is-on');
      }
    }

    applyProgressToTiles(smoothP);

    if (smoothP >= 0.995) {
      sectionEl.classList.add('is-settled');
    } else if (smoothP < 0.95) {
      sectionEl.classList.remove('is-settled');
    }

    if (Math.abs(targetP - smoothP) >= 0.0012 && inRange && !document.hidden) {
      rafId = window.requestAnimationFrame(tickScroll);
    }
  }

  function syncFromScroll({ immediate = false } = {}) {
    if (destroyed || busy || !live || currentTier === 'static') return;
    targetP = readScrollTarget();
    if (immediate) smoothP = targetP;
    if (!rafId && (inRange || immediate)) {
      rafId = window.requestAnimationFrame(tickScroll);
    }
  }

  // Smooth dissolve & particle rebuild when switching category filters
  async function transition(applyFilter) {
    if (destroyed) return;
    if (!live || currentTier === 'static') {
      applyFilter();
      return;
    }

    stopAnim();
    busy = true;
    sectionEl.classList.add('is-busy');
    sectionEl.classList.remove('is-settled');

    const activeLayer = await ensureLayer();
    if (destroyed) return;

    const canDissolve =
      activeLayer && !activeLayer.lost && wallEl && tiles.length && smoothP > 0.2;

    if (canDissolve) {
      rebuildGeometry();
      if (canvas) canvas.classList.add('is-on');
      const startP = Math.min(1.02, smoothP);
      const dissolveMs = 280;
      const t0 = performance.now();

      await new Promise((resolve) => {
        const step = (now) => {
          if (destroyed) {
            resolve();
            return;
          }
          const u = Math.min(1, (now - t0) / dissolveMs);
          const P = startP * (1 - u);
          activeLayer.setProgress(P);
          activeLayer.render();
          applyProgressToTiles(P);
          if (u < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            rafId = 0;
            resolve();
          }
        };
        rafId = window.requestAnimationFrame(step);
      });
    }

    if (destroyed) return;
    geometryReady = false;
    applyFilter();

    // Wait two frames for React to commit the newly filtered tile layout, then build them in
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(async () => {
        if (destroyed) return;
        const nextTarget = readScrollTarget();
        const buildTo = Math.max(nextTarget, 1.04);
        const lyr = await ensureLayer();

        if (destroyed || !lyr || lyr.lost || !wallEl || !tiles.length) {
          busy = false;
          smoothP = buildTo;
          targetP = buildTo;
          sectionEl.classList.remove('is-busy');
          applyProgressToTiles(buildTo);
          if (buildTo >= 0.995) sectionEl.classList.add('is-settled');
          return;
        }

        rebuildGeometry();
        if (canvas) canvas.classList.add('is-on');
        const buildMs = 920;
        const t0 = performance.now();

        const buildStep = (now) => {
          if (destroyed) return;
          const u = Math.min(1, (now - t0) / buildMs);
          const eased = 1 - Math.pow(1 - u, 2.2);
          const P = eased * buildTo;

          lyr.setProgress(P);
          lyr.render();
          applyProgressToTiles(P);

          if (u < 1) {
            rafId = window.requestAnimationFrame(buildStep);
          } else {
            rafId = 0;
            busy = false;
            smoothP = buildTo;
            targetP = readScrollTarget();
            lyr.clear();
            if (canvas) canvas.classList.remove('is-on');
            sectionEl.classList.remove('is-busy');
            if (smoothP >= 0.995) sectionEl.classList.add('is-settled');
            else syncFromScroll();
          }
        };

        rafId = window.requestAnimationFrame(buildStep);
      });
    });
  }

  const onScroll = () => {
    if (!inRange) return;
    syncFromScroll();
  };

  const onResize = () => {
    geometryReady = false;
    if (inRange) syncFromScroll({ immediate: true });
  };

  const onViewChange = (e) => {
    if (e.detail?.view === 'home') {
      geometryReady = false;
      window.requestAnimationFrame(() => syncFromScroll({ immediate: true }));
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('viewchange', onViewChange);

  // Preload thumbnails & Three.js particle chunk ahead of arrival
  const nearIO =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            inRange = entries[0]?.isIntersecting ?? false;
            if (inRange) {
              if (preloadItemsCache.length) preloadImages(preloadItemsCache);
              if (live && currentTier !== 'static') {
                ensureLayer().then(() => {
                  if (!destroyed && inRange && !busy) {
                    geometryReady = false;
                    syncFromScroll({ immediate: false });
                  }
                });
              }
              sectionEl.classList.add('is-inview');
              syncFromScroll();
            } else {
              stopAnim();
            }
          },
          { rootMargin: '750px 0px' }
        )
      : null;
  if (nearIO) nearIO.observe(sectionEl);

  return {
    setItems(list) {
      preloadItemsCache = list || [];
      if (inRange) preloadImages(preloadItemsCache);
    },
    setLive(nextLive) {
      live = Boolean(nextLive);
      if (!live) {
        stopAnim();
        applySettledStatic();
      } else {
        geometryReady = false;
        if (inRange) {
          ensureLayer().then(() => {
            if (!destroyed) syncFromScroll({ immediate: true });
          });
        }
      }
    },
    setTheme() {
      if (layer && !layer.lost) {
        layer.setTheme('dark', readParticleColors(sectionEl));
      }
    },
    setLayout(nextTiles, nextWallEl, nextTotal) {
      tiles = nextTiles || [];
      wallEl = nextWallEl;
      totalCount = nextTotal || 0;
      geometryReady = false;

      if (!wallEl || !tiles.length) return;

      if (!live || currentTier === 'static') {
        applySettledStatic();
        return;
      }

      if (!busy) {
        syncFromScroll({ immediate: true });
      }
    },
    transition,
    destroy() {
      destroyed = true;
      stopAnim();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('viewchange', onViewChange);
      if (nearIO) nearIO.disconnect();
      if (layer) {
        layer.dispose();
        layer = null;
      }
    },
  };
}