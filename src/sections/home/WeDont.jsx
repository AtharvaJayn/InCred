import { useEffect, useRef } from "react";
import { enabled, whileVisible, onLayout } from "../../lib/motion";

// #4 We don't. The editor's red pen: each practice we refuse is set in large type, and as it scrolls up past
// the middle of the screen a gold stroke crosses it out (--p 0 → 1 per row) and the note underneath, what we
// do instead, comes up to full strength. Under reduced motion every line is shown already crossed out.
// Content from the client's handwritten brief (6 Nov 2026).
const ROWS = [
  ["Any publicity is good publicity.", "Not for a professional. We protect your reputation first and grow your reach second."],
  ["Post anything that hasn’t been fact-checked.", "Every figure, section and ruling is checked against its source."],
  ["Post anything without your approval.", "Nothing goes live until you have signed it off."],
  ["Start writing without a strategy in place.", "Positioning comes first: who you want to reach, and why they should listen to you."],
  ["Start the work, then go quiet when results are slow.", "If the numbers dip, you hear it from us first, with a plan to fix it."],
];

const STATIC = true;   // 16 Nov 2026: set to false to bring the strike-through animation back

export default function WeDont() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return undefined;
    // 16 Nov 2026, on request: no strike-through animation. Every line is shown already crossed out (the CSS
    // default --p: 1), on every screen. The scroll code below is kept but no longer runs.
    if (STATIC) return undefined;
    const rows = Array.from(el.querySelectorAll(".wd-row"));
    const update = () => {
      const vh = window.innerHeight;
      rows.forEach((r) => {
        const top = r.getBoundingClientRect().top;
        // starts when the row's top is 72% down the screen, fully struck by 42%
        const p = Math.min(1, Math.max(0, (vh * 0.72 - top) / (vh * 0.3)));
        r.style.setProperty("--p", p.toFixed(3));
      });
    };
    rows.forEach((r) => r.style.setProperty("--p", "0"));
    update();
    const offScroll = whileVisible(el, update, 100);
    const offLayout = onLayout(update);
    return () => { offScroll(); offLayout(); rows.forEach((r) => r.style.removeProperty("--p")); };
  }, []);

  return (
    <section className="wd" id="we-dont" aria-labelledby="wd-h" ref={ref}>
      <div className="wrap wd-grid">
        <div className="wd-aside">
          <span className="marker wd-marker" aria-hidden="true">#4</span>
          <h2 className="wd-h" id="wd-h">We don’t.</h2>
          <p className="wd-sub">Some of our best work is the things we refuse to do.</p>
        </div>
        <ul className="wd-list">
          {ROWS.map(([no, instead]) => (
            <li className="wd-row" key={no}>
              <p className="wd-no"><span className="wd-strike">{no}</span></p>
              <p className="wd-instead">{instead}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
