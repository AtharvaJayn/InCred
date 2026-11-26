// ORBIT · 180 — the one place that turns scroll into the story.
// Every number and word comes from lib/first180Data.js (illustrative figures), so the old section and this one
// always tell the same story. Both the 3D scene and the HTML overlay read from here; neither invents its own timing.
//
// Two values drive everything:
//   day     0..180 (float)  the engagement day
//   finale  0..1            the "two futures" ending, played after day 180
import F0 from '../../../lib/first180Data';
// The words (stages, notifications, headlines) are the home page's, from one shared file (7 Nov 2026).
import { STAGES, NOTES as STORY_NOTES, OLD_HEADLINE, NEW_HEADLINE, PERSON } from '../../../lib/first180Story';

const stageEnd = (i) => (i + 1 < STAGES.length ? STAGES[i + 1].day : 180);
const DIP_STAGE = STAGES.findIndex((x) => x.note);   // "The dip"
// The data the overlay and scene read: the shared figures, with the home page's profile wording, its nine stages
// as the phases, and its dip.
const F = {
  ...F0,
  PROFILE: { ...F0.PROFILE, name: PERSON.name, initials: PERSON.initials, photo: PERSON.photo, headlineBefore: OLD_HEADLINE, headlineAfter: NEW_HEADLINE },
  PHASES: STAGES.map((x, i) => ({ from: x.day, to: stageEnd(i), title: x.title, see: [x.see], do: [x.do], tier: x.tier, note: x.note })),
  DIP: { from: STAGES[DIP_STAGE].day, to: stageEnd(DIP_STAGE), label: STAGES[DIP_STAGE].title, text: STAGES[DIP_STAGE].see, note: STAGES[DIP_STAGE].note },
};
const stageIndexAt = (day) => { let k = 0; STAGES.forEach((x, i) => { if (day >= x.day) k = i; }); return k; };

// ---------- scroll → (day, finale) ----------
// Scroll share per stretch of the story (1 unit ≈ one screen of scrolling). Month 1 holds the rebuild, the spike
// and the dip, so it gets more room. PULLBACK is the hold at day 180 while the camera reveals the whole system.
export const SEGMENTS = [
  { from: 0, to: 30, weight: 1.7 },
  { from: 30, to: 90, weight: 1.3 },
  { from: 90, to: 120, weight: 1.1 },
  { from: 120, to: 180, weight: 1.4 },
];
export const LEAD = 0.35;      // day 0, before anything moves ("This is you on LinkedIn today")
export const PULLBACK = 0.6;   // day 180 held
export const FINALE = 1.0;     // the two futures
export const TAIL = 0.25;      // finale fully shown before the pin releases
export const TOTAL = LEAD + SEGMENTS.reduce((s, x) => s + x.weight, 0) + PULLBACK + FINALE + TAIL;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
/** 0 before a, 1 after b, smooth in between. */
export const ramp = (x, a, b) => smooth((x - a) / (b - a));

/** Scroll progress 0..1 through the pinned track → { day, finale, pull }.
 *  pull: 0..1 during the day-180 hold (camera pull-back). */
export function timeAt(p) {
  let x = clamp(p, 0, 1) * TOTAL - LEAD;
  if (x <= 0) return { day: 0, pull: 0, finale: 0 };
  for (const s of SEGMENTS) {
    if (x <= s.weight) return { day: lerp(s.from, s.to, x / s.weight), pull: 0, finale: 0 };
    x -= s.weight;
  }
  if (x <= PULLBACK) return { day: 180, pull: x / PULLBACK, finale: 0 };
  x -= PULLBACK;
  return { day: 180, pull: 1, finale: clamp(x / FINALE, 0, 1) };
}

/** Inverse of timeAt for a day (used by "jump to month" buttons). */
export function progressAtDay(day) {
  let acc = LEAD;
  for (const s of SEGMENTS) {
    if (day <= s.to) return (acc + s.weight * (day - s.from) / (s.to - s.from)) / TOTAL;
    acc += s.weight;
  }
  return acc / TOTAL;
}
export const progressAtFinale = () => (TOTAL - TAIL - FINALE * 0.05) / TOTAL;

