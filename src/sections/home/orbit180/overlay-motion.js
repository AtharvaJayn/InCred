// ORBIT · 180, the overlay's scroll behaviour. Overlay.jsx renders everything once; this moves it.
// update(state) runs on every scroll frame, so every write is diffed (`put`): text and classes change only when
// their value changes, and the few continuous values (profile card, dip, finale) are CSS variables on their own
// element, rounded, so a frame touches as little style as possible.
// The notifications are the progress meter: each one slides in on its day, the newest on top, and older ones
// tuck into a pile behind. Their positions are measured (cards differ in height) and set as transforms.
import { NOTES, ramp, DATA as F } from './timeline';
import { PHOTOS, BANNERS, mediaAt } from '../../../lib/first180Story';

const GAP = 10;          // px between stacked notifications
const PEEK = 7;          // px each piled card shows under the last visible one
const P = F.PROFILE;
const TYPED_LEN = (P.headlineAfter.indexOf(P.headlineBefore) === 0
  ? P.headlineAfter.slice(P.headlineBefore.length) : P.headlineAfter).length;
const TYPED = P.headlineAfter.slice(P.headlineAfter.length - TYPED_LEN);

// "now", "3d", "2w", "3mo": how long ago a notification arrived, in engagement days.
function ago(d) {
  if (d < 1) return 'now';
  if (d < 14) return Math.floor(d) + 'd';
  if (d < 60) return Math.floor(d / 7) + 'w';
  return Math.floor(d / 30) + 'mo';
}
const r3 = (v) => (Math.round(v * 1000) / 1000).toString();

