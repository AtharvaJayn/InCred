import { memo } from 'react';
import {
  UserRound, Send, ThumbsUp, MessageCircle, Layers, Reply, MessageSquareText, Handshake, Mail, Phone, Users, Mic,
  CalendarDays, Sun, Moon, TrendingUp, TrendingDown, UserPlus, Link2, Ticket, Star,
} from 'lucide-react';
import { NOTES, ENDING, ACTS, DATA as F } from './timeline';
import CallButton from '../../../components/CallButton';
import { PhotoStack, BannerStack } from '../../../components/ProfileMedia';

// ORBIT · 180, the HTML layer over the 3D scene. Everything is rendered once, here; overlay.js then moves it with
// scroll (classes, text and a few CSS variables), so scrolling never re-renders React.
// Without the scroll scene (no .is-live on the section) the same markup reads as a plain page: the milestones as a
// timeline, the phases as a list, then the two futures. See orbit-180.css.

// Development only: overlay-motion.js keeps hold of the elements rendered here. A hot update can re-create some of
// them, and the scroll code would go on moving the old, detached copies, so the page looks stuck halfway (the day-0
// card left under the dip, counters frozen). Reload the whole page instead. Production builds drop this.
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload());

const ICONS = {
  profile: UserRound, post: Send, reaction: ThumbsUp, comment: MessageCircle, series: Layers, reply: Reply,
  message: MessageSquareText, handshake: Handshake, mail: Mail, phone: Phone, community: Users, stage: Mic,
  event: CalendarDays,
  // the home page's notification icons (lib/first180Story.js)
  like: ThumbsUp, up: TrendingUp, down: TrendingDown, follow: UserPlus, msg: MessageSquareText, link: Link2,
  call: Phone, group: Users, mic: Mic, ticket: Ticket, star: Star,
};
const MONTHS = [1, 2, 3, 4, 5, 6];
const P = F.PROFILE;
// The rebuilt headline types in after the old one; only the new part is typed (overlay.js reveals it by day).
const TYPED = P.headlineAfter.indexOf(P.headlineBefore) === 0 ? P.headlineAfter.slice(P.headlineBefore.length) : P.headlineAfter;
const KEEP = TYPED === P.headlineAfter ? '' : P.headlineBefore;

function Icon({ kind }) {
  const C = ICONS[kind] || UserRound;
  return <C size={18} strokeWidth={1.75} aria-hidden="true" focusable="false" />;
}

// One of the two ending cards: day 0 or day 180, the same rows as the home page's "side by side".
function Side({ f, kind, which }) {
  const [followers, impressions, ...rest] = ENDING.rows;
  return (
    <article className={'orb-future orb-future--' + kind} aria-labelledby={'orb-fut-' + kind}>
      <p className="orb-future__label" id={'orb-fut-' + kind}>{f.label}</p>
      <div className="orb-future__who">
        <span className="orb-avatar" aria-hidden="true"><PhotoStack at={which === 'before' ? 0 : undefined} /></span>
        <div>
          <p className="orb-future__name">{P.name}</p>
          <p className="orb-future__headline">{f.headline}</p>
        </div>
      </div>
      <dl className="orb-future__stats">
        <div><dt>{followers.label}</dt><dd>{followers[which]}</dd></div>
        <div><dt>{impressions.label}</dt><dd>{impressions[which]}</dd></div>
      </dl>
      <ul className="orb-future__rows">{rest.map((r) => <li key={r.label}><b>{r.label}:</b> {r[which]}</li>)}</ul>
    </article>
  );
}

