import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpenCheck, Clock, ShieldCheck, UserCheck } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1];

const PROCESS_CARDS = [
  {
    num: '01',
    tag: 'Executive Cadence',
    title: '30 minutes/ week',
    body: 'One 60–90 minute positioning interview to build your voice architecture, followed by focused weekly conversations engineered around a partner’s calendar.',
    detail: 'Zero content-calendar busywork on your plate.',
    Icon: Clock,
  },
  {
    num: '02',
    tag: 'Domain Fluency',
    title: 'CA-led, domain-native writers',
    body: 'Led by a Chartered Accountant who reads the same regulation, balance sheets, and boardroom trade-offs your clients do — never generalist copywriters.',
    detail: 'Fluency across Tax, Finance, Advisory & Tech.',
    Icon: UserCheck,
  },
  {
    num: '03',
    tag: 'Editorial Rigour',
    title: '100% fact-checked',
    body: 'Every regulatory citation, market benchmark, and technical framing is verified before a draft reaches your desk — zero AI filler, zero engagement-bait templates.',
    detail: 'Written to hold up in front of your sharpest peers.',
    Icon: BookOpenCheck,
  },
  {
    num: '04',
    tag: 'Strict Governance',
    title: 'Nothing publishes without your sign-off',
    body: 'Drafts arrive in clean review batches for you to edit, approve, or veto. Client confidentiality and compliance boundaries are respected by default.',
    detail: 'Full editorial control, discreetly executed.',
    Icon: ShieldCheck,
  },
];

function SpotlightCard({ item, idx, isActive, cardRef }) {
  const { num, tag, title, body, detail, Icon } = item;

  const handlePointerMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <li
      ref={cardRef}
      style={{ '--card-i': idx }}
      className={`sp-card${isActive ? ' is-centered' : ''}`}
      onPointerMove={handlePointerMove}
    >
      <div className="sp-card__inner">
        <div className="sp-card__top">
          <div className="sp-card__id">
            <span className="sp-card__num">{num}</span>
            <span className="sp-card__tag">{tag}</span>
          </div>
          <span className="sp-card__icon" aria-hidden="true">
            <Icon size={16} />
          </span>
        </div>

        <h3 className="sp-card__title">{title}</h3>
        <p className="sp-card__body">{body}</p>

        <div className="sp-card__foot">
          <span className="sp-card__dot" aria-hidden="true" />
          <span>{detail}</span>
        </div>
      </div>
    </li>
  );
}

export default function SpotlightProcess() {
  const gridRef = useRef(null);
  const asideInnerRef = useRef(null);
  const cardRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);

  // Measure unscaled headline & card deck heights so headline + Card 04 release in exact lockstep
  useEffect(() => {
    const gridEl = gridRef.current;
    const innerEl = asideInnerRef.current;
    if (!gridEl || !innerEl) return undefined;

    const measure = () => {
      const titleH = Math.ceil(innerEl.offsetHeight);
      const cardHeights = cardRefs.current.map((el) => (el ? el.offsetHeight : 0));
      const maxCardH = Math.max(224, ...cardHeights);
      // 14px gap below title + 3 * 10px card offsets + maxCardH + 8px lead so headline exits just ahead of the deck
      const stackH = Math.ceil(maxCardH + 52);

      if (titleH > 0) gridEl.style.setProperty('--sp-title-h', `${titleH}px`);
      gridEl.style.setProperty('--sp-stack-h', `${stackH}px`);
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) {
      ro.observe(innerEl);
      cardRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
    }
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Track active card & subtle mobile stacking depth
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return undefined;

    let rafId = 0;

    const updateFocus = () => {
      rafId = 0;
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 800;
      const isMobileStack = vw <= 900;
      const center = vh * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;

      const rects = cardRefs.current.map((el) => (el ? el.getBoundingClientRect() : null));

      cardRefs.current.forEach((el, idx) => {
        const rect = rects[idx];
        if (!el || !rect) return;

        if (isMobileStack) {
          const nextRect = rects[idx + 1];
          let cover = 0;
          if (nextRect) {
            const gap = nextRect.top - rect.top;
            cover = Math.max(0, Math.min(1, 1 - gap / Math.max(120, rect.height)));
          }
          if (cover < 0.65 && bestDist === Infinity) {
            bestIdx = idx;
            bestDist = 0;
          }
          const scale = 1 - cover * 0.04;
          const dim = 1 - cover * 0.34;
          el.style.setProperty('--stack-scale', scale.toFixed(4));
          el.style.setProperty('--stack-dim', dim.toFixed(3));
        } else {
          const cardCenter = rect.top + rect.height * 0.5;
          const dist = Math.abs(cardCenter - center);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = idx;
          }
          el.style.removeProperty('--stack-scale');
          el.style.removeProperty('--stack-dim');
        }
      });

      if (isMobileStack && bestDist === Infinity) {
        bestIdx = PROCESS_CARDS.length - 1;
      }

      setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFocus);
    };

    updateFocus();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section id="process" aria-labelledby="sp-heading" className="section sp-section">
      <div ref={gridRef} className="wrap sp-grid">
        <div className="sp-aside">
          <motion.div
            ref={asideInnerRef}
            className="sp-aside__inner"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <div className="sp-aside__bar">
              <span className="eyebrow">How we work</span>
              <span className="sp-mob-step" aria-hidden="true">
                {String(activeIndex + 1).padStart(2, '0')} / 04
              </span>
            </div>
            <h2 id="sp-heading" className="sp-title">
              Built around your calendar. <em>Grounded in your judgement.</em>
            </h2>

            <ol className="sp-index" aria-hidden="true">
              {PROCESS_CARDS.map((card, idx) => (
                <li
                  key={card.num}
                  className={`sp-index__item${activeIndex === idx ? ' is-active' : ''}`}
                >
                  <span className="sp-index__num">{card.num}</span>
                  <span className="sp-index__label">{card.title}</span>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>

        <ol className="sp-cards">
          {PROCESS_CARDS.map((item, idx) => (
            <SpotlightCard
              key={item.num}
              item={item}
              idx={idx}
              isActive={activeIndex === idx}
              cardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}