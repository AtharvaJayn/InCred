import CallButton from "../../components/CallButton.jsx";

export default function StartCta() {
  return (
    <>
    <section className="section photo photo--alt on-photo hc-start" id="start" aria-labelledby="hc-start-h">
      <div className="wrap">
        <div className="hc-start__body stack" style={{ "--gap": "1.5rem" }}>
          <span className="marker hc-start__marker" aria-hidden="true">#10</span>{/* section number (7 Nov 2026) */}
          <h2 id="hc-start-h">{/* data-reveal (fade-in) REMOVED 16 Nov 2026, on request */}Start with the audit.{" "}<em>Not the contract.</em></h2>
          {/* REPLACED 16 Nov 2026, on request (shorter, laid out as a list). Was:
          <p className="lede" data-reveal="" style={{ "--reveal-delay": ".1s" }}>
            Send your profile. You get a written audit of your headline, About section, featured work and last ninety days of posts — specific, not a template — plus a five-minute recorded walkthrough. Yours to keep whether or not we ever work together.
          </p> */}
          <p className="lede hc-start__lede" data-reveal="" style={{ "--reveal-delay": ".1s" }}>
            Send your profile. Get a free written audit, yours to keep.
          </p>
          <ul className="hc-start__gets" aria-label="What the audit covers" data-reveal="" style={{ "--reveal-delay": ".15s" }}>
            <li>Your headline and About section</li>
            <li>Featured work and your last 90 days of posts</li>
            <li>A five-minute recorded walkthrough</li>
          </ul>
          {/* REPLACED 7 Nov 2026 with the gold call button (as under "Four steps"):
          <p data-reveal="" style={{ "--reveal-delay": ".2s" }}><a className="btn btn--cream hc-start__btn" href="#audit">Get your free profile audit<span className="hc-start__arrow" aria-hidden="true">→</span></a></p> */}
          <p data-reveal="" style={{ "--reveal-delay": ".2s" }}><CallButton className="callbtn--gold">Get your free profile audit</CallButton></p>
        </div>
      </div>
    </section>
    </>
  );
}