function OrbitOverlay({ theme, onToggleTheme, onJump }) {
  const dark = theme !== 'light';
  return (
    <div className="orb-ui">
      {/* ---------- top bar ---------- */}
      <div className="orb-top">
        <div className="orb-when" aria-hidden="true">
          <p className="orb-day"><span className="orb-day__word">Day</span>{' '}<span data-o="day">0</span><span className="orb-day__of"> of 180</span></p>
          <p className="orb-act"><span className="orb-act__title" data-o="act-title">{ACTS[0].title}</span><span className="orb-act__line" data-o="act-line">{ACTS[0].line}</span></p>
        </div>
        {/* "keep scrolling": in the top bar, centred between the day and the counters; a click moves on by most of a screen. Hidden at the ending. */}
        <button type="button" className="orb-more" onClick={() => window.scrollBy({ top: Math.round(window.innerHeight * 0.9), behavior: 'smooth' })}>
          <span>Keep scrolling</span>
          <svg className="orb-more__arrow" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <div className="orb-chip" aria-hidden="true">
          <BannerStack className="orb-chip__banner" />
          <span className="orb-avatar orb-avatar--sm" aria-hidden="true"><PhotoStack /></span>
          <span className="orb-chip__text"><span className="orb-chip__name">{P.name}</span><span className="orb-chip__headline">{P.headlineAfter}</span></span>
        </div>
        <dl className="orb-stats" aria-hidden="true">
          <div><dt>Followers</dt><dd data-o="followers">1,000</dd></div>
          <div><dt>Impressions</dt><dd data-o="impressions">0</dd></div>
        </dl>
        <span className="orb-tag" aria-hidden="true">{F.COPY.illustrative}</span>
        <button type="button" className="orb-toggle" onClick={onToggleTheme} aria-pressed={!dark}
          aria-label={dark ? 'Switch to light' : 'Switch to dark'} title={dark ? 'Switch to light' : 'Switch to dark'}>
          {dark ? <Sun size={18} strokeWidth={1.75} aria-hidden="true" /> : <Moon size={18} strokeWidth={1.75} aria-hidden="true" />}
        </button>
      </div>

      {/* ---------- act 1: the profile, rebuilt over the sphere ---------- */}
      <div className="orb-hero" aria-hidden="true">
        <div className="orb-profile orb-glass">
          <div className="orb-profile__banner"><BannerStack at={0} /></div>
          <div className="orb-profile__body">
            <span className="orb-avatar orb-profile__avatar" aria-hidden="true"><PhotoStack at={0} /></span>
            <p className="orb-profile__name">{P.name}</p>
            <p className="orb-profile__headline">
              {KEEP ? <span className="orb-profile__keep">{KEEP}</span> : <span className="orb-profile__old">{P.headlineBefore}</span>}
              <span className="orb-profile__typed" data-o="typed" />
              <span className="orb-caret" />
            </p>
            <p className="orb-profile__about">
              <span className="orb-profile__about-before">{P.aboutBefore}</span>
              <span className="orb-profile__about-after">{P.aboutAfter}</span>
            </p>
          </div>
        </div>
        <p className="orb-today">This is you on LinkedIn <em>today.</em></p>
      </div>

      {/* ---------- the dip ---------- */}
      {/* REMOVED (7 Nov 2026), see HIDDEN_SECTIONS.md: the dip's big message over the sphere. To bring it back, uncomment.
      <div className="orb-dip">
        <p className="orb-dip__kicker">Days {F.DIP.from}–{F.DIP.to}: {F.DIP.label.toLowerCase()}</p>
        <p className="orb-dip__line">Most people stop posting here. <em>We don’t.</em></p>
        <p className="orb-dip__text">{F.DIP.text.split('. This')[0]}.</p>
      </div>
      */}

      {/* ---------- notifications: the progress ---------- */}
      <section className="orb-feed" aria-labelledby="orb-feed-h">
        <header className="orb-feed__head">
          <h3 className="orb-feed__h" id="orb-feed-h">
            <span className="orb-feed__h-live">Notifications</span>
            <span className="orb-feed__h-static">What arrives, <em>day by day</em></span>
          </h3>
          <span className="orb-feed__count" aria-hidden="true"><span data-o="count">0</span> new</span>
        </header>
        <ol className="orb-notes">
          {NOTES.map((n) => (
            <li className={'orb-note orb-glass' + (n.hero ? ' orb-note--hero' : '')} key={n.id} data-kind={n.kind}>
              <span className="orb-note__icon"><Icon kind={n.kind} /></span>
              <div className="orb-note__text">
                <p className="orb-note__title">{n.title}</p>
                <p className="orb-note__body">{n.body}</p>
              </div>
              <span className="orb-note__time" data-o-time aria-hidden="true">now</span>
              <span className="orb-note__day">Day {Math.floor(n.day)}</span>
            </li>
          ))}
        </ol>
        <p className="orb-pile" aria-hidden="true">+<span data-o="pile">0</span> earlier</p>
        <div className="orb-rail" aria-hidden="true">
          <span className="orb-rail__dots">{NOTES.map((n) => <span className="orb-rail__dot" key={n.id} />)}</span>
          <span className="orb-rail__label"><b data-o="milestones">0</b> of {NOTES.length} milestones</span>
        </div>
      </section>

      {/* ---------- what's happening this phase ---------- */}
      <section className="orb-phase" aria-label="Month by month">
        <h3 className="orb-phase__h">Month by month, <em>and what we do</em></h3>
        <ol className="orb-phase__list">
          {F.PHASES.map((p, i) => (
            <li className={'orb-phase__item' + (i === 0 ? ' is-on' : '')} key={p.title}>
              <p className="orb-phase__meta">
                <span className="orb-phase__n">Phase {i + 1} of {F.PHASES.length}</span>
                <span className="orb-phase__days">Days {p.from}–{p.to}</span>
              </p>
              <h4 className="orb-phase__title">{p.title}</h4>
              <div className="orb-phase__cols">
                <div className="orb-phase__col">
                  <p className="orb-phase__col-h">What you’ll see</p>
                  <ul>{p.see.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
                <div className="orb-phase__col">
                  <p className="orb-phase__col-h">What we do{p.tier ? <span className="orb-tier">{F.COPY.tiers[p.tier]}</span> : null}</p>
                  <ul>{p.do.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <nav className="orb-months" aria-label="Jump to a month">
          {MONTHS.map((m) => (
            <button type="button" className="orb-month" key={m} onClick={() => onJump && onJump((m - 1) * 30 + (m === 1 ? 1 : 2))}
              aria-label={'Jump to month ' + m}>
              <span className="orb-month__long">Month </span>{m}
            </button>
          ))}
        </nav>
      </section>

      {/* ---------- finale: day 0 and day 180, side by side (as on the home page) ---------- */}
      <section className="orb-finale" aria-labelledby="orb-fin-h">
        <div className="orb-finale__head">
          <p className="orb-finale__kicker">Day 180</p>
          <h3 className="orb-finale__h" id="orb-fin-h">Day 0 and day 180, <em>side by side.</em></h3>
        </div>
        <div className="orb-futures">
          <Side f={ENDING.before} kind="stopped" which="before" />
          <Side f={ENDING.after} kind="kept" which="after" />
        </div>
        <div className="orb-finale__cta">
          <CallButton tone="light" className="orb-callwide">Book a call</CallButton>
          <p className="orb-finale__note">{ENDING.disclaimer}</p>
        </div>
      </section>

      <p className="orb-sr" aria-live="polite" data-o="announce" />
    </div>
  );
}

export default memo(OrbitOverlay);
