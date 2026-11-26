import { useEffect, useRef } from "react";
import { enabled, whileVisible, onLayout } from "../../lib/motion";

// "We work with ..." From the client's handwritten note (7 Nov 2026), with "Try us" circled at the top.
// One full screen, pinned while it scrolls: the list of who we work with is written in word by word as the
// reader scrolls (each word goes from faint to ink, each audience gets a gold highlighter stroke once it is
// complete). "Try us" comes first: it is circled by a hand-drawn pen line as the section starts, as in the note.
// The section is 3.4 screens tall; the stage inside it is sticky. Under reduced motion it is one normal screen
// with everything already written and circled.
const WHO = [
  "CAs",
  "CPAs",
  "Data centers",
  "Export companies",
  "MBAs",
  "Financial advisors",
  "Transfer pricing experts",
  // added 8 Nov 2026:
  "Career coaches",
  "AI founders",
  "Wellness startups",
  "Real estate professionals",
  "Recruiters for audit & taxation",
];

// word index where each audience starts and ends, so a group knows when it is finished
const LINES = WHO.reduce((acc, who) => {
  const words = who.split(" ");
  const start = acc.length ? acc[acc.length - 1].end : 0;
  return [...acc, { who, words, start, end: start + words.length }];
}, []);

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export default function WeWorkWith() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return undefined;
    // Phones (11 Nov 2026), on request: no animation here. The boxes are simply shown, already written and
    // circled, as one normal section (see the phone rule at the end of we-work-with.css). Wider screens are unchanged.
    const phone = window.matchMedia("(max-width: 699px)");
    const words = Array.from(el.querySelectorAll(".ww-w"));
    const groups = Array.from(el.querySelectorAll(".ww-who"));
    const n = words.length;
    const update = () => {
      if (phone.matches) {
        el.classList.remove("ww--live");
        ["--p", "--c"].forEach((v) => el.style.removeProperty(v));
        words.forEach((s) => s.style.removeProperty("--w"));
        return;
      }
      /* REPLACED 16 Nov 2026, on request ("dont need the text animation"): wider screens no longer pin the section
         or write the words in one by one. Was:
      el.classList.add("ww--live");   // was added once, before update(), for every screen size
      const r = el.getBoundingClientRect();
      const run = Math.max(1, r.height - window.innerHeight);
      const p = clamp01(-r.top / run);
      el.style.setProperty("--p", p.toFixed(3));
      // 7 Nov 2026: "Try us" comes first now. Its circle is drawn from 0% to 16% of the run (was 80% to 94%), then the
      // words are written from 20% to 92% (was 6% to 78%).
      el.style.setProperty("--c", clamp01(p / 0.16).toFixed(3));
      const w = clamp01((p - 0.2) / 0.72) * n;
      words.forEach((s, i) => s.style.setProperty("--w", clamp01(w - i).toFixed(3)));
      groups.forEach((g) => g.classList.toggle("is-done", w >= Number(g.dataset.end)));
      */
      // Now: every box is shown at once; only the pen circle round "Try us" is still drawn, as the section scrolls
      // up into view (from its top at the bottom of the screen to its top at 30% of the screen).
      el.classList.remove("ww--live");
      el.style.removeProperty("--p");
      words.forEach((s) => s.style.removeProperty("--w"));
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      el.style.setProperty("--c", clamp01((vh - r.top) / (vh * 0.7)).toFixed(3));
    };
    update();
    const offScroll = whileVisible(el, update, 200);
    const offLayout = onLayout(update);
    return () => { offScroll(); offLayout(); el.classList.remove("ww--live"); };
  }, []);

  return (
    <section className="ww" id="who" aria-labelledby="ww-h" ref={ref}>
      <div className="ww-stage">
        <div className="wrap ww-in">
          {/* "Try us" sits at the top, as in the note (moved up on 7 Nov 2026) */}
          <a className="ww-try" href="#audit">
            <span className="ww-try__t">Try us</span>
            {/* a pen circle, slightly open where it starts, like the one in the note */}
            <svg className="ww-try__ring" viewBox="0 0 260 120" preserveAspectRatio="none" aria-hidden="true">
              <path pathLength="1" d="M200 18 C 150 4, 60 6, 26 30 C -2 50, 12 92, 70 106 C 130 120, 220 112, 246 80 C 266 54, 240 22, 176 14" />
            </svg>
          </a>
          {/* <h2 className="ww-h" id="ww-h">We work with</h2>   REPLACED 8 Nov 2026 */}
          {/* <h2 className="ww-h" id="ww-h">We are working with</h2>   REPLACED 8 Nov 2026 */}
          <h2 className="ww-h" id="ww-h">We have worked with</h2>
          <p className="ww-list">
            {LINES.map(({ who, words, start, end }, gi) => (
              <span key={who}>
                <span className="ww-who" data-end={end}>
                  {words.map((w, wi) => (
                    <span className="ww-w" key={wi} style={{ "--i": start + wi }}>
                      {w}
                      {/* the comma or full stop rides inside the last word, so it can never start a line */}
                      {wi < words.length - 1 ? " " : gi === LINES.length - 2 ? null : <span className="ww-sep">{gi < LINES.length - 2 ? "," : "."}</span>}
                    </span>
                  ))}
                </span>
                {gi === LINES.length - 2 && <span className="ww-sep ww-and"> and</span>}
                {" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
