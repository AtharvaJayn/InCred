import { motion } from 'framer-motion';
import CallButton from '../../components/CallButton.jsx';

const EASE = [0.22, 1, 0.36, 1];

const AUDIT_ITEMS = [
  'Your headline and About section',
  'Featured work and your last 90 days of posts',
  'A five-minute recorded walkthrough',
];

export default function StartCta() {
  return (
    <section
      className="section photo photo--alt on-photo hc-start"
      id="start"
      aria-labelledby="hc-start-h"
    >
      <div className="wrap">
        <div className="hc-start__body stack" style={{ '--gap': '1.5rem' }}>
          <motion.span
            className="eyebrow hc-start__eyebrow"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            Begin with clarity
          </motion.span>

          <motion.h2
            id="hc-start-h"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.06, ease: EASE }}
          >
            Get a free LinkedIn <em>profile audit.</em>
          </motion.h2>

          <motion.p
            className="lede hc-start__lede"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
          >
            Send your profile. Get a free written audit, yours to keep.
          </motion.p>

          <ul className="hc-start__gets" aria-label="What the audit covers">
            {AUDIT_ITEMS.map((text, idx) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.2 + idx * 0.08, ease: EASE }}
              >
                {text}
              </motion.li>
            ))}
          </ul>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.42, ease: EASE }}
          >
            <CallButton className="callbtn--gold">
              Get your free profile audit
            </CallButton>
          </motion.p>
        </div>
      </div>
    </section>
  );
}