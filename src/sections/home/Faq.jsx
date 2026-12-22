import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import CopyButton from '../../components/CopyButton';
import CallButton from '../../components/CallButton.jsx';
import { enabled } from '../../lib/motion';

const EASE = [0.22, 1, 0.36, 1];

const FAQS = [
[
    '01',
    'How much time do I need to invest every week?',
    'About 30 minutes/ week. The engagement begins with a single 60–90 minute positioning session. After that, brief weekly conversations and batched approvals keep your commitment tightly bounded.',
  ],
  [
    '02',
    'How do you make sure the content sounds like a senior executive — not generic AI?',
    'We start by mapping your professional context, vocabulary, opinions, and past writing into a dedicated voice guide. Every draft is written by a CA-led, domain-native team and refined through your feedback until it reads unmistakably like you.',
  ],
  [
    '03',
    'Do you research topics on my behalf, or is everything based on interviews?',
    'Both. We combine your monthly interviews with independent regulatory, sector, and market research so timely industry shifts are translated into your point of view without adding prep work to your schedule.',
  ],
  [
    '04',
    'Is ghostwriting confidential, and who approves posts before publishing?',
    'Confidentiality is foundational — client identities and working arrangements are never disclosed without explicit permission. Posts arrive in batches for you to edit, approve, or reject. Nothing publishes without your sign-off.',
  ],
  [
    '05',
    'How do you measure performance beyond vanity likes?',
    'Performance is reviewed over agreed reporting periods across impressions, out-of-network reach, audience relevance, follower growth, profile activity, and inbound conversations with peers and prospective clients.',
  ],
];

const CLOSE_MS = 430;

function FaqItem({ num, q, a, defaultOpen, index }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  function onSummaryClick(e) {
    const item = ref.current;
    if (!enabled || !item.open) return;
    e.preventDefault();
    if (closing) return;
    setClosing(true);
    timer.current = setTimeout(() => {
      item.open = false;
      setClosing(false);
    }, CLOSE_MS);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.065, ease: EASE }}
    >
      <details
        ref={ref}
        className={'hc-faq__item' + (closing ? ' is-closing' : '')}
        name="faq"
        open={defaultOpen || undefined}
      >
        <summary className="hc-faq__q" onClick={onSummaryClick}>
          <span className="hc-faq__num">{num}</span>
          <span className="hc-faq__text">{q}</span>
          <span className="hc-faq__icon" aria-hidden="true" />
        </summary>
        <div className="hc-faq__a">
          <div className="hc-faq__a-in">
            <p>{a}</p>
          </div>
        </div>
      </details>
    </motion.div>
  );
}

export default function Faq() {
  return (
    <section className="section hc-faq" id="faq" aria-labelledby="hc-faq-h">
      <div className="wrap">
        <div className="hc-faq__grid">
          <motion.div
            className="hc-faq__aside"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="hc-faq__head">
              <span className="eyebrow">Key questions</span>
              <h2 id="hc-faq-h">
                Questions partners ask. <em>Before the first call.</em>
              </h2>
            </div>
            <p className="hc-faq__sub">
              Confidential, compliance-aware, and built for senior judgement. Nothing publishes without your sign-off.
            </p>
            <div>
              <CallButton className="callbtn--gold">Get a free profile audit</CallButton>
            </div>
            <div className="hc-faq__mail">
              <span className="eyebrow">Direct email</span>
              <div className="copy-field">
                <span className="copy-field__value" id="faq-email">
                  disha.atolia@gmail.com
                </span>{' '}
                <CopyButton target="faq-email">Copy</CopyButton>
              </div>
            </div>
          </motion.div>

          <div className="hc-faq__list">
            {FAQS.map(([num, q, a], i) => (
              <FaqItem
                key={num}
                num={num}
                q={q}
                a={a}
                index={i}
                defaultOpen={i === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}