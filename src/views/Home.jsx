import { memo, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Hero from '../sections/home/Hero';
import ObsidianParticles from '../sections/home/ObsidianParticles';
import PostMarquee from './cases/PostMarquee';
import LinkedInMonogram3D from '../sections/home/LinkedInMonogram3D';
import SpotlightProcess from '../sections/home/SpotlightProcess';
import ExecutiveProfileLens from '../sections/home/ExecutiveProfileLens';
import CrosshairMetrics from '../sections/home/CrosshairMetrics';
import ProofWall from '../sections/proofwall/ProofWall';
import StartCta from '../sections/home/StartCta';

const EASE = [0.22, 1, 0.36, 1];

const SELECTED_CASES = [
  {
    num: '01',
    tag: 'Finance & Advisory',
    metric: '1M+ impressions · 2× followers',
    title: 'From financial expertise to a distinctive point of view.',
    summary:
      'Translated 25+ years of financial leadership into an original content property, doubling followers in two months and driving inbound enquiries.',
    href: '#case-study/finance-leader-personal-brand',
  },
  {
    num: '02',
    tag: 'Transfer Pricing & Tax',
    metric: '5K → 13K followers · 8–9 calls booked',
    title: 'Growing specialist visibility without changing who you are.',
    summary:
      'Built an inbound LinkedIn channel for an introverted tax specialist through research-led industry commentary — zero forced personal stories.',
    href: '#case-study/transfer-pricing-specialist',
  },
  {
    num: '03',
    tag: 'Data-Centre Infrastructure',
    metric: '51K impressions · 1,065 connections',
    title: 'Making a specialist sector impossible to ignore.',
    summary:
      'Took a profile from 3 connections to direct conversations with MDs, CEOs, and data-centre investors within two months.',
    href: '#case-study/saharsh-surana-datacentre',
  },
];

function handleCaseSpotlight(e) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
  el.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
}

