import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  MessageSquare,
  MoveHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { PhotoStack, BannerStack } from '../../components/ProfileMedia';

const EASE = [0.22, 1, 0.36, 1];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function ExecutiveProfileLens() {
  const sectionRef = useRef(null);
  const frameRef = useRef(null);
  const userInteractedRef = useRef(false);
  const draggingRef = useRef(false);
  const touchGestureRef = useRef(null);
  const snapTimerRef = useRef(0);

  // Split percentage: 0% = 100% Day 180 (Authority), 100% = 100% Day 0 (Invisible)
  const [split, setSplit] = useState(46);
  const [isDragging, setIsDragging] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);

  useEffect(() => () => clearTimeout(snapTimerRef.current), []);

  // Gentle scroll-linked reveal sweep until the user interacts directly
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setSplit(46);
      return undefined;
    }

    const sectionEl = sectionRef.current;
    if (!sectionEl) return undefined;

    let rafId = 0;
    const syncFromScroll = () => {
      rafId = 0;
      if (userInteractedRef.current) return;
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.85 - rect.top) / (vh * 0.72);
      const p = clamp(raw, 0, 1);
      const next = 64 - p * 34;
      setSplit(Number(next.toFixed(2)));
    };

    const onScroll = () => {
      if (userInteractedRef.current || rafId) return;
      rafId = window.requestAnimationFrame(syncFromScroll);
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const updateFromClientX = useCallback((clientX) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    let pct = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    // Gentle magnetic snap within 1.5% of either edge so full 0% / 100% reveal is effortless
    if (pct < 1.5) pct = 0;
    else if (pct > 98.5) pct = 100;
    setSplit(pct);
  }, []);

  const onPointerDown = (e) => {
    if (e.target.closest('a, button[data-lens-preset]')) return;

    const hitDivider = Boolean(e.target.closest('.lens2-divider'));

    // On touch screens outside the handle, wait for horizontal intent so vertical scrolling stays native
    if (e.pointerType === 'touch' && !hitDivider) {
      touchGestureRef.current = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        decided: false,
      };
      return;
    }

    clearTimeout(snapTimerRef.current);
    setIsSnapping(false);
    userInteractedRef.current = true;
    draggingRef.current = true;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const onPointerMove = (e) => {
    const pending = touchGestureRef.current;
    if (pending && pending.id === e.pointerId && !pending.decided) {
      const dx = Math.abs(e.clientX - pending.startX);
      const dy = Math.abs(e.clientY - pending.startY);
      if (dx < 6 && dy < 6) return;

      pending.decided = true;
      if (dx >= dy) {
        clearTimeout(snapTimerRef.current);
        setIsSnapping(false);
        userInteractedRef.current = true;
        draggingRef.current = true;
        setIsDragging(true);
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updateFromClientX(e.clientX);
      } else {
        touchGestureRef.current = null;
      }
      return;
    }

    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const onPointerUp = (e) => {
    touchGestureRef.current = null;
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const onKeyDown = (e) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      userInteractedRef.current = true;
      setSplit((prev) => clamp(prev - step, 0, 100));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      userInteractedRef.current = true;
      setSplit((prev) => clamp(prev + step, 0, 100));
    } else if (e.key === 'Home') {
      e.preventDefault();
      userInteractedRef.current = true;
      setSplit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      userInteractedRef.current = true;
      setSplit(100);
    }
  };

  const applyPreset = (value) => {
    userInteractedRef.current = true;
    clearTimeout(snapTimerRef.current);
    setIsSnapping(true);
    setSplit(value);
    snapTimerRef.current = setTimeout(() => setIsSnapping(false), 420);
  };

  const afterVisibility = Math.round(100 - split);

  return (
    <section
      ref={sectionRef}
      id="profile-lens"
      aria-labelledby="lens2-heading"
      className="section lens2-section"
    >
      <div className="wrap">
        <motion.div
          className="lens2-head"
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div className="lens2-head__copy">
            <span className="eyebrow">180-day transformation</span>
            <h2 id="lens2-heading" className="lens2-title">
              From silent credential to <em>category authority.</em>
            </h2>
          </div>

          <div className="lens2-controls">
            <div className="lens2-presets" role="group" aria-label="Compare Day 0 and Day 180">
              <button
                type="button"
                data-lens-preset="before"
                className={`lens2-preset${split >= 85 ? ' is-active' : ''}`}
                onClick={() => applyPreset(100)}
              >
                Day 0
              </button>
              <button
                type="button"
                data-lens-preset="split"
                className={`lens2-preset${split > 15 && split < 85 ? ' is-active' : ''}`}
                onClick={() => applyPreset(50)}
              >
                Compare
              </button>
              <button
                type="button"
                data-lens-preset="after"
                className={`lens2-preset${split <= 15 ? ' is-active' : ''}`}
                onClick={() => applyPreset(0)}
              >
                Day 180
              </button>
            </div>
          </div>
        </motion.div>

        {/* Interactive Split Comparison Frame */}
        <motion.div
          ref={frameRef}
          className={`lens2-stage${isDragging ? ' is-dragging' : ''}${isSnapping ? ' is-snapping' : ''}`}
          style={{ '--lens2-split': `${split}%` }}
          initial={{ opacity: 0, y: 34, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="lens2-clip">
            {/* RIGHT LAYER: DAY 180 · CATEGORY AUTHORITY */}
            <article className="lens2-layer lens2-layer--after" aria-label="Day 180: Category Authority">
              <div className="lens2-banner lens2-banner--gold">
                <BannerStack className="lens2-pm-banner" />
                <span className="lens2-badge lens2-badge--gold">
                  <Sparkles size={11} aria-hidden="true" />
                  <span className="lens2-desk-only">Day 180 · Category Authority</span>
                  <span className="lens2-mob-only">Day 180 · Authority</span>
                </span>
              </div>

              <div className="lens2-body">
                <div className="lens2-top-row">
                  <div className="lens2-avatar lens2-avatar--gold" aria-hidden="true">
                    <PhotoStack className="lens2-pm-photo" />
                  </div>
                  <div className="lens2-status lens2-status--gold">
                    <TrendingUp size={13} aria-hidden="true" />
                    <span className="lens2-desk-only">1M+ Organic Reach</span>
                    <span className="lens2-mob-only">1M+ Reach</span>
                  </div>
                </div>

                <div className="lens2-id">
                  <div className="lens2-name-row">
                    <h3 className="lens2-name">Senior Tax &amp; Finance Partner</h3>
                    <BadgeCheck size={17} className="lens2-verified" aria-hidden="true" />
                  </div>
                  <p className="lens2-headline lens2-headline--gold">
                    <span className="lens2-desk-only">
                      Cross-Border Tax &amp; Transfer Pricing Advisor · Writing on regulatory shifts, capital preservation &amp; CFO strategy across India, UAE &amp; Europe
                    </span>
                    <span className="lens2-mob-only">
                      Cross-Border Tax &amp; CFO Strategy · India, UAE &amp; Europe
                    </span>
                  </p>
                </div>

                <dl className="lens2-kpis lens2-kpis--gold">
                  <div className="lens2-kpi">
                    <dt>Audience</dt>
                    <dd>
                      <span className="lens2-desk-only">13,400 followers</span>
                      <span className="lens2-mob-only">13.4K</span>
                    </dd>
                  </div>
                  <div className="lens2-kpi">
                    <dt>
                      <span className="lens2-desk-only">90-Day Reach</span>
                      <span className="lens2-mob-only">90d Reach</span>
                    </dt>
                    <dd>
                      <span className="lens2-desk-only">470K+ impressions</span>
                      <span className="lens2-mob-only">470K+</span>
                    </dd>
                  </div>
                  <div className="lens2-kpi">
                    <dt>
                      <span className="lens2-desk-only">Inbound Pipeline</span>
                      <span className="lens2-mob-only">Inbound</span>
                    </dt>
                    <dd>
                      <span className="lens2-desk-only">8–9 calls / qtr</span>
                      <span className="lens2-mob-only">8–9 / qtr</span>
                    </dd>
                  </div>
                </dl>

                <div className="lens2-panels">
                  <div className="lens2-panel lens2-panel--gold lens2-panel--quote">
                    <div className="lens2-panel__head">
                      <span className="lens2-panel__label">Featured Thought Leadership</span>
                      <span className="lens2-panel__pill">51K+ reach</span>
                    </div>
                    <p className="lens2-quote">
                      &ldquo;Most cross-border restructuring fails long before the filing deadline — usually in the six lines of intercompany wording nobody questioned.&rdquo;
                    </p>
                    <div className="lens2-post-meta">
                      <span>418 reactions</span>
                      <span>64 peer comments</span>
                      <span>
                        <MessageSquare size={12} aria-hidden="true" /> 3 CFO DMs
                      </span>
                    </div>
                  </div>

                  <div className="lens2-panel lens2-panel--gold lens2-panel--chart">
                    <div className="lens2-panel__head">
                      <span className="lens2-panel__label">90-Day Impression Curve</span>
                      <span className="lens2-panel__delta">▲ Compounding</span>
                    </div>
                    <svg viewBox="0 0 260 88" fill="none" className="lens2-chart" aria-hidden="true">
                      <defs>
                        <linearGradient id="lens2-area" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#e3a535" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#e3a535" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="lens2-stroke" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#b88420" />
                          <stop offset="55%" stopColor="#e3a535" />
                          <stop offset="100%" stopColor="#fbe3b5" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="24" x2="260" y2="24" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
                      <line x1="0" y1="56" x2="260" y2="56" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 5" />
                      <path
                        d="M4 76 C 36 74, 58 68, 86 62 C 118 55, 138 36, 170 32 C 202 28, 224 14, 256 8 L 256 86 L 4 86 Z"
                        fill="url(#lens2-area)"
                      />
                      <path
                        d="M4 76 C 36 74, 58 68, 86 62 C 118 55, 138 36, 170 32 C 202 28, 224 14, 256 8"
                        stroke="url(#lens2-stroke)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <circle cx="256" cy="8" r="4" fill="#fbe3b5" />
                      <circle cx="256" cy="8" r="10" fill="#e3a535" fillOpacity="0.22" />
                    </svg>
                    <div className="lens2-chart-axis">
                      <span>Day 1</span>
                      <span>Day 90</span>
                      <span>Day 180</span>
                    </div>
                    <div className="lens2-mob-foot lens2-mob-foot--gold">
                      <span>51K+ top post</span>
                      <span>·</span>
                      <span>3 inbound CFO DMs</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* LEFT LAYER: DAY 0 · INVISIBLE EXPERT */}
            <article className="lens2-layer lens2-layer--before" aria-label="Day 0: Invisible Expert">
              <div className="lens2-banner lens2-banner--muted">
                <BannerStack at={0} className="lens2-pm-banner" />
                <span className="lens2-badge lens2-badge--muted">
                  <span className="lens2-desk-only">Day 0 · Invisible Expert</span>
                  <span className="lens2-mob-only">Day 0 · Invisible</span>
                </span>
              </div>

              <div className="lens2-body">
                <div className="lens2-top-row">
                  <div className="lens2-avatar lens2-avatar--muted" aria-hidden="true">
                    <PhotoStack at={0} className="lens2-pm-photo" />
                  </div>
                  <div className="lens2-status lens2-status--muted">
                    <span className="lens2-desk-only">0 Recent Posts</span>
                    <span className="lens2-mob-only">0 Posts</span>
                  </div>
                </div>

                <div className="lens2-id">
                  <div className="lens2-name-row">
                    <h3 className="lens2-name lens2-name--muted">Senior Tax &amp; Finance Partner</h3>
                  </div>
                  <p className="lens2-headline lens2-headline--muted">
                    Partner at Advisory Practice · Chartered Accountant
                  </p>
                </div>

                <dl className="lens2-kpis lens2-kpis--muted">
                  <div className="lens2-kpi">
                    <dt>Audience</dt>
                    <dd>
                      <span className="lens2-desk-only">412 connections</span>
                      <span className="lens2-mob-only">412</span>
                    </dd>
                  </div>
                  <div className="lens2-kpi">
                    <dt>
                      <span className="lens2-desk-only">90-Day Reach</span>
                      <span className="lens2-mob-only">90d Reach</span>
                    </dt>
                    <dd>
                      <span className="lens2-desk-only">No activity</span>
                      <span className="lens2-mob-only">0</span>
                    </dd>
                  </div>
                  <div className="lens2-kpi">
                    <dt>
                      <span className="lens2-desk-only">Inbound Pipeline</span>
                      <span className="lens2-mob-only">Inbound</span>
                    </dt>
                    <dd>
                      <span className="lens2-desk-only">0 enquiries</span>
                      <span className="lens2-mob-only">0</span>
                    </dd>
                  </div>
                </dl>

                <div className="lens2-panels">
                  <div className="lens2-panel lens2-panel--muted lens2-panel--quote">
                    <div className="lens2-panel__head">
                      <span className="lens2-panel__label">Recent Activity</span>
                      <span className="lens2-panel__pill lens2-panel__pill--muted">0 posts</span>
                    </div>
                    <p className="lens2-quote lens2-quote--muted">
                      No original posts published in the past 90 days. Prospects researching the firm see only a static resume and an old reposted press release.
                    </p>
                    <div className="lens2-post-meta lens2-post-meta--muted">
                      <span>0 reactions</span>
                      <span>0 peer comments</span>
                      <span>0 inbound DMs</span>
                    </div>
                  </div>

                  <div className="lens2-panel lens2-panel--muted lens2-panel--chart">
                    <div className="lens2-panel__head">
                      <span className="lens2-panel__label">90-Day Impression Curve</span>
                      <span className="lens2-panel__delta lens2-panel__delta--muted">Flat</span>
                    </div>
                    <svg viewBox="0 0 260 88" fill="none" className="lens2-chart" aria-hidden="true">
                      <line x1="0" y1="24" x2="260" y2="24" stroke="rgba(255,255,255,0.04)" strokeDasharray="3 5" />
                      <line x1="0" y1="56" x2="260" y2="56" stroke="rgba(255,255,255,0.04)" strokeDasharray="3 5" />
                      <path
                        d="M4 78 L 88 78 L 146 76 L 210 78 L 256 78"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1.8"
                        strokeDasharray="4 4"
                      />
                      <circle cx="256" cy="78" r="3" fill="rgba(255,255,255,0.26)" />
                    </svg>
                    <div className="lens2-chart-axis lens2-chart-axis--muted">
                      <span>Day 1</span>
                      <span>Day 90</span>
                      <span>Unindexed</span>
                    </div>
                    <div className="lens2-mob-foot lens2-mob-foot--muted">
                      <span>0 recent posts</span>
                      <span>·</span>
                      <span>0 inbound DMs</span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* DRAGGABLE VERTICAL GOLD HAIRLINE HANDLE (FULL 0%–100% TRAVEL) */}
          <div
            className="lens2-divider"
            role="slider"
            tabIndex={0}
            aria-label="Compare Day 0 and Day 180 executive LinkedIn profile"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={afterVisibility}
            aria-valuetext={`${afterVisibility}% Category Authority visible`}
            onKeyDown={onKeyDown}
          >
            <span className="lens2-divider__line" aria-hidden="true" />
            <span className="lens2-divider__knob" aria-hidden="true">
              <MoveHorizontal size={16} />
            </span>
          </div>
        </motion.div>

        <motion.div
          className="lens2-action-row"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
        >
          <a href="#180-days" className="lens2-cta">
            See the full 180-day transformation
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}