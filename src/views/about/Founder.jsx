import { useRef } from "react";
import useChapter from "../../hooks/useChapter";
import disha from "../../assets/about/disha.jpeg";
import dishaPhone from "../../assets/about/disha-phone.webp";
import CallButton from "../../components/CallButton";

// The founder, from "About Disha Atolia.html", in the site's own patterns (cards, chapter deck, photo band).
// Copy changes from the source: no separate firm name, and the audience lines point at CA partners.
const STATS = [
  ["CA", "Chartered Accountant by qualification, creator by passion"],
  ["Amazon", "Built her finance career before building brands"],
  ["8×", "LinkedIn follower growth in a single year"],
  ["100+", "Engagements per post, consistently"],
];

const STEPS = [
  ["The CA", "Qualified as a Chartered Accountant — and missed campus placements while chasing a UPSC dream."],
  ["The analyst", "Built a career in finance at Amazon, learning how big decisions really get made."],
  ["The writer", "Started posting on LinkedIn and grew her audience 8× in a year, with 100+ engagements on post after post."],
  ["The pivot", "Left the corporate track to build a service business — choosing, deliberately, to do things that don’t scale."],
  ["Today", "Writes for CA partners from Bengaluru, turning what they know into a presence people trust."],
];

const STANDARDS = [
  ["Relevant", "Written for the people you actually want to reach — clients, referral partners and talent."],
  ["Researched", "Facts checked and context understood before a single line goes out under your name."],
  ["Reliable", "A steady, consistent presence, so your audience knows when to expect you."],
  ["On your terms", "Your voice, at your comfort level. Nothing goes live that doesn’t sound like you."],
];

