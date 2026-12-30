import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import ObsidianParticles from '../sections/home/ObsidianParticles';
import { BOOKING_URL } from '../lib/links';
import '../styles/faq-obsidian.css';

const EASE = [0.22, 1, 0.36, 1];
const CLEAN_BOOKING_URL = (
  BOOKING_URL || 'https://calendly.com/dishaatolia1211/30min'
).split('?')[0];

const FAQ_ITEMS = [
  {
    number: '01',
    shortLabel: 'Voice',
    label: 'Executive voice',
    question:
      'How can a team of young writers represent the voice of senior executives?',
    answer:
      'We begin by learning your language, experiences, opinions, and commercial context. Led by a Chartered Accountant, we build a dedicated voice guide through structured conversations, domain research, and iterative editing so every draft holds up in front of your sharpest peers.',
    boxTag: 'Voice Architecture',
    boxHighlight: 'Voice Guide',
    boxSub: 'Built before we write a single post.',
    boxRows: [
      ['01.1', 'Language & vocabulary audit'],
      ['01.2', 'Structured executive conversations'],
      ['01.3', 'Iterative editing & tone calibration'],
    ],
  },
  {
    number: '02',
    shortLabel: 'Research',
    label: 'Research & interviews',
    question:
      'Do you research content on my behalf, or is it completely based on interviews?',
    answer:
      'Both. Your content programme combines brief executive interviews with independent sector research, regulatory developments, and market shifts — translating timely themes into your point of view without adding prep work to your calendar.',
    boxTag: 'Content Inputs',
    boxHighlight: 'Hybrid Model',
    boxSub: 'Your lived insight + our editorial research.',
    boxRows: [
      ['02.1', 'Focused executive interviews'],
      ['02.2', 'Independent sector & macro research'],
      ['02.3', 'Timely regulatory & industry commentary'],
    ],
  },
  {
    number: '03',
    shortLabel: 'Tone',
    label: 'Tone authenticity',
    question: 'How do you make sure the content sounds like me?',
    answer:
      'We study your existing writing, interview transcripts, preferred phrasing, and opinions. Drafts arrive in clean review batches for you to edit, approve, or veto so your voice sharpens with every cycle — and nothing publishes without your sign-off.',
    boxTag: 'Authenticity Loop',
    boxHighlight: '100% You',
    boxSub: 'Refined continuously through direct feedback.',
    boxRows: [
      ['03.1', 'Past writing & keynote analysis'],
      ['03.2', 'Preferred phrasing & cadence capture'],
      ['03.3', 'Line-by-line draft refinement'],
    ],
  },
  {
    number: '04',
    shortLabel: 'Engagement',
    label: 'LinkedIn engagement',
    question: 'Do you manage comments and LinkedIn engagement?',
    answer:
      'Yes. Engagement support includes identifying high-value peer conversations, drafting thoughtful executive responses in your voice, and maintaining consistent visibility across your network beyond your own publishing calendar.',
    boxTag: 'Network Presence',
    boxHighlight: 'Active Dialogue',
    boxSub: 'Thoughtful visibility beyond your own posts.',
    boxRows: [
      ['04.1', 'Identifying high-value industry threads'],
      ['04.2', 'Drafting insightful executive replies'],
      ['04.3', 'Approval-first engagement workflow'],
    ],
  },
  {
    number: '05',
    shortLabel: 'Time',
    label: 'Time investment',
    question: 'How much time do I need to invest every week?',
    answer:
      'About 30 minutes/ week. We begin with one 60–90 minute positioning session to capture your voice architecture; after that, short weekly conversations and batched approvals keep your commitment tightly bounded.',
    boxTag: 'Executive Rhythm',
    boxHighlight: '30 mins / wk',
    boxSub: 'Designed around a partner’s calendar.',
    boxRows: [
      ['05.1', 'One initial positioning deep-dive'],
      ['05.2', 'Focused weekly input conversations'],
      ['05.3', 'Streamlined batch draft approvals'],
    ],
  },
  {
    number: '06',
    shortLabel: 'NDA',
    label: 'Confidentiality',
    question: 'Is ghostwriting confidential?',
    answer:
      'Confidentiality is foundational to how we work. Client identities, internal firm context, and working arrangements are never disclosed publicly unless explicit permission has been provided.',
    boxTag: 'Privacy Protocol',
    boxHighlight: 'Strict NDA',
    boxSub: 'You stay in the spotlight, always.',
    boxRows: [
      ['06.1', '100% confidential working arrangement'],
      ['06.2', 'Zero public attribution without consent'],
      ['06.3', 'Full client ownership of every draft'],
    ],
  },
  {
    number: '07',
    shortLabel: 'Metrics',
    label: 'Performance tracking',
    question: 'How do you measure performance?',
    answer:
      'Performance is reviewed across agreed reporting windows using metrics that signal real authority — impressions, out-of-network reach, audience relevance, follower growth, profile activity, and inbound executive conversations.',
    boxTag: 'Reporting Metrics',
    boxHighlight: 'Clear Data',
    boxSub: 'Measured across agreed reporting windows.',
    boxRows: [
      ['07.1', 'Impressions & unique members reached'],
      ['07.2', 'Follower growth & profile activity'],
      ['07.3', 'Relevant peer & client conversations'],
    ],
  },
];

