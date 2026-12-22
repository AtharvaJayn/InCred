import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

const METRICS = [
  {
    id: 'impressions',
    label: 'Executive Reach',
    from: 0,
    to: 1,
    format: (v) => (v >= 0.99 ? '1M+' : `${Math.round(v * 999)}K`),
    finalText: '1M+',
    unit: null,
    caption: 'Organic impressions on a single executive positioning programme',
  },
  {
    id: 'followers',
    label: 'Transfer Pricing',
    from: 5,
    to: 13,
    format: (v) => `5K → ${Math.round(v)}K`,
    finalText: '5K → 13K',
    unit: null,
    caption: 'Follower growth in five months without forced personal stories',
  },
  {
    id: 'velocity',
    label: 'Zero-to-Signal',
    from: 0,
    to: 51,
    format: (v) => `${Math.round(v)}K`,
    finalText: '51K',
    unit: null,
    caption: 'Impressions in two weeks from a profile starting with 70 followers',
  },
  {
    id: 'time',
    label: 'Partner Time',
    from: 0,
    to: 30,
    format: (v) => `${Math.round(v)}`,
    finalText: '30',
    unit: 'minutes/ week',
    caption: 'Focused weekly input after your initial positioning interview',
  },
];

export default function CrosshairMetrics() {
  const gridRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setTriggered(true);
      setProgress(1);
      return undefined;
    }

    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setTriggered(true);
      setProgress(1);
      return undefined;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setTriggered(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!triggered || progress >= 1) return undefined;
    const duration = 1250;
    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setProgress(eased);
      if (t < 1) rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [triggered]);

  return (
    <section id="metrics" aria-labelledby="xm-heading" className="section xm-section">
      <div className="wrap">
        <motion.div
          className="xm-head"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span className="eyebrow">Measured in credibility, not vanity</span>
          <h2 id="xm-heading" className="xm-title">
            Signal that compounds across <em>the right rooms.</em>
          </h2>
        </motion.div>

        <motion.dl
          ref={gridRef}
          className={`xm-grid${triggered ? ' is-in' : ''}`}
          initial={{ opacity: 0, y: 30, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <div className="xm-intersection" aria-hidden="true">
            <span className="xm-intersection__glow" />
            <span className="xm-intersection__dot" />
          </div>

          {METRICS.map((m, idx) => {
            const currentVal = m.from + (m.to - m.from) * progress;
            const display = progress >= 1 ? m.finalText : m.format(currentVal);
            return (
              <motion.div
                className="xm-cell"
                key={m.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, delay: 0.08 + idx * 0.08, ease: EASE }}
              >
                <span className="xm-cell__label">{m.label}</span>
                <dt className="xm-cell__value">
                  <span>{display}</span>
                  {m.unit ? <span className="xm-cell__unit"> {m.unit}</span> : null}
                </dt>
                <dd className="xm-cell__desc">{m.caption}</dd>
              </motion.div>
            );
          })}
        </motion.dl>
      </div>
    </section>
  );
}