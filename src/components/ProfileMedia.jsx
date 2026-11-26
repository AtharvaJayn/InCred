import { PHOTOS, BANNERS } from "../lib/first180Story";

// The example profile's photo and banner, both of which change along the 180 days (lib/first180Story.js).
// Every variant is rendered once, stacked; `data-at` on the stack says which one shows, and scroll code changes it
// (stack.dataset.at = mediaAt(list, day)), so scrolling never re-renders React. `at` is the starting variant.
// Styles: styles/profile-media.css.

export function PhotoStack({ at = PHOTOS.length - 1, className = "" }) {
  return (
    <span className={"pm-photos " + className} data-at={at} aria-hidden="true">
      {PHOTOS.map((p, i) => <img key={i} className="pm-photo" data-i={i} src={p.src} alt="" width="400" height="400" decoding="async" />)}
    </span>
  );
}

const MARKS = {
  position: (
    <svg viewBox="0 0 120 40" className="pm-mark pm-mark--route">
      <path d="M8 30 C 30 6, 52 6, 60 20 S 96 36, 112 12" />
      <circle cx="8" cy="30" r="3" /><circle cx="60" cy="20" r="3" /><circle cx="112" cy="12" r="3" />
    </svg>
  ),
  series: <svg viewBox="0 0 24 24" className="pm-mark pm-mark--play"><circle cx="12" cy="12" r="10" /><path d="M10 8.5l5 3.5-5 3.5z" /></svg>,
  stage: <svg viewBox="0 0 24 24" className="pm-mark pm-mark--mic"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" /></svg>,
};

export function BannerStack({ at = BANNERS.length - 1, className = "" }) {
  return (
    <span className={"pm-banners " + className} data-at={at} aria-hidden="true">
      {BANNERS.map((b, i) => (
        <span key={i} className={"pm-banner pm-banner--" + b.kind} data-i={i}>
          {b.title ? (
            <span className="pm-banner__text">
              {MARKS[b.kind]}
              <span className="pm-banner__words"><span className="pm-banner__t">{b.title}</span><span className="pm-banner__s">{b.sub}</span></span>
            </span>
          ) : null}
        </span>
      ))}
    </span>
  );
}
