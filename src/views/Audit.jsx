import { useEffect, useRef, useState } from 'react';
import CopyButton from '../components/CopyButton';
import { SHEET_ENDPOINT } from '../config';
import { BOOKING_URL } from "../lib/links";
import { track } from "../lib/analytics";

// Audit form: validate, route, show a confirmation. When SHEET_ENDPOINT (src/config.js) is set, the answers are
// also posted to the Google Sheet (google-sheet/apps-script.gs); otherwise nothing is sent and the visitor emails them.
const SENDS = Boolean(SHEET_ENDPOINT);

// Three short steps. Choices are tap-to-pick chips (real radio buttons underneath), and the practice step moves
// on by itself once both answers are in. Role, posting frequency and the two open questions were dropped to keep
// it short; they still go to the sheet as empty columns so its layout doesn't change.
const EMAIL_OK = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const LINKEDIN_OK = (v) => /^(https?:\/\/)?([a-z0-9-]+\.)?linkedin\.com\/(in|company|pub)\/[^\s/?#]+/i.test(v) && !/\s/.test(v);
const TEXT = [
  { key: 'name', label: 'Your name', type: 'text', auto: 'name', err: 'Enter your name.' },
  { key: 'email', label: 'Email', hint: 'Where your audit arrives', type: 'email', auto: 'email', mode: 'email',
    err: 'Enter your email address, for example you@firm.com.', test: EMAIL_OK },
  { key: 'linkedin', label: 'LinkedIn profile', hint: 'linkedin.com/in/your-name', type: 'text', auto: 'url', mode: 'url',
    err: 'Enter the address of your LinkedIn profile, for example linkedin.com/in/your-name.', test: LINKEDIN_OK },
];
const CHOICES = {
  firm: { label: 'Firm type', err: 'Choose your firm type.', options: ['Tax or transfer pricing', 'Audit and assurance',
    'Virtual CFO', 'Corporate finance or M&A', 'Other advisory'] },
  market: { label: 'Primary market', err: 'Choose your primary market.', options: ['India only', 'UAE / GCC', 'UK / Europe', 'US', 'Multiple'] },
  budget: { label: 'Monthly budget', err: 'Choose a monthly budget, or "Haven’t set one".',
    options: ['Under $1,000', '$1,000–2,500', 'Above $2,500', 'Haven’t set one'] },
  time: { label: 'Time you can give each month', err: 'Choose how much time you can give each month.',
    options: ['Under 1 hour', '1–2 hours', 'More than 2 hours'] },
};
// 16 Nov 2026, on request: only the first step is kept. HIDDEN (see HIDDEN_SECTIONS.md #26), was:
//   { name: 'Practice', title: 'Tell us about your practice.', fields: ['firm', 'market'] },
//   { name: 'Fit', title: 'Two quick questions.', note: 'They tell us whether a call would help. The audit is free either way.', fields: ['budget', 'time'] },
// Firm type, market, budget and time now go to the sheet as empty columns (its layout doesn't change), and with
// no budget/market/time answer every request gets the "A call could be useful" confirmation with the booking link.
// The step dots and "Step x of y" only show when there is more than one step.
const STEPS = [
  { name: 'You', title: 'Where should the audit go?', fields: ['name', 'email', 'linkedin'] },
];
const TITLES = { booking: 'A call could be useful', audit: 'A retainer is not the right fit right now. The audit is.' };

const EMPTY = { name: '', email: '', linkedin: '', role: '', firm: '', market: '', freq: '', goal: '', budget: '', time: '', six: '' };

function route(v) {
  const auditOnly = v.budget === 'Under $1,000' || v.market === 'India only' || v.time === 'Under 1 hour';
  return auditOnly ? 'audit' : 'booking';
}

function fieldError(key, v) {
  const val = (v[key] || '').trim();
  const text = TEXT.find((f) => f.key === key);
  if (text) return !val || (text.test && !text.test(val)) ? text.err : '';
  return val ? '' : CHOICES[key].err;
}

function buildSummary(v) {
  return [
    'LinkedIn profile audit request',
    '',
    'Name: ' + v.name.trim(),
    'Email: ' + v.email.trim(),
    'LinkedIn: ' + v.linkedin.trim(),
    'Firm type: ' + v.firm,
    'Primary market: ' + v.market,
    'Monthly budget: ' + v.budget,
    'Time per month: ' + v.time,
  ].filter((line) => !/: $/.test(line)).join('\n');   // 16 Nov 2026: skip the questions that are no longer asked
}

const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="au-tick"><path d="M3.5 8.5l3 3 6-7" /></svg>
);

