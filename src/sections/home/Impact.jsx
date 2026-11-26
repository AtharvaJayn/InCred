import { useRef } from "react";
import useChapter from "../../hooks/useChapter";
import /* useWordReveal, */ { RevealWords } from "../../hooks/useWordReveal";
import CallButton from "../../components/CallButton";

// #3 What it has been worth to clients. Same pattern as #2 (Process): the headline reveals word by word on
// scroll and stays pinned, the cards stack on the right, the step list follows the card on top.
// Content from the client's handwritten brief (6 Nov 2026). Figures are as written there.
const HEAD = "We saved money for our clients.";

const CARDS = [
  ["$10K", "Attracting strategic talent", "The right senior people found them on LinkedIn, instead of through a long and costly search."],
  ["$20K", "Generating qualified leads", "Enquiries from prospects who already understood the work and were ready to talk scope."],
  ["$100K", "Consistently growing brand presence", "Reach and followers that kept climbing month after month, without paying for promotion."],
  ["$1M", "Connections that made network into net worth", "Relationships with decision-makers that turned into real business value."],
  // HIDDEN 16 Nov 2026 (see HIDDEN_SECTIONS.md #27): [null, "A quick response team", "One team that handles everything on LinkedIn and Substack, so nothing waits on you."],
];
// Phones (16 Nov 2026), on request: a shorter line under each card title (SHORT); wider screens keep the full text.
const SHORT = [
  "Senior hires found them on LinkedIn.",
  "Enquiries from prospects ready to talk scope.",
  "Reach that kept growing, with no paid promotion.",
  "Decision-makers who became real business.",
];
const STEPS = ["Strategic talent", "Qualified leads", "Brand presence", "Network into net worth"];   // "Quick response team" HIDDEN 16 Nov 2026

export default function Impact() {
  const chapterRef = useRef(null);
  const headRef = useRef(null);
  useChapter(chapterRef);
  // REMOVED 16 Nov 2026, on request (no scroll animation on the #2–#10 headings): useWordReveal(chapterRef, headRef);
  return (
    <section className="section hc-impact" id="impact" aria-labelledby="hc-impact-h">
      <div className="wrap">
        <div className="chapter" data-chapter="" ref={chapterRef}>
          <div className="chapter__grid">
            <div className="chapter__aside">
              <div className="chapter__intro">
                <span className="marker" aria-hidden="true">#3</span>
                <h2 id="hc-impact-h" className="hb-process__h hb-quote" ref={headRef} aria-label={HEAD}>
                  <RevealWords text={HEAD} />
                </h2>
                <p className="hc-impact__sub">How has it helped them?</p>
              </div>
              <ol className="chapter__steps" aria-label="How it helped our clients">
                {STEPS.map((s, i) => (
                  <li className="chapter__step" key={s}><span className="chapter__step-n">3.{i + 1}</span><span className="chapter__step-name">{s}</span></li>
                ))}
              </ol>
            </div>
            <div className="chapter__panels chapter__panels--stack">
              {CARDS.map(([fig, title, body], i) => (
                <article className="panel card hb-card" data-step={i} key={title}>
                  <div className="hb-card__in">
                    <div className="hb-card__head">
                      <span className="sub-marker hb-card__n">3.{i + 1}</span>
                      {fig && <p className="hc-impact__fig">{fig}</p>}
                      <h3 className="hb-card__title">{title}</h3>
                    </div>
                    <p className="hb-card__body"><span className="hb-card__long">{body}</span><span className="hb-card__short">{SHORT[i]}</span></p>
                  </div>
                </article>
              ))}
              {/* close card: the call to action. data-step 3 keeps step 3.4 active while it is on top (was 4 / 3.5 until 16 Nov 2026). */}
              <article className="panel hb-close hc-impact__cta" data-step="3">
                <p className="hb-close__line"><span className="hb-close__part">Interested?</span></p>
                <CallButton tone="light" booking>Book a discovery call</CallButton>{/* Calendly since 8 Nov 2026, was #audit */}
                <p className="hc-impact__note">30 minutes, no obligation.</p>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
