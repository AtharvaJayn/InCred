import { BOOKING_URL } from "../lib/links";
// The site's "book a call" button, everywhere it appears: a pill with small tracked capitals and an
// up-right arrow (modelled on the case-studies CTA). `tone="light"` is the pale pill for dark surfaces;
// the default is the navy pill for light ones. Styles and the repeating shine: styles/call-button.css.
// `booking` (8 Nov 2026): opens the Calendly booking link (lib/links.js) in a new tab instead of `href`.
export default function CallButton({ children = "Book a call", tone, className = "", href = "#audit", booking = false, ...rest }) {
  const link = booking ? { href: BOOKING_URL, target: "_blank", rel: "noopener noreferrer" } : { href };
  return (
    <a className={`btn callbtn${tone === "light" ? " callbtn--light" : ""}${className ? " " + className : ""}`} {...link} {...rest}>
      <span className="callbtn__t">{children}</span>
      <svg className="callbtn__arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 7h10v10" /><path d="M7 17 17 7" />
      </svg>
    </a>
  );
}
