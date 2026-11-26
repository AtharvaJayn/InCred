import { useCallback, useEffect, useRef, useState } from "react";
import useChapter from "../../hooks/useChapter";

// #1 The problem. The annotated post: hover or focus a key item (or a marked phrase) to light up its partner.
// A click or tap pins one, so touch users can see the pairing; click it again, or press Escape, to release.
function useTells() {
  const [on, setOn] = useState({});
  const pinned = useRef(null);
  const set = useCallback((n, v) => setOn((o) => (o[n] === v ? o : { ...o, [n]: v })), []);
  const hover = useCallback((n) => set(n, true), [set]);
  const leave = useCallback((n) => { if (pinned.current !== n) set(n, false); }, [set]);
  const pin = useCallback((n) => {
    const was = pinned.current;
    if (was) { pinned.current = null; set(was, false); }
    if (was !== n) { pinned.current = n; set(n, true); }
  }, [set]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && pinned.current) pin(pinned.current); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [pin]);
  return { on, hover, leave, pin };
}

export default function Problem() {
  const chapterRef = useRef(null);
  useChapter(chapterRef);
  const { on, hover, leave, pin } = useTells();
  return (
    <>
    <section className="section" id="problem">
      <div className="wrap">
        <div className="chapter ha-chapter" data-chapter="" ref={chapterRef}>
          <div className="chapter__grid">
            <div className="chapter__aside">
              <div className="chapter__intro">
                <span className="marker">#1</span>
                <h2>You are the most qualified person in the room.{" "}<em>Nobody online knows it.</em></h2>
                <p className="chapter__sub ha-problem__body">
                  Referrals built your practice. They are also capping it. A European client searching for a transfer-pricing specialist, or a founder looking for a Virtual CFO, finds you on LinkedIn before they find you anywhere else — and the profile they find has a title, a logo and nothing else. The people winning that work are not better advisers. They are simply visible, and they post without worrying that a careless sentence becomes a compliance problem.
                </p>
              </div>
              <ol className="chapter__steps" aria-label="In this chapter">
                <li className="chapter__step"><span className="chapter__step-n">1.1</span><span className="chapter__step-name">The annotated bad post</span></li>
                <li className="chapter__step"><span className="chapter__step-n">1.2</span><span className="chapter__step-name">So you write it yourself</span></li>
              </ol>
            </div>
            <div className="chapter__panels chapter__panels--stack">
              {/* 1.1 The annotated bad post */}
              <article className="panel card ha-panel ha-panel--post" data-step="0" id="annotated-post">
                <header className="ha-panel__head"><p className="sub-marker">1.1</p><h3 className="ha-subhead">The annotated bad post</h3></header>
                <div className="ha-annot">
                  <figure className="ha-figure">
                    <div className="ha-post" role="group" aria-label="Illustrative draft post, with six numbered problems marked">
                      <div className="ha-post__head">
                        <span className="ha-avatar" aria-hidden="true">GA</span>
                        <div className="ha-post__id"><p className="ha-post__author">Draft from a generic content agency</p><p className="ha-post__meta">Scheduled for Tuesday, 8:30 am · Public</p></div>
                      </div>
                      <div className="ha-post__body">
                        <p>Big update for cross-border groups.</p>
                        <p>
                          The authorities have just clarified{" "}
                          <mark className={"ha-tell" + (on["1"] ? " is-on" : "")} id="tell-1-text" data-tell="1" onMouseEnter={() => hover("1")} onMouseLeave={() => leave("1")} onClick={() => pin("1")}>the arm's length documentation rules<sup>1</sup></mark>
                          {" "}for intra-group service charges.{" "}
                          <mark className={"ha-tell" + (on["2"] ? " is-on" : "")} id="tell-2-text" data-tell="2" onMouseEnter={() => hover("2")} onMouseLeave={() => leave("2")} onClick={() => pin("2")}>This is huge. A total game-changer for every multinational.<sup>2</sup></mark>
                        </p>
                        <p>
                          <mark className={"ha-tell" + (on["3"] ? " is-on" : "")} id="tell-3-text" data-tell="3" onMouseEnter={() => hover("3")} onMouseLeave={() => leave("3")} onClick={() => pin("3")}>Get your documentation right and you will never face a transfer pricing audit again.<sup>3</sup></mark>
                        </p>
                        <p>
                          Last week we helped{" "}
                          <mark className={"ha-tell" + (on["4"] ? " is-on" : "")} id="tell-4-text" data-tell="4" onMouseEnter={() => hover("4")} onMouseLeave={() => leave("4")} onClick={() => pin("4")}>a 40-person pharma exporter in Pune, with a Dubai subsidiary, that had missed its filing<sup>4</sup></mark>
                          . Sorted in days.
                        </p>
                        <p><mark className={"ha-tell" + (on["5"] ? " is-on" : "")} id="tell-5-text" data-tell="5" onMouseEnter={() => hover("5")} onMouseLeave={() => leave("5")} onClick={() => pin("5")}>Let that sink in.<sup>5</sup></mark></p>
                        <p>
                          <mark className={"ha-tell" + (on["6"] ? " is-on" : "")} id="tell-6-text" data-tell="6" onMouseEnter={() => hover("6")} onMouseLeave={() => leave("6")} onClick={() => pin("6")}>Some say it tightens the rules, others say it changes very little. Only time will tell.<sup>6</sup></mark>
                        </p>
                        <p>Is your group ready? Tell us in the comments.</p>
                      </div>
                      <ul className="ha-post__react" aria-hidden="true"><li>Like</li><li>Comment</li><li>Share</li><li>Send</li></ul>
                    </div>
                    <figcaption className="small muted ha-figure__cap">Illustrative. Written for this page; not a real post or client.</figcaption>
                  </figure>
                  <ol className="ha-key" role="list" aria-label="The six tells">
                    <li className={"ha-key__item" + (on["1"] ? " is-on" : "")} id="key-1" data-tell="1" tabIndex="0" onMouseEnter={() => hover("1")} onMouseLeave={() => leave("1")} onFocus={() => hover("1")} onBlur={() => leave("1")} onClick={() => pin("1")}>
                      <span className="ha-key__n" aria-hidden="true">1</span>
                      <div className="ha-key__txt">
                        <p className="ha-key__name">A rule named with no section or article reference</p>
                        <p className="ha-key__desc">A qualified reader asks which provision, and cannot check the claim without it. It usually means the writer has not read it.</p>
                      </div>
                    </li>
                    <li className={"ha-key__item" + (on["2"] ? " is-on" : "")} id="key-2" data-tell="2" tabIndex="0" onMouseEnter={() => hover("2")} onMouseLeave={() => leave("2")} onFocus={() => hover("2")} onBlur={() => leave("2")} onClick={() => pin("2")}>
                      <span className="ha-key__n" aria-hidden="true">2</span>
                      <div className="ha-key__txt">
                        <p className="ha-key__name">“Game-changer” / “This is huge” applied to a routine clarification</p>
                        <p className="ha-key__desc">Clarifications are routine work for a practitioner. Calling one huge shows the writer cannot tell what matters from what does not.</p>
                      </div>
                    </li>
                    <li className={"ha-key__item" + (on["3"] ? " is-on" : "")} id="key-3" data-tell="3" tabIndex="0" onMouseEnter={() => hover("3")} onMouseLeave={() => leave("3")} onFocus={() => hover("3")} onBlur={() => leave("3")} onClick={() => pin("3")}>
                      <span className="ha-key__n" aria-hidden="true">3</span>
                      <div className="ha-key__txt">
                        <p className="ha-key__name">A claim about outcomes no adviser could responsibly make</p>
                        <p className="ha-key__desc">No adviser can guarantee an audit will never happen. A peer reads it as a promise a professional would not sign.</p>
                      </div>
                    </li>
                    <li className={"ha-key__item" + (on["4"] ? " is-on" : "")} id="key-4" data-tell="4" tabIndex="0" onMouseEnter={() => hover("4")} onMouseLeave={() => leave("4")} onFocus={() => hover("4")} onBlur={() => leave("4")} onClick={() => pin("4")}>
                      <span className="ha-key__n" aria-hidden="true">4</span>
                      <div className="ha-key__txt">
                        <p className="ha-key__name">Enough detail about a live engagement to identify the client</p>
                        <p className="ha-key__desc">City, industry, size and a missed filing: anyone in that sector can guess the client. A generic agency does not know this is a confidentiality breach.</p>
                      </div>
                    </li>
                    <li className={"ha-key__item" + (on["5"] ? " is-on" : "")} id="key-5" data-tell="5" tabIndex="0" onMouseEnter={() => hover("5")} onMouseLeave={() => leave("5")} onFocus={() => hover("5")} onBlur={() => leave("5")} onClick={() => pin("5")}>
                      <span className="ha-key__n" aria-hidden="true">5</span>
                      <div className="ha-key__txt">
                        <p className="ha-key__name">“Let that sink in.”</p>
                        <p className="ha-key__desc">A stock phrase from engagement bait. It tells a reader the post was built for reach, not for the people who handle this work.</p>
                      </div>
                    </li>
                    <li className={"ha-key__item" + (on["6"] ? " is-on" : "")} id="key-6" data-tell="6" tabIndex="0" onMouseEnter={() => hover("6")} onMouseLeave={() => leave("6")} onFocus={() => hover("6")} onBlur={() => leave("6")} onClick={() => pin("6")}>
                      <span className="ha-key__n" aria-hidden="true">6</span>
                      <div className="ha-key__txt">
                        <p className="ha-key__name">No position taken — a summary pretending to be a point of view</p>
                        <p className="ha-key__desc">It reports that views differ and stops. A summary posing as a point of view gives a client no reason to call you.</p>
                      </div>
                    </li>
                  </ol>
                </div>
              </article>
              {/* closing statement: the green "turn" card */}
              <article className="panel card ha-panel ha-turn" data-step="0">
                <span className="ha-turn__dots" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
                <div className="ha-turn__body">
                  <h3>Six tells.{" "}<em>Your peers spot every one.</em></h3>
                  <p className="ha-turn__line">A generic agency has to ask you what transfer pricing is. That question never reaches the page — but the answer always does.</p>
                </div>
              </article>
              {/* 1.2 So you write it yourself */}
              <article className="panel card ha-panel ha-panel--beats" data-step="1" id="write-it-yourself">
                <header className="ha-panel__head"><p className="sub-marker">1.2</p><h3 className="ha-subhead">So you write it yourself.</h3></header>
                <ol className="ha-beats" role="list">
                  <li className="ha-beat ha-beat--1" style={{ "--b": "0" }}>
                    <span className="eyebrow ha-beat__day">Day 1</span>
                    {" "}
                    <span className="ha-meter" aria-hidden="true"><span className="ha-meter__fill" /></span>
                    <p className="ha-beat__text">Three posts. Four likes.</p>
                  </li>
                  <li className="ha-beat ha-beat--2" style={{ "--b": "1" }}>
                    <span className="eyebrow ha-beat__day">Day 14</span>
                    {" "}
                    <span className="ha-meter" aria-hidden="true"><span className="ha-meter__fill" /></span>
                    <p className="ha-beat__text">Busy month-end. One post.</p>
                  </li>
                  <li className="ha-beat ha-beat--3" style={{ "--b": "2" }}>
                    <span className="eyebrow ha-beat__day">Day 90</span>
                    {" "}
                    <span className="ha-meter" aria-hidden="true"><span className="ha-meter__fill" /></span>
                    <p className="ha-beat__text">Nothing since.</p>
                  </li>
                </ol>
                <div className="ha-pattern">
                  <p className="eyebrow">The pattern we see weekly</p>
                  <p className="ha-pattern__text">This is the most common pattern in professional services, and it is not a discipline problem. It is a time problem wearing a discipline costume.</p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
