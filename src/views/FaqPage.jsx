import { memo, useEffect, useRef, useState } from 'react';
import CopyButton from '../components/CopyButton';
import CallButton from '../components/CallButton.jsx';
import { enabled } from '../lib/motion';

const FAQS = [
  [
    '01',
    'How much time do I need to invest every week?',
    'About 30 minutes/ week. The engagement begins with a single 60–90 minute positioning session. After that, brief weekly conversations and batched approvals keep your commitment tightly bounded.',
  ],
  [
    '02',
    'How can a team of young writers represent the voice of senior executives?',
    'We begin by learning your language, experiences, opinions, and professional context. Led by a Chartered Accountant, our team builds a dedicated voice guide through structured conversations, domain research, and iterative editing so drafts hold up in front of your peers.',
  ],
  [
    '03',
    'Do you research content on my behalf, or is it completely based on interviews?',
    'Both. A content programme combines your weekly interviews with independent research, regulatory developments, and sector shifts — translating timely themes into your point of view without adding prep work to your calendar.',
  ],
  [
    '04',
    'How do you make sure the content sounds like me?',
    'We study your existing writing, interview transcripts, preferred vocabulary, and opinions. Drafts arrive in batches for you to edit, approve, or veto so the voice sharpens with every cycle — and nothing publishes without your sign-off.',
  ],
  [
    '05',
    'Do you manage comments and LinkedIn engagement?',
    'Yes. Engagement support can include identifying relevant peer conversations, preparing thoughtful responses in your voice, and maintaining a consistent executive presence beyond publishing.',
  ],
  [
    '06',
    'Is ghostwriting confidential?',
    'Confidentiality is foundational to how we work. Client identities, internal material, and working arrangements are never disclosed publicly unless explicit permission has been provided.',
  ],
  [
    '07',
    'How do you measure performance?',
    'Performance is reviewed across agreed reporting periods using impressions, out-of-network reach, audience relevance, follower growth, profile activity, and inbound conversations with peers and prospective clients.',
  ],
];

const CLOSE_MS = 430;

function FaqItem({ num, q, a, defaultOpen }) {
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
    <details
      ref={ref}
      className={'hc-faq__item' + (closing ? ' is-closing' : '')}
      name="faq-page-group"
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
  );
}

function FaqPage() {
  return (
    <section className="section hc-faq faq-page" aria-labelledby="faq-page-h">
      <div className="wrap">
        <div className="hc-faq__grid">
          <div className="hc-faq__aside">
            <div className="hc-faq__head">
              <span className="eyebrow">Frequently asked questions</span>
              <h1 id="faq-page-h" className="faq-page__title">
                Questions partners ask. <em>Before the first call.</em>
              </h1>
            </div>
            <p className="hc-faq__sub">
              Confidential, compliance-aware, and built around 30 minutes/ week. Nothing publishes without your explicit sign-off.
            </p>
            <div className="cluster" style={{ '--gap': '.75rem' }}>
              <CallButton className="callbtn--gold">
                Get a free LinkedIn profile audit
              </CallButton>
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
          </div>

          <div className="hc-faq__list">
            {FAQS.map(([num, q, a], i) => (
              <FaqItem key={num} num={num} q={q} a={a} defaultOpen={i === 0} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(FaqPage);