// ---------- the story beats (shared by scene and overlay) ----------
// Days at which things happen. The scene uses these for pulses, impacts, the orbit ring and the ignition;
// the overlay uses them for captions. Keep them in sync with NOTES below.
export const BEATS = {
  rebuild: F.PROFILE.rebuildDay,   // 4  : profile rebuilt (typewriter headline)
  firstPost: 6,                    //      first post goes live, first pulse
  spike: 7,                        //      reach spike
  dipFrom: F.DIP.from,             // 12 : the dip starts — scene dims, particles drift back out
  dipTo: F.DIP.to,                 // 22 : the dip ends
  recover: 25,                     //      reach recovered
  series: 45,                      //      series launches — steady heartbeat pulses from here on
  firstProspect: 82,               //      first particle streaks into the core
  community: 128,                  //      orbit ring forms (members 121→150)
  speak: 138,                      //      sphere starts to blaze
  event: 165,                      //      full ignition
};

/** How deep in the dip we are, 0..1 (eases in over the first days, out over the last). */
export function dipAt(day) {
  return Math.min(ramp(day, BEATS.dipFrom - 2, BEATS.dipFrom + 3), 1 - ramp(day, BEATS.dipTo - 2, BEATS.recover));
}

// ---------- notifications: the progress meter ----------
// Each milestone arrives as a notification. The growing stack is how a visitor reads progress.
// kind → icon in the overlay; impact:true → a particle streaks into the core in the scene at that day.
// The home page's notifications. Messages, enquiries, calls, the speaking invite and the event are "impacts":
// a particle streaks into the core in the scene on that day.
const IMPACT = new Set(['msg', 'link', 'mail', 'call', 'mic', 'ticket']);
export const NOTES = STORY_NOTES.map((n, i) => ({
  id: 'n' + i, day: n.d, kind: n.icon, title: n.title, body: n.body, tone: n.tone,
  impact: IMPACT.has(n.icon), hero: n.icon === 'msg',
}));
export const IMPACT_DAYS = NOTES.filter((n) => n.impact).map((n) => n.day);

// ---------- acts (the caption at the top of the overlay) ----------
// The caption at the top: the home page's nine stages (title + what you see).
export const ACTS = STAGES.map((x, i) => ({ id: x.note ? 'dip' : 's' + i, from: x.day, to: stageEnd(i), title: x.title, line: x.see }));
export function actAt(day, finale) {
  if (finale > 0) return { id: 'finale', title: 'Day 180', line: 'Day 0 and day 180, side by side.' };
  return ACTS[stageIndexAt(day)];
}

// ---------- the ending: day 0 and day 180, side by side (as on the home page) ----------
export const ENDING = {
  before: { label: F.FINALE.before, headline: OLD_HEADLINE },
  after: { label: F.FINALE.after, headline: NEW_HEADLINE },
  rows: F.FINALE.rows,
  disclaimer: F.COPY.disclaimer,
};

// ---------- the full state for one moment ----------
/** Everything the overlay needs for (day, finale). Cheap; safe to call every frame. */
export function stateAt(day, finale = 0, pull = 0) {
  const s = F.stateAt(day);
  const notes = NOTES.filter((n) => day >= n.day);
  return {
    day, finale, pull,
    dayInt: s.dayInt,
    followersLabel: s.followersLabel,
    impressionsLabel: s.impressionsLabel,
    phaseIndex: stageIndexAt(day),     // index into F.PHASES (the nine stages)
    phase: F.PHASES[stageIndexAt(day)],
    rebuilt: s.rebuilt,
    headline: s.headline,
    act: actAt(day, finale),
    dip: dipAt(day),
    notesCount: notes.length,          // how many notifications have arrived (0..NOTES.length)
    latestNote: notes.length ? notes[notes.length - 1] : null,
  };
}

export { F as DATA };
