import { useRef } from "react";
import useChapter from "../../hooks/useChapter";
// HIDDEN (8 Nov 2026) with the call button below, see HIDDEN_SECTIONS.md #16:
// import CallButton from "../../components/CallButton";

// #6 The process: "Four steps. About two hours of your month." Text from the original site's #2 section
// (_source/index (2).html), on the same chapter pattern as #2: sticky aside + stacked deck + step sync.
const CARDS = [
  ["Positioning session", "Sixty to ninety minutes. Your specialism, your target market, the clients you want, and the lines you will not cross."],
  ["The monthly plan", "Built from your actual work: the questions clients keep asking, the regulation that just moved, the mistake you keep correcting."],
  ["Drafting and approval", "Posts arrive in a shared document in batches. You approve, edit or reject. Nothing publishes without your sign-off."],
  ["Publishing and reporting", "We schedule, publish and handle the comments. Each month you get reach, profile views, enquiries and invitations, against the baseline we agreed in week one."],
];
// Phones (16 Nov 2026), on request: a shorter line under each card title (SHORT); wider screens keep the full text.
const SHORT = [
  "60 to 90 minutes on your specialism and goals.",
  "Topics drawn from your actual work.",
  "You approve, edit or reject every post.",
  "We publish, handle comments and report monthly.",
];
const N = 7;   // was 6 until 7 Nov 2026, when the Proof Wall became #6

export default function Steps() {
  const chapterRef = useRef(null);
  useChapter(chapterRef);
  return (
    <section className="section" id="steps" aria-labelledby="hb-steps-h">
      <div className="wrap">
        <div className="chapter" data-chapter="" ref={chapterRef}>
          <div className="chapter__grid">
            <div className="chapter__aside">
              <div className="chapter__intro">
                <span className="marker" aria-hidden="true">#{N}</span>
                <h2 id="hb-steps-h" className="hb-process__h">Four steps. <em>About two hours of your month.</em></h2>
              </div>
              <ol className="chapter__steps" aria-label="The four steps">
                {CARDS.map(([name], i) => (
                  <li className="chapter__step" key={name}><span className="chapter__step-n">{N}.{i + 1}</span><span className="chapter__step-name">{name}</span></li>
                ))}
              </ol>
            </div>
            <div className="chapter__panels chapter__panels--stack">
              {CARDS.map(([title, body], i) => (
                <article className="panel card hb-card" data-step={i} key={title}>
                  <div className="hb-card__in">
                    <div className="hb-card__head"><span className="sub-marker hb-card__n">{N}.{i + 1}</span><h3 className="hb-card__title">{title}</h3></div>
                    <p className="hb-card__body"><span className="hb-card__long">{body}</span><span className="hb-card__short">{SHORT[i]}</span></p>
                  </div>
                </article>
              ))}
              {/* close card. data-step 3 keeps step 4 active while it is on top. */}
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
        {/* after the four steps: the call to action (7 Nov 2026) */}
        {/* HIDDEN (8 Nov 2026), see HIDDEN_SECTIONS.md #16. To bring it back, uncomment this and the CallButton import:
        <div className="hb-steps__cta"><CallButton className="callbtn--gold">Book a free discovery call</CallButton></div>
        */}
      </div>
    </section>
  );
}