export default function Audit() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({}); // keyed by field key
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);        // 1 forward, -1 back (picks the slide direction)
  const [kind, setKind] = useState(null);   // null (form) | 'audit' | 'booking'
  const [summary, setSummary] = useState('');
  const [focusTo, setFocusTo] = useState(null); // 'confirm' | 'form' | 'step'
  const [send, setSend] = useState('idle'); // idle | sending | sent | failed
  const [trap, setTrap] = useState('');     // hidden spam-trap field; people never see or fill it
  const wrapRef = useRef(null);
  const titleRef = useRef(null);
  const stepRef = useRef(null);
  const autoRef = useRef(0);

  // Move focus after the confirm/form swap or a step change has been committed.
  useEffect(() => {
    if (focusTo === 'confirm') {
      const title = titleRef.current;
      title.focus();
      if (title.scrollIntoView) title.scrollIntoView();
    } else if (focusTo === 'form' || focusTo === 'step') {
      const box = stepRef.current;
      const first = box && (box.querySelector('input:checked') || box.querySelector('input'));
      if (first) first.focus({ preventScroll: true });
      if (focusTo === 'form' && wrapRef.current.scrollIntoView) wrapRef.current.scrollIntoView();
    }
    if (focusTo) setFocusTo(null);
  }, [focusTo]);
  useEffect(() => () => clearTimeout(autoRef.current), []);

  const stepDone = (i, v = values) => STEPS[i].fields.every((k) => !fieldError(k, v));

  function goTo(i) {
    clearTimeout(autoRef.current);
    setDir(i > step ? 1 : -1);
    setStep(i);
    setFocusTo('step');
  }

  // Check the current step; show its errors and focus the first problem. Returns true when it's complete.
  function checkStep() {
    const next = {};
    STEPS[step].fields.forEach((k) => { const e = fieldError(k, values); if (e) next[k] = e; });
    setErrors(next);
    const bad = Object.keys(next)[0];
    if (bad) {
      const el = document.getElementById('au-' + bad) || document.querySelector('input[name="' + bad + '"]');
      if (el) el.focus();
    }
    return !bad;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (send === 'sending' || !checkStep()) return;
    if (step < STEPS.length - 1) { goTo(step + 1); return; }
    const next = route(values);
    if (SENDS) {
      setSend('sending');
      const body = new URLSearchParams({ route: next === 'audit' ? 'Audit only' : 'Booking link', page: location.href, website: trap });
      Object.keys(values).forEach((k) => body.append(k, values[k].trim()));
      try {
        // Apps Script answers through a redirect without CORS headers, so the reply can't be read: a request
        // that completes counts as sent, a network failure as not sent.
        await fetch(SHEET_ENDPOINT, { method: 'POST', mode: 'no-cors', body });
        setSend('sent');
        track('generate_lead', { form: 'profile_audit' });   // analytics: no answers are sent, only that a request went out
      } catch {
        setSend('failed');
      }
    }
    setSummary(buildSummary(values));
    setKind(next);
    setFocusTo('confirm');
  }

  // Clear a field's error as soon as it is corrected.
  function onText(key) {
    return (e) => {
      const v = e.target.value;
      setValues((s) => ({ ...s, [key]: v }));
      if (errors[key] && v.trim()) setErrors((s) => ({ ...s, [key]: '' }));
    };
  }
  function onPick(key, v) {
    const nextValues = { ...values, [key]: v };
    setValues(nextValues);
    setErrors((s) => ({ ...s, [key]: '' }));
    // The practice step moves on by itself once both answers are in (only on a fresh answer, not a change).
    clearTimeout(autoRef.current);
    if (step === 1 && !stepDone(1) && stepDone(1, nextValues)) {
      autoRef.current = setTimeout(() => { setDir(1); setStep(2); setFocusTo('step'); }, 520);
    }
  }

  function showForm() { setKind(null); setSend('idle'); setStep(0); setFocusTo('form'); }
  const sent = send === 'sent';
  const last = step === STEPS.length - 1;
  const answered = STEPS.reduce((n, s) => n + s.fields.filter((k) => !fieldError(k, values)).length, 0);
  const total = STEPS.reduce((n, s) => n + s.fields.length, 0);

  const textField = (f) => {
    const ok = !fieldError(f.key, values);
    const ids = [f.hint && 'au-' + f.key + '-hint', 'au-' + f.key + '-err'].filter(Boolean).join(' ');
    return (
      <div className={'au-field' + (ok ? ' is-ok' : '')} key={f.key}>
        <label className="au-label" htmlFor={'au-' + f.key}>{f.label}</label>
        <div className="au-inputbox">
          <input className="au-input" id={'au-' + f.key} name={f.key} type={f.type} autoComplete={f.auto} inputMode={f.mode}
            spellCheck={f.mode ? 'false' : undefined} value={values[f.key]} onChange={onText(f.key)} required
            aria-invalid={errors[f.key] ? 'true' : undefined} aria-describedby={ids} />
          <Check />
        </div>
        {f.hint && <p className="au-hint" id={'au-' + f.key + '-hint'}>{f.hint}</p>}
        <p className="au-error" id={'au-' + f.key + '-err'} hidden={!errors[f.key]}>{errors[f.key]}</p>
      </div>
    );
  };
  const chips = (key) => {
    const c = CHOICES[key];
    return (
      <fieldset className="au-chips" key={key} aria-describedby={'au-' + key + '-err'} aria-invalid={errors[key] ? 'true' : undefined}>
        <legend className="au-label">{c.label}</legend>
        <div className="au-chips__row">
          {c.options.map((o, i) => (
            <label className="au-chip" key={o} style={{ '--i': i }}>
              <input type="radio" name={key} value={o} checked={values[key] === o} onChange={() => onPick(key, o)} />
              <span>{o}</span>
            </label>
          ))}
        </div>
        <p className="au-error" id={'au-' + key + '-err'} hidden={!errors[key]}>{errors[key]}</p>
      </fieldset>
    );
  };
  const cur = STEPS[step];

  return (
    <>
    {/* Section A: what you get */}
    <section className="section au-intro" aria-labelledby="au-title">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">Free profile audit</span>
          <h1 id="au-title">A real audit.{" "}<em>Not a sales call in disguise.</em></h1>
          <p className="lede">A written review of your LinkedIn profile, from a chartered accountant. You get it within three working days.</p>
        </div>
        <h2 className="au-sub" id="au-gets-h">What you get</h2>
        <ol className="au-gets" aria-labelledby="au-gets-h">
          <li data-reveal="" style={{ "--reveal-delay": "0.00s" }}>A headline rewrite, as we would publish it</li>
          <li data-reveal="" style={{ "--reveal-delay": "0.08s" }}>A diagnosis of your About section</li>
          <li data-reveal="" style={{ "--reveal-delay": "0.06s" }}>A review of your featured and experience sections for legibility outside India</li>
          <li data-reveal="" style={{ "--reveal-delay": "0.14s" }}>A review of your last 90 days of posts</li>
          <li data-reveal="" style={{ "--reveal-delay": "0.12s" }}>A keyword check against what your buyers search</li>
          <li data-reveal="" style={{ "--reveal-delay": "0.20s" }}>Three post ideas from your own practice</li>
        </ol>
        <p className="au-promise">Within three working days.</p>
      </div>
    </section>
    {/* Sections B + C: the form, then the confirmation */}
    <section className="section au-flow" aria-label="Request the audit">
      <div className="wrap">
        <div id="au-form-wrap" ref={wrapRef} hidden={kind !== null}>
          <form id="audit-form" className="au-form" data-step={step} noValidate onSubmit={onSubmit}
            style={{ '--fill': answered / total }}>
            <div className="au-trap" aria-hidden="true">
              <label htmlFor="au-website">Leave this empty</label>
              <input type="text" id="au-website" name="website" tabIndex="-1" autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
            </div>
            {STEPS.length > 1 && <ol className="au-steps" aria-label="Steps">
              {STEPS.map((s, i) => {
                const done = stepDone(i) && i !== step;
                const reachable = i < step || STEPS.slice(0, i).every((_, j) => stepDone(j));
                return (
                  <li key={s.name} className={'au-steps__item' + (i === step ? ' is-now' : '') + (done ? ' is-done' : '')}>
                    <button type="button" className="au-steps__btn" onClick={() => goTo(i)} disabled={!reachable || i === step}
                      aria-current={i === step ? 'step' : undefined}>
                      <span className="au-steps__dot">{done ? <Check /> : i + 1}</span>
                      <span className="au-steps__name">{s.name}</span>
                    </button>
                  </li>
                );
              })}
            </ol>}
            <div className="au-bar" aria-hidden="true"><span /></div>
            <div className={'au-step au-step--' + (dir > 0 ? 'fwd' : 'back')} key={step} ref={stepRef}>
              <h2 className="au-legend">{cur.title}</h2>
              {cur.note && <p className="au-note">{cur.note}</p>}
              <div className={'au-step__fields au-step__fields--' + step}>
                {cur.fields.map((k) => (CHOICES[k] ? chips(k) : textField(TEXT.find((f) => f.key === k))))}
              </div>
            </div>
            <div className="au-actions">
              {step > 0 && <button type="button" className="au-back" onClick={() => goTo(step - 1)}>Back</button>}
              <button type="submit" className={'btn btn--primary au-go' + (last ? ' au-go--send' : '')} id="au-submit"
                disabled={send === 'sending'} aria-busy={send === 'sending' || undefined}>
                {!last ? 'Next' : !SENDS ? 'Continue' : send === 'sending' ? 'Sending…' : 'Send my audit request'}
              </button>
              {STEPS.length > 1 && <span className="au-count" aria-live="polite">Step {step + 1} of {STEPS.length}</span>}
            </div>
            <p className="au-lead">{SENDS
              ? 'Your answers come straight to us and are used only to prepare your audit.'
              : 'This form does not send anything. The last screen shows you what to email us.'}</p>
          </form>
        </div>
        {/* Confirmation: shown in place of the form after Continue */}
        <div id="au-confirm" className="au-confirm" hidden={kind === null}>
          <div className="au-confirm__head">
            <span className="eyebrow" id="au-confirm-eyebrow">Next step</span>
            <h2 id="au-confirm-title" tabIndex="-1" ref={titleRef} data-booking={TITLES.booking} data-audit={TITLES.audit}>{kind === 'audit' ? TITLES.audit : TITLES.booking}</h2>
          </div>
          {sent ? (
            <div className="au-sent au-sent--ok" role="status"><strong>Your answers have reached us.</strong>{" "}<span>Your written audit arrives at {values.email.trim()} within three working days.</span></div>
          ) : (
            <div className="au-sent" role="note"><strong>{send === 'failed' ? 'We couldn’t send your answers.' : 'Nothing has been sent yet.'}</strong>{" "}<span>{send === 'failed' ? 'Your connection may have dropped. Email your answers to the address below instead, or go back and try again.' : 'This form doesn’t send anything. To get your audit, email your LinkedIn URL to the address below.'}</span></div>
          )}
          <div className="au-variant" id="au-variant-audit" hidden={kind !== 'audit'}>
            <div className="prose">
              <p>Thank you for answering plainly. From what you have told us, a monthly retainer is not the right fit right now, and we would rather say so than book a call that wastes your time.</p>
              <p>The audit is still worth having. It is free, it is a real review of your profile, and you can act on all of it yourself. If your budget, market or available time changes, you are welcome to come back.</p>
            </div>
          </div>
          <div className="au-variant" id="au-variant-booking" hidden={kind !== 'booking'}>
            <div className="prose"><p>From what you have told us, a conversation could be useful. Choose a time that suits you. The link opens in a new tab.</p></div>
            <div className="cluster"><a className="btn btn--primary" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Choose a time</a></div>
            <div className="stack" style={{ "--gap": ".5rem" }}>
              <span className="eyebrow">Booking link</span>
              <div className="copy-field">
                <span className="copy-field__value" id="au-booking-url">{BOOKING_URL}</span>
                {" "}
                <CopyButton target="au-booking-url">Copy</CopyButton>
              </div>
            </div>
          </div>
          {sent ? (
            <div className="cluster"><button type="button" className="btn btn--secondary" onClick={() => { setValues(EMPTY); showForm(); }}>Send another request</button></div>
          ) : (
          <div className="au-email">
            <h3 className="au-sub">Get your audit</h3>
            <div className="stack" style={{ "--gap": ".5rem" }}>
              <span className="eyebrow">Email address</span>
              <div className="copy-field"><span className="copy-field__value" id="au-email">disha.atolia@gmail.com</span>{" "}<CopyButton target="au-email">Copy</CopyButton></div>
            </div>
            <div className="stack" style={{ "--gap": ".5rem" }}>
              <span className="eyebrow" id="au-summary-label">Your answers, to paste into the email</span>
              <pre className="au-summary" id="au-summary" aria-labelledby="au-summary-label">{summary}</pre>
              <div className="cluster" style={{ "--gap": ".75rem" }}>
                <CopyButton target="au-summary" className="btn btn--secondary">Copy answers</CopyButton>
                {" "}
                <button type="button" className="btn btn--secondary" id="au-edit" onClick={showForm}>Edit answers</button>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
    </>
  );
}
