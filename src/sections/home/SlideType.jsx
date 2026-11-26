import { Fragment, useRef } from "react";
import useSlideRows from "../../hooks/useSlideRows";

// A light-background echo of the results band: one solid row and one outlined row of huge type that
// slide on their own, in opposite directions, at the same steady speed as the results band.
// Used as a lead-in to a few key sections. `text` is what screen readers get; the moving rows are
// decorative repeats.
// Each row repeats its words an even number of times (the loop slides by half the track), and short
// phrases get more repeats so half a track is always wider than even a very wide screen.
const repeatsFor = (words) => {
  const chars = words.reduce((n, w) => n + w.length + 2, 0);
  return Math.max(4, 2 * Math.ceil(50 / chars));
};

export default function SlideType({ solid, outline, text }) {
  const ref = useRef(null);
  useSlideRows(ref);
  const row = (words, kind) => (
    <div className={"rb-row st-row rb-row--" + kind}>
      <div className="rb-track">
        {Array.from({ length: repeatsFor(words) }, (_, n) => n).map((n) => (
          <Fragment key={n}>
            {words.map((w, i) => (
              <span className="rb-item" key={n + "-" + i}>
                <span className={"rb-big st-big rb-big--" + kind}>{w}</span>
                <span className="st-dot" aria-hidden="true" />
              </span>
            ))}
          </Fragment>
        ))}
      </div>
    </div>
  );
  return (
    <div className="st" ref={ref}>
      <p className="rb-sr">{text}</p>
      <div className="rb-rows" aria-hidden="true">
        {row(solid, "solid")}
        {row(outline, "outline")}
      </div>
    </div>
  );
}
