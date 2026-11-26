import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { enabled } from '../../lib/motion.js';
import { ITEMS, FILTERS, countFor, itemsFor, url, IS_SAMPLE } from './data.js';
import { layoutWall } from './layout.js';
import { detectTier } from './tiers.js';
import { createEngine } from './engine.js';
import Viewer from './Viewer.jsx';
import CallButton from '../../components/CallButton.jsx';

// PROOF WALL — real result screenshots, arranged as one 16:9 wall.
// As the section pins, the screenshots build themselves: particles stream in from the four corners carrying each
// screenshot's real colours, land on its pixels and cross-fade into the crisp image (hero last, in the centre).
// Then the wall is plain images: a soft spotlight follows the pointer, a click opens the full-screen viewer, and
// closing it shatters the image back into its tile. Filters dissolve the wall and rebuild it with one category.
// Phones get a taller wall and a lighter particle budget; reduced motion / no WebGL: the tiles simply fade in.
// The light/dark switch belongs to this section only.

const THEME_KEY = 'proofwall-theme';
const LIVE = '(min-height: 520px)';
function loadTheme() { try { const t = localStorage.getItem(THEME_KEY); return t === 'light' ? 'light' : 'dark'; } catch { return 'dark'; } }
function saveTheme(t) { try { localStorage.setItem(THEME_KEY, t); } catch { /* storage blocked */ } }
const ALL = ITEMS.map((it) => ({ id: it.id, src: url(it.thumb) }));

