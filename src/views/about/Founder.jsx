import { motion } from "framer-motion";
// To swap Disha's portrait: save a crisp 4:5 WebP (1000x1250px, ~85% quality)
// into src/assets/about/ and update these two imports.
import CallButton from "../../components/CallButton";
import disha from "../../assets/about/disha.webp";
import dishaPhone from "../../assets/about/disha-phone.webp";

const EASE = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: true, amount: 0.16 };

const STATS = [
  ["CA", "Chartered Accountant by qualification"],
  ["Ex-Amazon", "Corporate finance before building brands"],
  ["8×", "Organic LinkedIn growth in one year"],
  ["100+", "Consistent engagements per post"],
];

const LEDGER_ROWS = [
  {
    num: "01",
    tag: "Finance Native",
    lead: "Chartered Accountant, ex-Amazon finance.",
    body: "You never spend calls explaining tax, audit, or balance sheets—every nuance lands accurately on the first draft.",
  },
  {
    num: "02",
    tag: "Proven on the Feed",
    lead: "8× organic LinkedIn growth in one year.",
    body: "Built 100+ consistent engagements per post on her own profile before ever writing for partners.",
  },
  {
    num: "03",
    tag: "Built for Partners",
    lead: "Zero hours pulled from your practice.",
    body: "Turns real client judgment into compounding visibility for partners across India, the US, and the UAE.",
  },
];

const STANDARDS = [
  {
    num: "01",
    tag: "Audience",
    title: "Relevant",
    body: "Written for the decision-makers you actually want in your inbox—clients, referral partners, and senior talent.",
  },
  {
    num: "02",
    tag: "Accuracy",
    title: "Researched",
    body: "Every technical claim checked and commercial context verified before a single line goes out under your name.",
  },
  {
    num: "03",
    tag: "Consistency",
    title: "Reliable",
    body: "A disciplined weekly rhythm so your market sees your name steadily, not only when you find spare time.",
  },
  {
    num: "04",
    tag: "Voice",
    title: "On your terms",
    body: "Your tone, your comfort level, zero forced personal stories. Nothing publishes without your sign-off.",
  },
];

function handleSpotlight(e) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
  el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
}

export default function Founder() {
  return (
    <>
      {/* 1. Founder Hero + High-Contrast Burnished-Gold Metrics Band */}
      <section className="section ab-hero" aria-labelledby="ab-intro-h">
        <div className="wrap">
          <div className="ab-hero__grid">
            <motion.figure
              className="ab-portrait"
              initial={{ opacity: 0, y: 22, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <div className="ab-portrait__frame">
                <picture>
                  <source media="(max-width: 699px)" srcSet={dishaPhone} type="image/webp" />
                  <img
                    src={disha}
                    alt="Disha Atolia, Founder of Incredible Corporate Communication"
                    width="960"
                    height="1200"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </picture>
                              </div>
            </motion.figure>

            <motion.div
              className="ab-hero__copy"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
            >
              <p className="eyebrow">About the founder</p>
              <h1 id="ab-intro-h" className="ab-hero__title">
                Hi, I’m Disha. I build brands people <em>trust.</em>
              </h1>
              <p className="ab-hero__lede">
                Chartered Accountant and ex-Amazon finance analyst turning complex financial expertise into visible LinkedIn authority for finance and advisory partners.
              </p>
              <p className="ab-hero__pill-wrap">
                <span className="ab-tagline">CA turned personal branding strategist</span>
              </p>
              <div className="ab-hero__ctas">
                <CallButton className="callbtn--gold">Book a call</CallButton>
                <a
                  className="textlink ab-linkedin-link"
                  href="https://www.linkedin.com/in/disha-atolia"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Follow on LinkedIn →
                </a>
              </div>
            </motion.div>
          </div>

          {/* Burnished-Gold Contrast Metrics Band (matches Homepage Metrics contrast break) */}
          <motion.div
            className="ab-metrics"
            aria-label="Founder credentials"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.72, ease: EASE }}
          >
            {STATS.map(([value, label], idx) => (
              <motion.div
                className="ab-metric"
                key={value}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.52, delay: 0.08 + idx * 0.07, ease: EASE }}
              >
                <p className="ab-metric__val">{value}</p>
                <p className="ab-metric__lbl">{label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 2. Her Background — Editorial Split Ledger (zero boxy cards, high legibility) */}
      <section className="section ab-why" aria-labelledby="ab-story-h">
        <div className="wrap ab-ledger-layout">
          <motion.div
            className="ab-head ab-ledger__aside"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <p className="eyebrow">Her background</p>
            <h2 id="ab-story-h">
              From reading balance sheets <em>to writing authority.</em>
            </h2>
            <p className="ab-head__lede">
              Decision-makers rarely engage with credentials alone—they engage with clear judgment from someone they already trust.
            </p>
          </motion.div>

          <ol className="ab-ledger" aria-label="Founder background highlights">
            {LEDGER_ROWS.map((row, idx) => (
              <motion.li
                className="ab-ledger__row"
                key={row.num}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.6, delay: idx * 0.1, ease: EASE }}
              >
                <div className="ab-ledger__meta">
                  <span className="ab-ledger__num">{row.num}</span>
                  <span className="ab-ledger__tag">{row.tag}</span>
                </div>
                <div className="ab-ledger__content">
                  <h3 className="ab-ledger__lead">{row.lead}</h3>
                  <p className="ab-ledger__body">{row.body}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. The Standard — Interactive Spotlight Pillars */}
      <section className="section ab-phil" aria-labelledby="ab-phil-h">
        <div className="wrap">
          <motion.div
            className="ab-head"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <p className="eyebrow">The standard</p>
            <h2 id="ab-phil-h">
              Anyone can write. <em>Very few can build trust.</em>
            </h2>
            <p className="ab-head__lede">
              A CA’s instinct for accuracy, applied to your positioning. Every post we publish is held to four standards.
            </p>
          </motion.div>

          <div className="ab-pillars">
            {STANDARDS.map((item, idx) => (
              <motion.article
                className="ab-pillar"
                key={item.num}
                onPointerMove={handleSpotlight}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE }}
              >
                <div className="ab-pillar__inner">
                  <div className="ab-pillar__top">
                    <span className="ab-pillar__num">{item.num}</span>
                    <span className="ab-pillar__tag">{item.tag}</span>
                  </div>
                  <h3 className="ab-pillar__title">{item.title}</h3>
                  <p className="ab-pillar__body">{item.body}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function FounderClose() {
  return (
    <section className="section ab-close" aria-labelledby="ab-close-h">
      <div className="wrap">
        <motion.div
          className="ab-close__card"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.72, ease: EASE }}
        >
          <p className="eyebrow">Start the conversation</p>
          <h2 id="ab-close-h">
            You focus on your practice. <em>We build the brand.</em>
          </h2>
          <p className="ab-close__lede">
            Be known, not searched. Personal branding works like long-term PR that compounds every week.
          </p>
          <div className="ab-hero__ctas ab-close__ctas">
            <CallButton className="callbtn--gold">Book a call</CallButton>
            <a
              className="textlink ab-linkedin-link"
              href="https://www.linkedin.com/in/disha-atolia"
              target="_blank"
              rel="noopener noreferrer"
            >
              Connect on LinkedIn →
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}