export function createOverlay(sec) {
  const ui = sec.querySelector('.orb-ui');
  const one = (s) => sec.querySelector(s);
  const all = (s) => Array.from(sec.querySelectorAll(s));
  const out = (k) => sec.querySelector(`[data-o="${k}"]`);
  const el = {
    day: out('day'), actTitle: out('act-title'), actLine: out('act-line'),
    followers: out('followers'), impressions: out('impressions'), typed: out('typed'),
    count: out('count'), pile: out('pile'), milestones: out('milestones'), announce: out('announce'),
    hero: one('.orb-hero'), profile: one('.orb-profile'), chip: one('.orb-chip'), dip: one('.orb-dip'),
    box: one('.orb-notes'), feed: one('.orb-feed'), feedHead: one('.orb-feed__head'), rail: one('.orb-rail'),
    pileLine: one('.orb-pile'),
  };
  // the profile's photo and banner change along the timeline (lib/first180Story.js); the ending cards stay fixed
  const photoStacks = all('.orb-profile .pm-photos, .orb-chip .pm-photos');
  const bannerStacks = all('.orb-profile .pm-banners, .orb-chip .pm-banners');
  const notes = all('.orb-note');
  const times = notes.map((n) => n.querySelector('[data-o-time]'));
  const dots = all('.orb-rail__dot');
  const phases = all('.orb-phase__item');
  const months = all('.orb-month');
  const heights = notes.map(() => 0);
  const placed = notes.map(() => '');     // last transform written per note
  const prev = {};
  const put = (k, v, fn) => { if (prev[k] !== v) { prev[k] = v; fn(v); } };
  let timer = 0, spoken = false, count = 0, maxVisible = 3;

  // ---------- notification stack ----------
  function measure() {
    const w = sec.querySelector('.orb-pin');
    maxVisible = w && w.clientWidth >= 900 && w.clientWidth > w.clientHeight ? 3 : 2;
    notes.forEach((n, i) => { heights[i] = n.offsetHeight; });
    layoutNotes(count, true);
  }

  function layoutNotes(c, force) {
    count = c;
    // Room for the stack: the feed column minus its header, pile line and rail (and room for the pile to peek).
    const fs = getComputedStyle(el.feed);
    const gap = parseFloat(fs.rowGap) || 0;
    const avail = (el.feed.clientHeight - el.feedHead.offsetHeight - el.rail.offsetHeight - el.pileLine.offsetHeight - gap * 3 || 400) - PEEK * 2;
    // How many of the newest fit (at least one), up to 3 on wide screens and 2 on tall ones.
    let used = 0, vis = 0;
    for (let r = 0; r < Math.min(c, maxVisible); r++) {
      const h = heights[c - 1 - r];
      if (vis > 0 && used + h > avail) break;
      used += h + GAP; vis++;
    }
    const tops = [];
    let y = 0;
    for (let r = 0; r < vis; r++) { tops.push(y); y += heights[c - 1 - r] + GAP; }
    const lastBottom = vis ? tops[vis - 1] + heights[c - vis] : 0;

    notes.forEach((n, i) => {
      const r = c - 1 - i;                 // 0 = newest
      let t, o, z = 50 - Math.max(r, 0), cls;
      if (r < 0) { t = 'translate3d(0,-18px,0) scale(.96)'; o = '0'; cls = 'future'; }
      else if (r < vis) { t = `translate3d(0,${tops[r]}px,0)`; o = '1'; cls = 'shown'; }
      else {
        const k = Math.min(r - vis, 2) + 1;
        t = `translate3d(0,${lastBottom - heights[i] + k * PEEK}px,0) scale(${1 - k * 0.045})`;
        o = r - vis < 2 ? String(0.7 - (r - vis) * 0.25) : '0';
        cls = 'piled';
      }
      const key = t + o + cls;
      if (!force && placed[i] === key) return;
      placed[i] = key;
      n.style.transform = t;
      n.style.opacity = o;
      n.style.zIndex = z;
      n.classList.toggle('is-future', cls === 'future');
      n.classList.toggle('is-piled', cls === 'piled');
      n.classList.toggle('is-newest', r === 0);
    });
    // The stack box hugs its cards, so the pile line and the milestone rail sit right under the newest ones.
    const piled = c - vis;
    el.box.style.height = (vis ? lastBottom + (piled > 0 ? Math.min(piled, 2) * PEEK : 0) : 0) + 'px';
    el.pile.textContent = Math.max(0, c - vis);
    ui.classList.toggle('has-pile', c - vis > 0);
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => measure()) : null;
  if (ro) { ro.observe(el.box); notes.forEach((n) => ro.observe(n)); }
  // Fonts change card heights; measure again once they are in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure());
  measure();

  // ---------- one frame ----------
  function update(s) {
    const day = s.day;
    put('day', s.dayInt, (v) => { el.day.textContent = v; });
    put('f', s.followersLabel, (v) => { el.followers.textContent = v; });
    put('i', s.impressionsLabel, (v) => { el.impressions.textContent = v; });

    put('act', s.act.id, () => {
      el.actTitle.textContent = s.act.title;
      el.actLine.textContent = s.act.line;
      ui.dataset.act = s.act.id;
      if (spoken) {
        clearTimeout(timer);
        const msg = s.act.id === 'finale' ? 'Day 180: ' + s.act.line : `Day ${s.dayInt}: ${s.act.title}. ${s.act.line}`;
        timer = setTimeout(() => { el.announce.textContent = msg; }, 450);
      }
      spoken = true;
    });

    // Act 1: the profile card is rebuilt over the sphere (days 0–12), then shrinks into the top-bar chip.
    put('card', r3(1 - ramp(day, 10, 13)), (v) => {
      el.hero.style.setProperty('--k', v);
      el.hero.classList.toggle('is-gone', v === '0');
      ui.classList.toggle('has-hero', +v > 0.02);
    });
    put('today', r3(1 - ramp(day, 0.5, 2)), (v) => el.hero.style.setProperty('--t', v));
    put('chip', r3(ramp(day, 11, 13.5)), (v) => {
      el.chip.style.setProperty('--k', v);
      el.chip.classList.toggle('is-on', v !== '0');
    });
    const typed = Math.round(Math.min(1, Math.max(0, (day - 2) / 3)) * TYPED_LEN);
    put('typed', typed, (n) => { el.typed.textContent = TYPED.slice(0, n); el.profile.classList.toggle('is-typing', n > 0); });
    put('caret', day > 1.5 && day < 6.5, (v) => el.profile.classList.toggle('has-caret', v));
    put('rebuilt', s.rebuilt, (v) => el.profile.classList.toggle('is-rebuilt', v));
    put('photo', mediaAt(PHOTOS, day), (k) => photoStacks.forEach((x) => { x.dataset.at = k; }));
    put('banner', mediaAt(BANNERS, day), (k) => bannerStacks.forEach((x) => { x.dataset.at = k; }));

    // The dip's message. Removed from Overlay.jsx on 7 Nov 2026, so this is skipped until it is put back. Its words
    // wait until the profile card above has gone (day 13), so the two never show on top of each other; the scene
    // still dims from day 10 (timeline.js dipAt).
    if (el.dip) put('dip', r3(Math.min(s.dip, ramp(day, 13, 15))), (v) => {
      el.dip.style.setProperty('--k', v);
      el.dip.classList.toggle('is-on', v !== '0');
    });

    // Notifications and the milestone rail.
    put('n', s.notesCount, (c) => {
      layoutNotes(c);
      el.count.textContent = c;
      el.milestones.textContent = c;
      dots.forEach((d, i) => { d.classList.toggle('is-on', i < c); d.classList.toggle('is-latest', i === c - 1); });
      ui.classList.toggle('has-notes', c > 0);
    });
    put('ago', s.dayInt + ':' + s.notesCount, () => {
      notes.forEach((n, i) => {
        if (i >= s.notesCount) return;
        const v = ago(day - NOTES[i].day);
        if (times[i].textContent !== v) times[i].textContent = v;
      });
    });

    // Phase panel and month buttons.
    put('phase', s.phaseIndex, (p) => phases.forEach((x, i) => x.classList.toggle('is-on', i === p)));
    put('month', Math.min(5, Math.floor(day / 30)), (m) => months.forEach((b, i) => {
      b.classList.toggle('is-on', i === m);
      b.classList.toggle('is-past', i < m);
      if (i === m) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    }));

    // Finale: everything else fades, the two futures arrive.
    put('fin', r3(s.finale), (v) => {
      ui.style.setProperty('--fin', v);
      ui.classList.toggle('is-fin', v !== '0');
      ui.classList.toggle('is-fin-ready', +v > 0.55);
    });
  }

  function dispose() {
    clearTimeout(timer);
    if (ro) ro.disconnect();
    notes.forEach((n) => { n.style.transform = ''; n.style.opacity = ''; n.style.zIndex = ''; n.className = n.className.replace(/\s?is-(future|piled|newest)/g, ''); });
    [el.hero, el.chip, el.dip].filter(Boolean).forEach((x) => { x.style.removeProperty('--k'); x.style.removeProperty('--t'); });
    ui.style.removeProperty('--fin');
    el.box.style.height = '';
    ui.classList.remove('is-fin', 'is-fin-ready', 'has-notes', 'has-pile', 'has-hero');
    delete ui.dataset.act;
  }

  return { update, dispose };
}