// Home: <Hero /> MUST remain a direct child of <main> so the nav observer (`main[data-view="home"] > .hero`) stays intact.
function Home() {
  const casesStageRef = useRef(null);
  const casesHeadInnerRef = useRef(null);
  const caseCardRefs = useRef([]);
  const [activeCase, setActiveCase] = useState(0);

  // Measure unscaled headline & card deck heights so headline + Card 03 release in exact lockstep on mobile
  useEffect(() => {
    const stageEl = casesStageRef.current;
    const headInnerEl = casesHeadInnerRef.current;
    if (!stageEl || !headInnerEl) return undefined;

    const measure = () => {
      const titleH = Math.ceil(headInnerEl.offsetHeight);
      const cardHeights = caseCardRefs.current.map((el) => (el ? el.offsetHeight : 0));
      const maxCardH = Math.max(240, ...cardHeights);
      // 14px gap below title + 2 * 10px card offsets + 24px bottom pad + 6px lead so headline exits just ahead
      const stackH = Math.ceil(maxCardH + 64);

      if (titleH > 0) stageEl.style.setProperty('--cases-title-h', `${titleH}px`);
      stageEl.style.setProperty('--cases-stack-h', `${stackH}px`);
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(headInnerEl);
      caseCardRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
    }
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Track active stacked case card & smooth recession depth on mobile (<= 960px)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return undefined;

    let rafId = 0;

    const updateStack = () => {
      rafId = 0;
      const isMobileStack = (window.innerWidth || 1024) <= 960;
      const rects = caseCardRefs.current.map((el) =>
        el ? el.getBoundingClientRect() : null
      );

      let activeIdx = SELECTED_CASES.length - 1;
      let foundActive = false;

      caseCardRefs.current.forEach((el, idx) => {
        const rect = rects[idx];
        if (!el || !rect) return;

        if (isMobileStack) {
          const nextRect = rects[idx + 1];
          let cover = 0;
          if (nextRect) {
            const gap = nextRect.top - rect.top;
            cover = Math.max(0, Math.min(1, 1 - gap / Math.max(120, rect.height)));
          }
          if (cover < 0.65 && !foundActive) {
            activeIdx = idx;
            foundActive = true;
          }
          const scale = 1 - cover * 0.04;
          const dim = 1 - cover * 0.34;
          el.style.setProperty('--stack-scale', scale.toFixed(4));
          el.style.setProperty('--stack-dim', dim.toFixed(3));
        } else {
          el.style.removeProperty('--stack-scale');
          el.style.removeProperty('--stack-dim');
        }
      });

      if (isMobileStack) {
        setActiveCase((prev) => (prev === activeIdx ? prev : activeIdx));
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateStack);
    };

    updateStack();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      {/* Band 1: Obsidian Hero (Untouched, sits at z-index: 4 above the fixed interactive particles) */}
      <Hero />

      {/* Transparent Floating Stage over the Interactive Gold Particle Field */}
      <MotionConfig reducedMotion="user">
        <div className="ho-canvas">
          <div className="ho-gridlines" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>

          {/* Band 2: Scroll-Scrubbed Obsidian PostMarquee */}
          <PostMarquee />

          {/* Band 3: Pinned Three.js Gold Particle LinkedIn Monogram */}
          <LinkedInMonogram3D />

          {/* Band 4: Sticky Stacking Process */}
          <SpotlightProcess />

          {/* Band 5: Before vs. After 180-Day Executive Profile Lens */}
          <ExecutiveProfileLens />

          {/* Band 6: Architectural 2x2 Crosshair Metrics */}
          <CrosshairMetrics />

          {/* Band 7: Real Screenshots, Real Profiles */}
          <div className="ho-proofwall">
            <ProofWall />
          </div>

          {/* Band 8: Selected Work (Mobile Sticky Stacking Deck / Desktop 3-Column Grid) */}
          <section className="section ho-cases" aria-labelledby="ho-cases-h">
            <div className="wrap">
              <div ref={casesStageRef} className="ho-cases__stage">
                <div className="ho-cases__top">
                  <motion.div
                    ref={casesHeadInnerRef}
                    className="ho-cases__head-inner"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.65, ease: EASE }}
                  >
                    <div className="ho-cases__head">
                      <div className="ho-cases__bar">
                        <span className="eyebrow">Selected work</span>
                        <span className="ho-cases__step" aria-hidden="true">
                          {String(activeCase + 1).padStart(2, '0')} / 03
                        </span>
                      </div>
                      <h2 id="ho-cases-h" className="ho-cases__title">
                        Proof built in high-trust <em>verticals.</em>
                      </h2>
                    </div>

                    <div className="ho-cases__links ho-cases__links--desk">
                      <a className="textlink" href="#case-study">
                        View all case studies →
                      </a>
                      <a className="textlink" href="#180-days">
                        See the 180-day transformation →
                      </a>
                    </div>
                  </motion.div>
                </div>

                <div className="ho-case-grid">
                  {SELECTED_CASES.map((item, idx) => (
                    <a
                      ref={(el) => {
                        caseCardRefs.current[idx] = el;
                      }}
                      style={{ '--case-i': idx }}
                      className="ho-case-card"
                      href={item.href}
                      key={item.href}
                      onPointerMove={handleCaseSpotlight}
                    >
                      <div className="ho-case-card__inner">
                        <div className="ho-case-card__top">
                          <div className="ho-case-card__id">
                            <span className="ho-case-card__num">{item.num}</span>
                            <span className="ho-case-card__tag">{item.tag}</span>
                          </div>
                          <span className="ho-case-card__arrow" aria-hidden="true">
                            <ArrowUpRight size={15} />
                          </span>
                        </div>

                        <p className="ho-case-card__metric">{item.metric}</p>
                        <h3 className="ho-case-card__title">{item.title}</h3>
                        <p className="ho-case-card__summary">{item.summary}</p>
                        <span className="ho-case-card__cta">Read case study →</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Mobile-only navigation pills cleanly below the stacked deck */}
              <div className="ho-cases-mob-links">
                <a className="ho-mob-pill" href="#case-study">
                  View all case studies
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a className="ho-mob-pill ho-mob-pill--gold" href="#180-days">
                  180-day transformation
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* Band 9: Closing Painting CTA */}
          <StartCta />
        </div>
      </MotionConfig>

      {/* Fixed Interactive 3D Gold Particle Field */}
      <ObsidianParticles />
    </>
  );
}

export default memo(Home);            