import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { enabled } from '../../lib/motion.js';
import { ITEMS, FILTERS, countFor, itemsFor, url } from './data.js';
import { layoutWall } from './layout.js';
import { detectTier } from './tiers.js';
import { createEngine } from './engine.js';
import Viewer from './Viewer.jsx';

const ALL = ITEMS.map((it) => ({ id: it.id, src: url(it.thumb) }));
const LIVE_MQ = '(min-height: 480px)';

function ProofWall({ id = 'proof-wall' }) {
  const ref = useRef(null);
  const wallRef = useRef(null);
  const stageRef = useRef(null);
  const engine = useRef(null);

  const [tier, setTier] = useState(detectTier);
  const [live, setLive] = useState(false);
  const [filter, setFilter] = useState('all');
  const [box, setBox] = useState(null);
  const [viewer, setViewer] = useState(null);
  const tierAtMount = useRef(tier);

  const items = useMemo(() => itemsFor(filter), [filter]);
  const layout = useMemo(
    () =>
      box
        ? layoutWall(items, box.w, box.h, {
            mode: box.mode,
            gap: box.mode === 'tall' ? 4 : 6,
          })
        : { tiles: [], hidden: [] },
    [items, box]
  );

  // Viewer order: tiles in reading order, then any hidden mobile tiles behind "+N more"
  const viewList = useMemo(() => {
    const shown = layout.tiles
      .filter((t) => !t.more)
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map((t) => t.item);
    return [...shown, ...layout.hidden];
  }, [layout]);

  // ---------- engine (active on BOTH desktop and mobile) ----------
  useLayoutEffect(() => {
    const e = createEngine(ref.current, {
      tier: tierAtMount.current,
      onTier: setTier,
    });
    e.setItems(ALL);
    engine.current = e;
    return () => {
      e.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(LIVE_MQ);
    const sync = () => setLive(enabled && tier !== 'static' && mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', sync);
      else mq.removeListener(sync);
    };
  }, [tier]);

  useLayoutEffect(() => {
    if (engine.current) engine.current.setLive(live);
  }, [live]);

  // ---------- measure exact inner box of .pw-stage (zero horizontal or vertical overflow) ----------
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const measure = () => {
      const cs = getComputedStyle(stage);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const sw = stage.clientWidth - padX;
      const sh = stage.clientHeight - padY;
      if (sw < 40) return;

      let w;
      let h;
      let mode;
      if (live && sh > 80) {
        mode = sw >= 700 && sw / sh > 1.1 ? 'wide' : 'tall';
        w = sw;
        h = sh;
      } else {
        mode = sw >= 700 ? 'wide' : 'tall';
        w = sw;
        h = mode === 'wide' ? (sw * 9) / 16 : Math.min(Math.max(sw * 1.4, 440), 760);
      }

      w = Math.floor(w);
      h = Math.floor(h);
      setBox((b) =>
        b && Math.abs(b.w - w) < 2 && Math.abs(b.h - h) < 2 && b.mode === mode
          ? b
          : { w, h, mode }
      );
    };

    measure();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(stage);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [live]);

  useLayoutEffect(() => {
    if (engine.current && wallRef.current) {
      engine.current.setLayout(layout.tiles, wallRef.current, items.length);
    }
  }, [layout, items.length]);

  // ---------- spotlight ----------
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return undefined;
    const spot = wall.querySelector('.pw-spot');
    if (!spot) return undefined;
    let raf = 0;
    let x = 0;
    let y = 0;
    const put = () => {
      raf = 0;
      spot.style.transform = `translate(${x}px, ${y}px)`;
    };
    const move = (e) => {
      const r = wall.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      wall.classList.add('has-pointer');
      if (!raf) raf = requestAnimationFrame(put);
    };
    const leave = () => {
      wall.classList.remove('has-pointer');
      spot.style.transform = '';
    };
    wall.addEventListener('pointermove', move);
    wall.addEventListener('pointerdown', move);
    wall.addEventListener('pointerleave', leave);
    return () => {
      wall.removeEventListener('pointermove', move);
      wall.removeEventListener('pointerdown', move);
      wall.removeEventListener('pointerleave', leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // ---------- actions ----------
  const pick = useCallback(
    (next) => {
      if (next === filter) return;
      if (engine.current) engine.current.transition(() => setFilter(next));
      else setFilter(next);
    },
    [filter]
  );

  const open = useCallback(
    (itemId, el) => {
      const r = el.getBoundingClientRect();
      const index =
        itemId === '__more'
          ? viewList.length - layout.hidden.length
          : viewList.findIndex((it) => it.id === itemId);
      if (index < 0 || index >= viewList.length) return;
      setViewer({
        index,
        origin: { left: r.left, top: r.top, width: r.width, height: r.height },
      });
    },
    [viewList, layout.hidden.length]
  );

  // Returns live coordinates of any tile (so minimizing flies cleanly back to its exact slot)
  const getTileRect = useCallback((itemId) => {
    const wall = wallRef.current;
    if (!wall) return null;
    let el = wall.querySelector(`[data-id="${CSS.escape(itemId)}"]`);
    if (!el) el = wall.querySelector('[data-id="__more"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }, []);

  // Subtle golden pulse on the tile when a minimized screenshot docks back in
  const pulseDockedTile = useCallback((itemId) => {
    const wall = wallRef.current;
    if (!wall) return;
    let el = wall.querySelector(`[data-id="${CSS.escape(itemId)}"]`);
    if (!el) el = wall.querySelector('[data-id="__more"]');
    if (!el) return;
    el.classList.remove('is-docked');
    void el.offsetWidth;
    el.classList.add('is-docked');
    setTimeout(() => el.classList.remove('is-docked'), 720);
  }, []);

  const n = items.length;

  return (
    <section
      className={'pw' + (live ? ' is-live' : '')}
      id={id}
      aria-labelledby={id + '-h'}
      ref={ref}
      data-tier={tier}
    >
      <div className="pw-track">
        <div className="pw-pin">
          <canvas className="pw-canvas" aria-hidden="true" />
          <div className="wrap pw-inner">
            <header className="pw-head">
              <div className="pw-title">
                <p className="pw-kicker">Results</p>
                <h2 id={id + '-h'}>
                  Real screenshots. <em>Real profiles.</em>
                </h2>
              </div>

              <div className="pw-chips" role="group" aria-label="Show screenshots of type">
                {FILTERS.map((f) => {
                  const c = countFor(f.id);
                  return c ? (
                    <button
                      type="button"
                      key={f.id}
                      className="pw-chip"
                      aria-pressed={filter === f.id}
                      onClick={() => pick(f.id)}
                    >
                      {f.label}
                      <span className="pw-chip__n">{c}</span>
                    </button>
                  ) : null;
                })}
              </div>

              <div className="pw-meta">
                <p className="pw-count">
                  <span data-pw-count>{live ? 0 : n}</span>{' '}
                  <span className="pw-count__of">real results</span>
                </p>
              </div>
            </header>

            <div className="pw-stage" ref={stageRef}>
              <div
                className={'pw-wall pw-wall--' + (box ? box.mode : 'wide')}
                ref={wallRef}
                style={box ? { width: box.w, height: box.h } : undefined}
              >
                {layout.tiles.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    data-id={t.id}
                    className={
                      'pw-tile' +
                      (t.hero ? ' pw-tile--hero' : '') +
                      (t.more ? ' pw-tile--more' : '')
                    }
                    style={{
                      left: t.x,
                      top: t.y,
                      width: t.w,
                      height: t.h,
                      '--d': t.delay.toFixed(3),
                      '--tint': t.item ? t.item.color : undefined,
                    }}
                    aria-label={
                      t.more
                        ? `Show ${layout.hidden.length} more screenshots`
                        : t.item.alt
                    }
                    onClick={(e) => open(t.id, e.currentTarget)}
                  >
                    {t.more ? (
                      <span className="pw-more">
                        <strong>+{layout.hidden.length}</strong> more
                      </span>
                    ) : (
                      <img
                        src={url(t.item.thumb)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                      />
                    )}
                  </button>
                ))}
                <div className="pw-spotclip" aria-hidden="true">
                  <div className="pw-spot" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {viewer ? (
        <Viewer
          items={viewList}
          index={viewer.index}
          origin={viewer.origin}
          getTileRect={getTileRect}
          onDock={pulseDockedTile}
          onIndex={(i) => setViewer((v) => ({ ...v, index: i }))}
          onClosed={() => setViewer(null)}
        />
      ) : null}
    </section>
  );
}

export default memo(ProofWall);