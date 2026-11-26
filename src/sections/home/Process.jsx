import { useRef } from "react";
import useChapter from "../../hooks/useChapter";
import /* useWordReveal, */ { RevealWords } from "../../hooks/useWordReveal";

// #2 How it works. Chapter pattern: sticky aside + stacked deck + step sync.
// The quote in the aside reveals word by word on scroll (useWordReveal).
const QUOTE = "“Oh! It will be difficult to replicate my expertise.”";

const CARDS = [
  ["All we take is 120 minutes a month.", "One conversation about your work. We do the writing; you review and approve. Nothing goes live without your sign-off."],
  ["We assign you a writer who is an expert in your field.", "Tax, finance or tech: your writer already speaks the language, so you never have to explain the basics."],
  ["We don’t force you to share your personal life.", "Your expertise is the content. No family photos, no oversharing, only what you are comfortable putting your name to."],
  ["We research. All content is 100% fact-checked.", "Every figure, section and ruling is checked against its source before a draft reaches you."],
];
// Phones (16 Nov 2026), on request: a shorter line under each card title (SHORT); wider screens keep the full text.
const SHORT = [
  "One conversation a month. You approve every post.",
  "Your writer already speaks tax, finance or tech.",
  "Only what you are comfortable putting your name to.",
  "Every figure is checked against its source.",
];
const STEPS = ["120 minutes a month", "A writer from your field", "No personal oversharing", "100% fact-checked"];

export default function Process() {
  const chapterRef = useRef(null);
  const quoteRef = useRef(null);
  useChapter(chapterRef);
  // REMOVED 16 Nov 2026, on request (no scroll animation on the #2–#10 headings): useWordReveal(chapterRef, quoteRef);
  return (
    <>
    <section className="section" id="process" aria-labelledby="hb-process-h">
      <div className="wrap">
        <div className="chapter" data-chapter="" ref={chapterRef}>
          <div className="chapter__grid">
            <div className="chapter__aside">
              <div className="chapter__intro">
                <span className="marker" aria-hidden="true">#2</span>
                <h2 id="hb-process-h" className="hb-process__h hb-quote" ref={quoteRef} aria-label={QUOTE}>
                  <RevealWords text={QUOTE} />
                </h2>
              </div>
              <ol className="chapter__steps" aria-label="Why it won't be">
                {STEPS.map((s, i) => (
                  <li className="chapter__step" key={s}><span className="chapter__step-n">2.{i + 1}</span><span className="chapter__step-name">{s}</span></li>
                ))}
              </ol>
            </div>
            <div className="chapter__panels chapter__panels--stack">
              {CARDS.map(([title, body], i) => (
                <article className="panel card hb-card" data-step={i} key={title}>
                  <div className="hb-card__in">
                    <div className="hb-card__head"><span className="sub-marker hb-card__n">2.{i + 1}</span><h3 className="hb-card__title">{title}</h3></div>
                    <p className="hb-card__body"><span className="hb-card__long">{body}</span><span className="hb-card__short">{SHORT[i]}</span></p>
                  </div>
                </article>
              ))}
              {/* close card. data-step 3 keeps step 2.4 active while it is on top. */}
              <article className="panel hb-close" data-step="3">
                <p className="hb-close__line">
                  <span className="hb-close__part">Nothing publishes</span>
                  {" "}
                  <em className="hb-close__em"><span className="hb-close__part hb-close__part--em">without your sign-off.</span></em>
                </p>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