const JOURNEY_STEPS = [
  ['01', 'Hesitation', 'Deep domain mastery, invisible outside referrals.'],
  ['02', 'Positioning', 'A sharp point of view grounded in your real work.'],
  ['03', 'Consistency', 'Weekly presence in your voice, without the time drain.'],
  ['04', 'Influence', 'Inbound trust before the first conversation even starts.'],
];

const SUPPORTING_WORDS =
  'Everything you need to know about how we capture your voice, protect your confidentiality, and turn your expertise into lasting LinkedIn credibility.'.split(
    ' '
  );

const MOBILE_CARD_VARIANTS = {
  enter: (dir) => ({
    x: dir > 0 ? 44 : -44,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: EASE },
  },
  exit: (dir) => ({
    x: dir > 0 ? -44 : 44,
    opacity: 0,
    scale: 0.985,
    transition: { duration: 0.22, ease: EASE },
  }),
};

// Cursor-tracking gold radial highlight on "answered"
function GoldRevealWord({ children }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--gy', `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <span ref={ref} className="fq-gold-word" onPointerMove={onMove}>
      {children}
    </span>
  );
}

/* ==========================================================================
   DESKTOP (>= 1024px): STICKY INDEX + SCROLL-DRIVEN STACKING CARDS
   ========================================================================== */
