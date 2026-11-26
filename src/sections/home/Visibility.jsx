import { useEffect, useRef } from "react";
import { enabled, whileVisible, onLayout } from "../../lib/motion";

// #5 Visibility, keeping credibility. A short bridge into the case studies.
// The text animation is the message: as the section scrolls in, VISIBILITY climbs letter by letter (each one
// rises, sharpens and darkens in turn, and the word opens up) while "keeping credibility" never moves at all.
// Scroll progress is one number, --v (0 → 1), on the section; each letter works out its own share in CSS from
// its index. Under reduced motion --v stays at its default of 1, so the word is shown finished.
const WORD = "VISIBILITY";

export default function Visibility() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return undefined;
    const update = () => {
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const mid = r.top + r.height / 2;
      // starts as the section's middle comes up from just below the screen, finished when it is centred
      const v = Math.min(1, Math.max(0, (vh * 1.05 - mid) / (vh * 0.55)));
      el.style.setProperty("--v", v.toFixed(3));
    };
    el.style.setProperty("--v", "0");
    update();
    const offScroll = whileVisible(el, update, 100);
    const offLayout = onLayout(update);
    return () => { offScroll(); offLayout(); el.style.removeProperty("--v"); };
  }, []);

  return (
    <section className="vz" id="visibility" aria-labelledby="vz-h" ref={ref}>
      <div className="wrap vz-inner">
        {/* no section number: this block closes #4 (We don't); #5 is the case studies below */}
        <h2 className="vz-h" id="vz-h" aria-label="More visibility, keeping credibility.">
          <span className="vz-up" aria-hidden="true">
            {/* the reach: a gold glow that widens with --v, and signal rings that spread out from the word */}
            <span className="vz-glow" />
            <span className="vz-ring" />
            <span className="vz-ring" />
            <span className="vz-ring" />
            <span className="vz-word" style={{ "--n": WORD.length }}>
              {WORD.split("").map((c, i) => (
                <span className="vz-l" key={i} style={{ "--i": i }}>{c}</span>
              ))}
            </span>
          </span>
          <span className="vz-keep" aria-hidden="true">
            keeping <span className="vz-cred">credibility.</span>
          </span>
        </h2>
        {/* REMOVED (7 Nov 2026): the question is now the case studies headline just below. To restore:
            <p className="vz-q">What have we achieved with our clients so far?</p> */}
        {/* REMOVED (7 Nov 2026): the case studies page now follows directly below. To restore:
            <a className="btn btn--primary vz-btn" href="#case-study">See the case studies</a> */}
      </div>
    </section>
  );
}
