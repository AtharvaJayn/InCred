export default function ClientBand() {
  return (
    <>
    <section className="section band-soft" id="client" aria-labelledby="hb-client-h">
      <div className="wrap">
        <div className="section-head" data-reveal=""><h2 id="hb-client-h">Both founding partners.{" "}<em>One cross-border practice.</em></h2></div>
        {/* SWAP BLOCK START: vignette version. When written permission to name the client exists, replace everything
         from here to "SWAP BLOCK END" with the named version: the full-name paragraph, two portraits, partner name,
         role, and one .stat each (Pattern A, per-partner figure). Nothing outside this block needs to change. */}
        <p className="hb-vignette" data-reveal="">
          A boutique cross-border tax practice, India and UAE. Two founding partners, one leading transfer pricing across Europe, the Middle East, Africa and Asia-Pacific, the other a Virtual CFO. Both had partner-level technical standing and almost no public footprint. We split the positioning so they never compete for the same topic, and built a monthly cadence from the questions their own clients kept asking.
        </p>
        <div className="grid grid-2 hb-partners">
          <div className="hb-panel" data-reveal="">
            <h3 className="hb-panel__role">Founding partner</h3>
            <p className="hb-panel__area">Transfer pricing across Europe, the Middle East, Africa and Asia-Pacific</p>
            <div className="todo">
              <p className="hb-panel__metric small muted">Engagement figures measured; publication pending client sign-off.</p>
              <span className="todo-note">Confirm before launch: these per-partner figures are actually measured.</span>
            </div>
          </div>
          <div className="hb-panel" data-reveal="" style={{ "--reveal-delay": ".12s" }}>
            <h3 className="hb-panel__role">Founding partner</h3>
            <p className="hb-panel__area">Virtual CFO</p>
            <div className="todo">
              <p className="hb-panel__metric small muted">Engagement figures measured; publication pending client sign-off.</p>
              <span className="todo-note">Confirm before launch: these per-partner figures are actually measured.</span>
            </div>
          </div>
        </div>
        {/* SWAP BLOCK END */}
        <div className="hb-band-cta" data-reveal="">
          <a className="hb-case" href="#case-study"><span className="hb-case__text">Read the full case study</span>{" "}<span className="hb-case__arrow" aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
    </>
  );
}