function StackingFaqCard({
  item,
  index,
  total,
  scrollYProgress,
  onBecomeActive,
}) {
  const cardRef = useRef(null);

  const { scrollYProgress: cardScroll } = useScroll({
    target: cardRef,
    offset: ['start 58%', 'end 32%'],
  });

  useMotionValueEvent(cardScroll, 'change', (val) => {
    if (val > 0.05 && val < 0.95) {
      onBecomeActive(index);
    }
  });

  const startScale = index / total;
  const targetScale = 1 - (total - index) * 0.022;
  const scale = useTransform(
    scrollYProgress,
    [startScale, 1],
    [1, Math.max(0.87, targetScale)]
  );

  return (
    <div
      ref={cardRef}
      id={`faq-stack-card-${index}`}
      className="fq-card-slot"
      style={{ '--card-idx': index, zIndex: index + 2 }}
    >
      <motion.article
        className="fq-card"
        style={{ scale, transformOrigin: 'top center' }}
      >
        <div className="fq-card__grid">
          <div className="fq-card__main">
            <div>
              <span className="fq-card__num">{item.number}</span>
              <h2 className="fq-card__q">{item.question}</h2>
              <p className="fq-card__a">{item.answer}</p>
            </div>

            <div className="fq-card__foot">
              <span className="fq-card__badge">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <span className="fq-card__std">Partner standard</span>
            </div>
          </div>

          <div className="fq-box">
            <div>
              <div className="fq-box__top">
                <span className="fq-box__tag">{item.boxTag}</span>
                <span className="fq-box__dot" aria-hidden="true" />
              </div>

              <p className="fq-box__hi">{item.boxHighlight}</p>
              <p className="fq-box__sub">{item.boxSub}</p>
            </div>

            <div className="fq-box__rows">
              {item.boxRows.map(([code, text]) => (
                <div className="fq-box__row" key={code}>
                  <span className="fq-box__code">{code}</span>
                  <span className="fq-box__text">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

function DesktopFaqStack() {
  const stackSectionRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: stackSectionRef,
    offset: ['start start', 'end end'],
  });

  const progressScaleY = useTransform(scrollYProgress, [0, 1], [0.12, 1]);

  const handleBecomeActive = useCallback((idx) => {
    setActiveIndex((prev) => (prev === idx ? prev : idx));
  }, []);

  const scrollToCard = (index) => {
    const el = document.getElementById(`faq-stack-card-${index}`);
    if (!el) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset: -116 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div ref={stackSectionRef} className="fq-split">
      <aside className="fq-aside" aria-label="Question index">
        <div className="fq-index-card">
          <div className="fq-index-head">
            <span>Index</span>
            <span className="fq-index-count">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(FAQ_ITEMS.length).padStart(2, '0')}
            </span>
          </div>

          <div className="fq-index-body">
            <div className="fq-index-track" aria-hidden="true" />
            <motion.div
              className="fq-index-fill"
              style={{ scaleY: progressScaleY }}
              aria-hidden="true"
            />

            <ul className="fq-index-list">
              {FAQ_ITEMS.map((item, idx) => {
                const isActive = activeIndex === idx;
                const isPassed = idx < activeIndex;
                return (
                  <li key={item.number}>
                    <button
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-current={isActive ? 'true' : undefined}
                      className={`fq-index-btn${
                        isActive ? ' is-active' : isPassed ? ' is-passed' : ''
                      }`}
                    >
                      <span className="fq-index-num">{item.number}</span>
                      <span className="fq-index-lbl">{item.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="faq-active-pill"
                          className="fq-index-dot"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>

      <div className="fq-stack">
        {FAQ_ITEMS.map((item, index) => (
          <StackingFaqCard
            key={item.number}
            item={item}
            index={index}
            total={FAQ_ITEMS.length}
            scrollYProgress={scrollYProgress}
            onBecomeActive={handleBecomeActive}
          />
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   MOBILE & TABLET (<= 1023px): TOPIC PILL TABS + SINGLE SWIPEABLE CARD
   ========================================================================== */
function MobileFaqDeck() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const pillStripRef = useRef(null);
  const pillRefs = useRef([]);
  const total = FAQ_ITEMS.length;
  const item = FAQ_ITEMS[activeIdx];

  const goTo = useCallback(
    (nextIdx) => {
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      if (clamped === activeIdx) return;
      setDir(clamped > activeIdx ? 1 : -1);
      setActiveIdx(clamped);
    },
    [activeIdx, total]
  );

  // Smoothly center the active topic pill horizontally without moving vertical scroll
  useEffect(() => {
    const strip = pillStripRef.current;
    const pill = pillRefs.current[activeIdx];
    if (!strip || !pill) return;
    const targetLeft =
      pill.offsetLeft - strip.clientWidth / 2 + pill.clientWidth / 2;
    strip.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeIdx]);

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -52 || info.velocity.x < -360) {
      goTo(activeIdx + 1);
    } else if (info.offset.x > 52 || info.velocity.x > 360) {
      goTo(activeIdx - 1);
    }
  };

  return (
    <div className="fq-mobile-deck">
      {/* Horizontal Topic Pill Tabs */}
      <div
        ref={pillStripRef}
        className="fq-pills"
        role="tablist"
        aria-label="FAQ topics"
      >
        {FAQ_ITEMS.map((entry, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={entry.number}
              ref={(el) => {
                pillRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="fq-mobile-panel"
              onClick={() => goTo(idx)}
              className={`fq-pill${isActive ? ' is-active' : ''}`}
            >
              <span className="fq-pill__num">{entry.number}</span>
              <span>{entry.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Single Swipeable Obsidian-Gold Card */}
      <div className="fq-deck-stage" id="fq-mobile-panel" role="tabpanel">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.article
            key={item.number}
            custom={dir}
            variants={MOBILE_CARD_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="fq-mcard"
          >
            <div className="fq-mcard__top">
              <span className="fq-mcard__topic">
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <span className="fq-mcard__counter">
                {item.number} / {String(total).padStart(2, '0')}
              </span>
            </div>

            <h2 className="fq-mcard__q">{item.question}</h2>
            <p className="fq-mcard__a">{item.answer}</p>

            {/* Compact Obsidian-Gold Summary Vault */}
            <div className="fq-mcard__vault">
              <div className="fq-mcard__vault-head">
                <div>
                  <span className="fq-box__tag">{item.boxTag}</span>
                  <p className="fq-mcard__hi">{item.boxHighlight}</p>
                </div>
                <span className="fq-box__dot" aria-hidden="true" />
              </div>

              <p className="fq-mcard__sub">{item.boxSub}</p>

              <div className="fq-mcard__rows">
                {item.boxRows.map(([code, text]) => (
                  <div className="fq-mcard__row" key={code}>
                    <span className="fq-box__code">{code}</span>
                    <span className="fq-box__text">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Prev / Dots / Next Controls */}
      <div className="fq-deck-controls">
        <button
          type="button"
          className="fq-deck-btn"
          onClick={() => goTo(activeIdx - 1)}
          disabled={activeIdx === 0}
          aria-label="Previous question"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Prev</span>
        </button>

        <div className="fq-deck-dots" aria-hidden="true">
          {FAQ_ITEMS.map((entry, idx) => (
            <button
              key={entry.number}
              type="button"
              tabIndex={-1}
              onClick={() => goTo(idx)}
              className={`fq-deck-dot${idx === activeIdx ? ' is-active' : ''}`}
            />
          ))}
        </div>

        <button
          type="button"
          className="fq-deck-btn"
          onClick={() => goTo(activeIdx + 1)}
          disabled={activeIdx === total - 1}
          aria-label="Next question"
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function FaqContent() {
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const sync = () => setIsCompact(mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', sync);
      else mq.removeListener(sync);
    };
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      if (window.__lenis) window.__lenis.resize();
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isCompact]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="fq-canvas">
        {/* 1. HERO SECTION */}
        <section className="section fq-hero" aria-labelledby="fq-hero-title">
          <div className="wrap">
            <div className="fq-hero__inner">
              <div className="fq-eyebrow-row">
                <motion.span
                  className="fq-eyebrow-line"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, ease: EASE }}
                />
                <motion.p
                  className="fq-eyebrow"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
                >
                  FAQs
                </motion.p>
              </div>

              <h1 id="fq-hero-title" className="fq-hero__title">
                <span className="fq-line-mask">
                  <motion.span
                    className="fq-line-in"
                    initial={{ y: '110%', rotateZ: 1.4, opacity: 0 }}
                    animate={{ y: '0%', rotateZ: 0, opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.16, ease: EASE }}
                  >
                    All your questions,
                  </motion.span>
                </span>

                <span className="fq-line-mask">
                  <motion.span
                    className="fq-line-in"
                    initial={{ y: '110%', rotateZ: 1.4, opacity: 0 }}
                    animate={{ y: '0%', rotateZ: 0, opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.28, ease: EASE }}
                  >
                    <GoldRevealWord>answered</GoldRevealWord> here.
                  </motion.span>
                </span>
              </h1>

              <p className="fq-hero__sub">
                {SUPPORTING_WORDS.map((word, idx) => (
                  <motion.span
                    key={`${word}-${idx}`}
                    className="fq-word"
                    initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{
                      duration: 0.48,
                      delay: 0.42 + idx * 0.025,
                      ease: EASE,
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </p>
            </div>
          </div>
        </section>

        {/* 2. ADAPTIVE FAQ EXPERIENCE: Stacking Cards (Desktop) / Pill Tabs + Swipeable Card (Mobile) */}
        <section
          className="section fq-split-sec"
          aria-label="Frequently asked questions"
        >
          <div className="wrap">
            {isCompact ? <MobileFaqDeck /> : <DesktopFaqStack />}

            {/* 3. POST-FAQ DISCOVERY CALL BANNER */}
            <motion.div
              className="fq-cta-wrap"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <div className="fq-cta">
                <div className="fq-cta__ring" aria-hidden="true" />
                <p className="fq-cta__kicker">
                  <Calendar size={14} aria-hidden="true" />
                  <span>Direct consultation</span>
                </p>

                <h2 className="fq-cta__title">
                  Still have questions?
                  <br />
                  <em>Book a free discovery call.</em>
                </h2>

                <p className="fq-cta__body">
                  Spend 15 minutes with our team to walk through how confidential
                  executive ghostwriting and personal brand management work for
                  you.
                </p>

                <div className="fq-cta__actions">
                  <a
                    href={CLEAN_BOOKING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fq-cta__btn"
                  >
                    <span>Book a free discovery call</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  <a href="#audit" className="fq-cta__alt">
                    Or request a free written audit →
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4. PERSONAL BRAND JOURNEY — CLOSING EDITORIAL SECTION */}
        <section className="section fq-journey" aria-labelledby="fq-journey-h">
          <div className="wrap">
            <motion.div
              className="fq-journey__head"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <p className="fq-eyebrow">The personal brand journey</p>
              <h2 id="fq-journey-h" className="fq-journey__title">
                From expertise to <em>influence.</em>
              </h2>
              <p className="fq-journey__lede">
                Every professional has a story worth sharing. Sometimes, all it
                takes is the right perspective, steady execution, and the
                confidence to begin.
              </p>
            </motion.div>

            <motion.ol
              className="fq-journey__steps"
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, ease: EASE }}
            >
              {JOURNEY_STEPS.map(([num, title, desc]) => (
                <li className="fq-journey__step" key={num}>
                  <span className="fq-journey__num">{num}</span>
                  <h3 className="fq-journey__step-title">{title}</h3>
                  <p className="fq-journey__step-desc">{desc}</p>
                </li>
              ))}
            </motion.ol>

            <motion.div
              className="fq-journey__close"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <p className="fq-journey__statement">
                Your personal brand is not about self-promotion.
              </p>
              <p className="fq-journey__sub">
                It is about making your expertise visible, valuable, and
                remembered.
              </p>
            </motion.div>
          </div>
        </section>
      </div>

      <ObsidianParticles />
    </MotionConfig>
  );
}

function FaqPage() {
  const [active, setActive] = useState(
    () =>
      typeof document !== 'undefined' &&
      (document.body.dataset.view === 'faq' || window.location.hash === '#faq')
  );

  useEffect(() => {
    const onViewChange = (e) => {
      const next = e.detail?.view || document.body.dataset.view;
      setActive(next === 'faq');
    };
    document.addEventListener('viewchange', onViewChange);
    return () => document.removeEventListener('viewchange', onViewChange);
  }, []);

  return active ? <FaqContent /> : null;
}

export default memo(FaqPage);