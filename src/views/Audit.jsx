import { memo, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { ArrowUpRight, Check, CheckCircle2, Clock, Loader2, ShieldCheck } from 'lucide-react';
import CopyButton from '../components/CopyButton';
import ObsidianParticles from '../sections/home/ObsidianParticles';
import { SHEET_ENDPOINT } from '../config';
import { BOOKING_URL } from '../lib/links';
import { track } from '../lib/analytics';
import '../styles/audit-obsidian.css';

const EASE = [0.22, 1, 0.36, 1];
const SENDS = Boolean(SHEET_ENDPOINT);
const CLEAN_BOOKING_URL = (BOOKING_URL || 'https://calendly.com/dishaatolia1211/30min').split('?')[0];
const FALLBACK_EMAIL = 'disha.atolia@gmail.com';

const EMAIL_OK = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const LINKEDIN_OK = (v) =>
  /^(https?:\/\/)?([a-z0-9-]+\.)?linkedin\.com\/(in|company|pub)\/[^\s/?#]+/i.test(v) && !/\s/.test(v);

const DELIVERABLES = [
  {
    num: '01',
    title: 'Publish-ready headline rewrite',
    desc: 'Sharpened for the exact clients and referral partners you want in your inbox.',
  },
  {
    num: '02',
    title: 'About & profile diagnosis',
    desc: 'Where high-trust prospects drop off across your About, Featured, and Experience sections.',
  },
  {
    num: '03',
    title: '90-day content & keyword review',
    desc: 'What is earning attention, what is missing, and how you rank for buyer searches.',
  },
  {
    num: '04',
    title: '3 tailored post angles',
    desc: 'Concrete ideas pulled from your own practice — ready to turn into senior-level posts.',
  },
];

const FIELDS = [
  {
    key: 'name',
    label: 'Full name',
    placeholder: 'e.g. Rohan Mehta',
    type: 'text',
    auto: 'name',
    err: 'Enter your full name.',
  },
  {
    key: 'email',
    label: 'Work email',
    placeholder: 'you@firm.com',
    type: 'email',
    auto: 'email',
    mode: 'email',
    err: 'Enter a valid email address (e.g. you@firm.com).',
    test: EMAIL_OK,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn profile URL',
    placeholder: 'linkedin.com/in/your-name',
    type: 'text',
    auto: 'url',
    mode: 'url',
    err: 'Enter your LinkedIn URL (e.g. linkedin.com/in/your-name).',
    test: LINKEDIN_OK,
  },
];

const EMPTY = { name: '', email: '', linkedin: '' };

function fieldError(key, values) {
  const val = (values[key] || '').trim();
  const field = FIELDS.find((f) => f.key === key);
  if (!field) return '';
  return !val || (field.test && !field.test(val)) ? field.err : '';
}

function normalizeLinkedIn(url) {
  const clean = url.trim();
  if (!clean) return '';
  return /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
}

function Audit() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [submittedEmail, setSubmittedEmail] = useState('');
  const confirmRef = useRef(null);

  useEffect(() => {
    document.dispatchEvent(new CustomEvent('viewchange', { detail: { view: 'audit' } }));
    const raf = window.requestAnimationFrame(() => {
      if (window.__lenis) window.__lenis.resize();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (status === 'sent' || status === 'failed') {
      confirmRef.current?.focus();
    }
  }, [status]);

  function onChange(key) {
    return (e) => {
      const next = e.target.value;
      setValues((prev) => ({ ...prev, [key]: next }));
      if (errors[key] && !fieldError(key, { ...values, [key]: next })) {
        setErrors((prev) => ({ ...prev, [key]: '' }));
      }
    };
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (status === 'sending') return;

    const nextErrors = {};
    FIELDS.forEach((f) => {
      const err = fieldError(f.key, values);
      if (err) nextErrors[f.key] = err;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstBad = Object.keys(nextErrors)[0];
      document.getElementById(`au-${firstBad}`)?.focus();
      return;
    }

    if (trap.trim()) {
      setSubmittedEmail(values.email.trim());
      setStatus('sent');
      return;
    }

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      linkedin: normalizeLinkedIn(values.linkedin),
      page: window.location.href,
    };

    setSubmittedEmail(payload.email);

    if (!SENDS) {
      setStatus('failed');
      return;
    }

    setStatus('sending');
    try {
      await fetch(SHEET_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      setStatus('sent');
      track('generate_lead', { form: 'profile_audit' });
    } catch {
      setStatus('failed');
    }
  }

  function resetForm() {
    setValues(EMPTY);
    setErrors({});
    setStatus('idle');
    window.requestAnimationFrame(() => {
      document.getElementById('au-name')?.focus();
    });
  }

  const isDone = status === 'sent' || status === 'failed';
  const fieldStates = FIELDS.map((f) => !fieldError(f.key, values));
  const validCount = fieldStates.filter(Boolean).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="au-canvas">
        <section className="section au-shell" aria-labelledby="au-title">
          <div className="wrap au-split">
            {/* AREA 1: Crisp Headline & Trust Meta */}
            <motion.div
              className="au-head-block"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span className="eyebrow">Free LinkedIn audit</span>
              <h1 id="au-title" className="au-title">
                A real audit. <em>Not a sales pitch.</em>
              </h1>
              <p className="au-lede">
                A written profile review by a Chartered Accountant — built for finance, tax, and advisory leaders who want inbound credibility without guesswork.
              </p>

              <div className="au-meta-strip">
                <span className="au-meta-item">
                  <Clock size={14} aria-hidden="true" />
                  <span>Delivered in 3 working days</span>
                </span>
                <span className="au-meta-dot" aria-hidden="true" />
                <span className="au-meta-item">
                  <ShieldCheck size={14} aria-hidden="true" />
                  <span>100% free · No obligation</span>
                </span>
              </div>
            </motion.div>

            {/* AREA 2: Elevated Obsidian-Glass Form Card (sits right on desktop, directly under hero on mobile) */}
            <motion.div
              className="au-card"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE }}
            >
              {!isDone ? (
                <form id="audit-form" className="au-form" noValidate onSubmit={onSubmit}>
                  {/* 3-segment live gold completion bar */}
                  <div className="au-progress" aria-hidden="true">
                    <div className="au-progress__top">
                      <span className="au-progress__label">Audit brief</span>
                      <span className="au-progress__count">
                        {validCount} of {FIELDS.length} ready
                      </span>
                    </div>
                    <div className="au-progress__segments">
                      {fieldStates.map((done, i) => (
                        <span
                          key={FIELDS[i].key}
                          className={`au-progress__seg${done ? ' is-done' : ''}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="au-form__head">
                    <h2 className="au-form__title">Request your written audit</h2>
                    <p className="au-form__sub">Takes 30 seconds. Sent straight to your inbox.</p>
                  </div>

                  {/* Hidden spam trap */}
                  <div className="au-trap" aria-hidden="true">
                    <label htmlFor="au-website">Leave this empty</label>
                    <input
                      type="text"
                      id="au-website"
                      name="website"
                      tabIndex="-1"
                      autoComplete="off"
                      value={trap}
                      onChange={(e) => setTrap(e.target.value)}
                    />
                  </div>

                  <div className="au-fields">
                    {FIELDS.map((f, idx) => {
                      const valid = fieldStates[idx];
                      const err = errors[f.key];

                      return (
                        <div className={`au-field${valid ? ' is-ok' : ''}${err ? ' is-err' : ''}`} key={f.key}>
                          <label className="au-label" htmlFor={`au-${f.key}`}>
                            {f.label}
                          </label>
                          <div className="au-inputwrap">
                            <input
                              className="au-input"
                              id={`au-${f.key}`}
                              name={f.key}
                              type={f.type}
                              placeholder={f.placeholder}
                              autoComplete={f.auto}
                              inputMode={f.mode}
                              spellCheck={f.mode ? 'false' : undefined}
                              value={values[f.key]}
                              onChange={onChange(f.key)}
                              aria-invalid={err ? 'true' : undefined}
                              aria-describedby={err ? `au-${f.key}-err` : undefined}
                              required
                            />
                            <span className="au-check" aria-hidden="true">
                              <Check size={15} strokeWidth={2.5} />
                            </span>
                          </div>
                          {err && (
                            <p className="au-error" id={`au-${f.key}-err`} role="alert">
                              {err}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    className="au-submit"
                    id="au-submit"
                    disabled={status === 'sending'}
                    aria-busy={status === 'sending' || undefined}
                  >
                    {status === 'sending' ? (
                      <>
                        <Loader2 size={17} className="au-spin" aria-hidden="true" />
                        <span>Sending request…</span>
                      </>
                    ) : (
                      <>
                        <span>Get my free audit</span>
                        <ArrowUpRight size={17} aria-hidden="true" />
                      </>
                    )}
                  </button>

                  <p className="au-privacy">
                    Confidential review. Never shared or added to a mailing list.
                  </p>
                </form>
              ) : (
                <motion.div
                  className="au-confirm"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  {status === 'sent' ? (
                    <>
                      <div className="au-confirm__icon" aria-hidden="true">
                        <CheckCircle2 size={26} />
                      </div>
                      <h2 className="au-confirm__title" tabIndex={-1} ref={confirmRef}>
                        Audit request received.
                      </h2>
                      <p className="au-confirm__body">
                        We’ll send your written LinkedIn review to{' '}
                        <strong>{submittedEmail}</strong> within three working days.
                      </p>

                      <div className="au-confirm__upsell">
                        <p className="au-confirm__upsell-kicker">Optional next step</p>
                        <p className="au-confirm__upsell-text">
                          Prefer to walk through your positioning and profile live?
                        </p>
                        <a
                          className="au-submit"
                          href={CLEAN_BOOKING_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>Book a 15-min call</span>
                          <ArrowUpRight size={17} aria-hidden="true" />
                        </a>
                      </div>

                      <button type="button" className="au-reset" onClick={resetForm}>
                        Submit another profile
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="au-confirm__title" tabIndex={-1} ref={confirmRef}>
                        Couldn’t reach the server.
                      </h2>
                      <p className="au-confirm__body">
                        Your connection may have dropped. Email your LinkedIn profile directly to us or try again.
                      </p>
                      <div className="au-fallback-copy">
                        <span id="au-fallback-email">{FALLBACK_EMAIL}</span>
                        <CopyButton target="au-fallback-email">Copy</CopyButton>
                      </div>
                      <button
                        type="button"
                        className="au-submit"
                        onClick={() => setStatus('idle')}
                      >
                        Try again
                      </button>
                    </>
                  )}
                </motion.div>
              )}
            </motion.div>

            {/* AREA 3: Clean Editorial Hairline Ledger (under headline on desktop, under form on mobile) */}
            <motion.div
              className="au-deliverables"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
            >
              <p className="au-deliverables__label">What your audit covers</p>
              <ol className="au-list">
                {DELIVERABLES.map((item) => (
                  <li className="au-list__item" key={item.num}>
                    <span className="au-list__num">{item.num}</span>
                    <div className="au-list__copy">
                      <h3 className="au-list__title">{item.title}</h3>
                      <p className="au-list__desc">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </motion.div>
          </div>
        </section>
      </div>

      <ObsidianParticles />
    </MotionConfig>
  );
}

export default memo(Audit);