function ProofWall({ id = 'proof-wall', ctaHref = '#audit' }) {
  const ref = useRef(null), wallRef = useRef(null), stageRef = useRef(null), engine = useRef(null);
  const [theme, setTheme] = useState(loadTheme);
  const [tier, setTier] = useState(detectTier);
  const [live, setLive] = useState(false);
  const [filter, setFilter] = useState('all');
  const [box, setBox] = useState(null);
  const [viewer, setViewer] = useState(null);
  const tierAtMount = useRef(tier), themeAtMount = useRef(theme);

  const items = useMemo(() => itemsFor(filter), [filter]);
  const layout = useMemo(() => (box ? layoutWall(items, box.w, box.h, { mode: box.mode, gap: box.mode === 'tall' ? 4 : 6 }) : { tiles: [], hidden: [] }), [items, box]);
  // Viewer order: the wall in reading order, then the screenshots behind "+N more".
  const viewList = useMemo(() => {
    const shown = layout.tiles.filter((t) => !t.more).sort((a, b) => (a.y - b.y) || (a.x - b.x)).map((t) => t.item);
    return [...shown, ...layout.hidden];
  }, [layout]);

  // ---------- engine ----------
  // Created before the other layout effects run, so they can talk to it from the first commit.
  useLayoutEffect(() => {
    const e = createEngine(ref.current, { tier: tierAtMount.current, theme: themeAtMount.current, onTier: setTier });
    e.setItems(ALL);
    engine.current = e;
    return () => { e.destroy(); engine.current = null; };
  }, []);

  // Live = the pinned, particle-built wall. Off for reduced motion, no WebGL ('static') and very short screens.
  useEffect(() => {
    const mq = matchMedia(LIVE);
    const set = () => setLive(enabled && tier !== 'static' && mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, [tier]);
  useLayoutEffect(() => { if (engine.current) engine.current.setLive(live); }, [live]);
  useLayoutEffect(() => { if (engine.current) engine.current.setTheme(theme); }, [theme]);

  // ---------- measure the stage → wall box ----------
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      const sw = stage.clientWidth, sh = stage.clientHeight;
      if (!sw) return;
      let w, h, mode;
      if (live && sh > 0) {
        mode = sw >= 700 && sw / sh > 1.15 ? 'wide' : 'tall';
        // 7 Nov 2026: the wall fills the whole stage (it was held to 16:9, which left empty space at the sides).
        // Was: if (mode === 'wide') { w = Math.min(sw, (sh * 16) / 9); h = (w * 9) / 16; } else { w = sw; h = sh; }
        w = sw; h = sh;
      } else {
        mode = sw >= 700 ? 'wide' : 'tall';
        w = sw; h = mode === 'wide' ? (sw * 9) / 16 : Math.min(Math.max(sw * 1.5, 480), 860);
      }
      w = Math.floor(w); h = Math.floor(h);
      setBox((b) => (b && Math.abs(b.w - w) < 2 && Math.abs(b.h - h) < 2 && b.mode === mode ? b : { w, h, mode }));
    };
    measure();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(stage); else window.addEventListener('resize', measure);
    return () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', measure); };
  }, [live]);

  useLayoutEffect(() => {
    if (engine.current && wallRef.current) engine.current.setLayout(layout.tiles, wallRef.current, items.length);
  }, [layout, items.length]);

  // ---------- spotlight (mouse follows; touch roams via CSS and follows the finger) ----------
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return undefined;
    const spot = wall.querySelector('.pw-spot');
    let raf = 0, x = 0, y = 0;
    const put = () => { raf = 0; spot.style.transform = `translate(${x}px, ${y}px)`; };
    const move = (e) => {
      const r = wall.getBoundingClientRect();
      x = e.clientX - r.left; y = e.clientY - r.top;
      wall.classList.add('has-pointer');
      if (!raf) raf = requestAnimationFrame(put);
    };
    const leave = () => { wall.classList.remove('has-pointer'); spot.style.transform = ''; };
    wall.addEventListener('pointermove', move);
    wall.addEventListener('pointerdown', move);
    wall.addEventListener('pointerleave', leave);
    return () => { wall.removeEventListener('pointermove', move); wall.removeEventListener('pointerdown', move); wall.removeEventListener('pointerleave', leave); if (raf) cancelAnimationFrame(raf); };
  }, []);

  // ---------- actions ----------
  const toggleTheme = useCallback(() => setTheme((t) => { const n = t === 'dark' ? 'light' : 'dark'; saveTheme(n); return n; }), []);

  const pick = useCallback((next) => {
    if (next === filter) return;
    if (engine.current) engine.current.transition(() => setFilter(next)); else setFilter(next);
  }, [filter]);

  const open = useCallback((itemId, el) => {
    const r = el.getBoundingClientRect();
    const index = itemId === '__more' ? viewList.length - layout.hidden.length : viewList.findIndex((it) => it.id === itemId);
    if (index < 0 || index >= viewList.length) return;
    setViewer({ index, origin: { left: r.left, top: r.top, width: r.width, height: r.height } });
  }, [viewList, layout.hidden.length]);

  const shatter = useCallback((rect, img, index) => {
    const it = viewList[index];
    if (!it || !engine.current) return false;
    const onWall = layout.tiles.some((t) => t.id === it.id);
    return engine.current.shatter(rect, img, onWall ? it.id : '__more');
  }, [viewList, layout.tiles]);

  const n = items.length;
  return (
    <section className={'pw' + (live ? ' is-live' : '')} id={id} aria-labelledby={id + '-h'} ref={ref}
      data-pw-theme={theme} data-tier={tier}>
      <div className="pw-track">
        <div className="pw-pin">
          <canvas className="pw-canvas" aria-hidden="true" />
          <div className="wrap pw-inner">
            <header className="pw-head">
              <div className="pw-title">
                <span className="marker pw-marker" aria-hidden="true">#6</span>   {/* section number, like the other home sections (7 Nov 2026) */}
                <p className="pw-kicker">Results</p>
                <h2 id={id + '-h'}>Real screenshots. <em>Real profiles.</em></h2>
              </div>
              <div className="pw-chips" role="group" aria-label="Show screenshots of type">
                {FILTERS.map((f) => {
                  const c = countFor(f.id);
                  return c ? (
                    <button type="button" key={f.id} className="pw-chip" aria-pressed={filter === f.id} onClick={() => pick(f.id)}>
                      {f.label}<span className="pw-chip__n">{c}</span>
                    </button>
                  ) : null;
                })}
              </div>
              <div className="pw-meta">
                <p className="pw-count"><span data-pw-count>{live ? 0 : n}</span> <span className="pw-count__of">real results</span></p>
                <button type="button" className="pw-theme" onClick={toggleTheme} aria-pressed={theme === 'light'}
                  aria-label={theme === 'dark' ? 'Switch this section to light' : 'Switch this section to dark'}>
                  {theme === 'dark' ? <Sun size={17} strokeWidth={1.75} /> : <Moon size={17} strokeWidth={1.75} />}
                </button>
              </div>
            </header>

            <div className="pw-stage" ref={stageRef}>
              <div className={'pw-wall pw-wall--' + (box ? box.mode : 'wide')} ref={wallRef}
                style={box ? { width: box.w, height: box.h } : undefined}>
                {layout.tiles.map((t) => (
                  <button type="button" key={t.id} data-id={t.id}
                    className={'pw-tile' + (t.hero ? ' pw-tile--hero' : '') + (t.more ? ' pw-tile--more' : '')}
                    style={{ left: t.x, top: t.y, width: t.w, height: t.h, '--d': t.delay.toFixed(3), '--tint': t.item ? t.item.color : undefined }}
                    aria-label={t.more ? `Show ${layout.hidden.length} more screenshots` : t.item.alt}
                    onClick={(e) => open(t.id, e.currentTarget)}>
                    {t.more ? (
                      <span className="pw-more"><strong>+{layout.hidden.length}</strong> more</span>
                    ) : (
                      <img src={url(t.item.thumb)} alt="" loading="lazy" decoding="async" draggable="false" />
                    )}
                  </button>
                ))}
                <div className="pw-spotclip" aria-hidden="true"><div className="pw-spot" /></div>
              </div>
            </div>

            <footer className="pw-foot">
              {/* REPLACED (7 Nov 2026) with the site's call pill, as on the case-studies CTA:
              <a className="btn pw-cta" href={ctaHref}>Get a free profile audit</a> */}
              {/* REPLACED (8 Nov 2026) with the gold call button, as in #7, #9 and #10:
              <CallButton href={ctaHref} tone={theme === 'dark' ? 'light' : undefined}>Book a free discovery call</CallButton> */}
              {/* was href={ctaHref} (#audit); Calendly since 8 Nov 2026 */}
              {/* HIDDEN 16 Nov 2026 (see HIDDEN_SECTIONS.md #24): <CallButton booking className="callbtn--gold">Book a free discovery call</CallButton> */}
              <p className="pw-note">Real screenshots from client profiles. Names and photos blurred.{IS_SAMPLE ? ' (Placeholder images.)' : ''}</p>
            </footer>
          </div>
        </div>
      </div>
      {viewer ? (
        <Viewer items={viewList} index={viewer.index} origin={viewer.origin} theme={theme}
          onIndex={(i) => setViewer((v) => ({ ...v, index: i }))}
          onShatter={shatter} onClosed={() => setViewer(null)} />
      ) : null}
    </section>
  );
}

export default memo(ProofWall);