export default function Founder() {
  const chapterRef = useRef(null);
  useChapter(chapterRef);
  return (
    <>
      {/* 1. Intro */}
      <section className="section ab-intro" aria-labelledby="ab-intro-h">
        <div className="wrap ab-intro__grid">
          <figure className="ab-portrait" data-reveal="">
            {/* 11 Nov 2026: phones get a smaller copy of the same photo (62 KB instead of 200 KB); wider screens load the original */}
            <picture>
              <source media="(max-width: 699px)" srcSet={dishaPhone} type="image/webp" />
              <img src={disha} alt="Disha Atolia smiling on a balcony above a mountain valley" width="1280" height="960" loading="lazy" decoding="async" />
            </picture>
          </figure>
          <div className="stack" style={{ "--gap": "1.4rem" }}>
            {/* section numbers on this page, as on the home page (7 Nov 2026) */}
            <span className="marker" aria-hidden="true" data-reveal="">#1</span>
            <p className="eyebrow" data-reveal="">About the founder</p>
            <h2 id="ab-intro-h" data-reveal="" style={{ "--reveal-delay": ".06s" }}>Hi, I’m Disha. I build brands people{" "}<em>trust.</em></h2>
            <p className="lede" data-reveal="" style={{ "--reveal-delay": ".12s" }}>
              Chartered Accountant, ex-Amazon finance, and now a personal branding strategist for CA partners — making their trust visible before the first conversation.
            </p>
            <p data-reveal="" style={{ "--reveal-delay": ".16s" }}><span className="ab-tagline">CA turned personal branding strategist</span></p>
            <div className="ab-intro__ctas" data-reveal="" style={{ "--reveal-delay": ".2s" }}>
              <CallButton className="callbtn--gold">Book a call</CallButton>   {/* gold since 7 Nov 2026, as on the home page */}
              <a className="textlink" href="https://www.linkedin.com/in/disha-atolia" target="_blank" rel="noopener">Follow on LinkedIn</a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Proof */}
      <section className="section ab-proof" aria-label="Disha in numbers">
        <div className="wrap">
          <div className="grid grid-4">
            {STATS.map(([v, l], i) => (
              <div className="card ab-stat" key={v} data-reveal="" style={{ "--reveal-delay": i * 0.08 + "s" }}>
                <p className="ab-stat__v">{v}</p>
                <p className="muted small">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Her story: sticky aside + stacked deck (same chapter pattern as "Four steps" on the home page) */}
      <section className="section" aria-labelledby="ab-story-h">
        <div className="wrap">
          <div className="chapter" data-chapter="" ref={chapterRef}>
            <div className="chapter__grid">
              <div className="chapter__aside">
                <div className="chapter__intro">
                  <span className="marker" aria-hidden="true">#2</span>
                  <p className="eyebrow">Her story</p>
                  <h2 id="ab-story-h">From reading balance sheets{" "}<em>to writing stories.</em></h2>
                </div>
                <ol className="chapter__steps" aria-label="Her story in five steps">
                  {STEPS.map(([name], i) => (
                    <li className="chapter__step" key={name}><span className="chapter__step-n">{String(i + 1).padStart(2, "0")}</span><span className="chapter__step-name">{name}</span></li>
                  ))}
                </ol>
              </div>
              <div className="chapter__panels chapter__panels--stack">
                <article className="panel card hb-card" data-step="0">
                  <div className="hb-card__in prose">
                    <p className="hb-card__body">
                      I spent the first part of my career on the finance side of the table — first as a CA, then at Amazon. When I started writing on LinkedIn, I noticed something: people didn’t engage with credentials. They engaged with the story behind them, and with someone they felt they could trust.
                    </p>
                    <p className="hb-card__body">
                      So I built my own brand from scratch, post by post. Today I help CA partners do the same — turning what they know into a presence people trust, without them spending hours on it.
                    </p>
                  </div>
                </article>
                {STEPS.map(([name, body], i) => (
                  <article className="panel card hb-card" data-step={i} key={name}>
                    <div className="hb-card__in">
                      <div className="hb-card__head"><span className="sub-marker hb-card__n">{String(i + 1).padStart(2, "0")}</span><h3 className="hb-card__title">{name}</h3></div>
                      <p className="hb-card__body">{body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Philosophy */}
      <section className="section" aria-labelledby="ab-phil-h">
        <div className="wrap">
          <div className="section-head" data-reveal="">
            <span className="marker" aria-hidden="true">#3</span>
            <p className="eyebrow">Her philosophy</p>
            <h2 id="ab-phil-h">Anyone can write.{" "}<em>Very few can build trust.</em></h2>
            <p className="lede">A CA’s instinct for accuracy, applied to your story. Every piece of content she writes is held to four standards.</p>
          </div>
          <div className="grid grid-4">
            {STANDARDS.map(([t, b], i) => (
              <article className="card ab-std" key={t} data-reveal="" style={{ "--reveal-delay": i * 0.08 + "s" }}>
                <span className="sub-marker">{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p className="muted">{b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. What we do: the site's own pricing, not a second list */}
      <section className="section" aria-labelledby="ab-ptr-h">
        <div className="wrap ab-pointer" data-reveal="">
          <div className="stack" style={{ "--gap": ".9rem" }}><span className="marker" aria-hidden="true">#4</span>
          <h2 id="ab-ptr-h">You focus on your practice.{" "}<em>She builds the brand.</em></h2>
          </div>
          {/* HIDDEN 7 Nov 2026 with the pricing section it pointed to (see HIDDEN_SECTIONS.md):
          <a className="btn btn--secondary" href="#pricing">See what we offer</a> */}
        </div>
      </section>

      {/* 6. Close */}
      <section className="section photo on-photo ab-close" aria-labelledby="ab-close-h">
        <div className="wrap">
          <div className="ab-close__body stack" style={{ "--gap": "1.5rem" }}>
            <span className="marker ab-close__marker" aria-hidden="true" data-reveal="">#5</span>
            <h2 id="ab-close-h" data-reveal="">Be known,{" "}<em>not searched.</em></h2>
            <p className="lede" data-reveal="" style={{ "--reveal-delay": ".1s" }}>Personal branding works like long-term PR that compounds daily. Start with a conversation.</p>
            <div className="ab-intro__ctas" data-reveal="" style={{ "--reveal-delay": ".2s" }}>
              {/* was <CallButton tone="light">; gold since 7 Nov 2026, as in the home page's closing panel */}
              <CallButton className="callbtn--gold">Book a call</CallButton>
              <a className="textlink" href="https://www.linkedin.com/in/disha-atolia" target="_blank" rel="noopener">Connect on LinkedIn</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
