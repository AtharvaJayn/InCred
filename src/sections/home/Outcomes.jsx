export default function Outcomes() {
  return (
    <>
    <section className="section" id="outcomes" aria-labelledby="hb-outcomes-h">
      <div className="wrap">
        <div className="section-head" data-reveal=""><h2 id="hb-outcomes-h">Three things a working profile should{" "}<em>actually produce.</em></h2></div>
        <div className="grid grid-3">
          <article className="card hb-outcome" data-reveal="">
            <h3 className="hb-card-title">Inbound advisory clients</h3>
            <p className="muted">Enquiries that arrive already knowing your specialism, so the first call is about scope rather than whether you are credible. Fewer introductions to chase.</p>
          </article>
          <article className="card hb-outcome" data-reveal="" style={{ "--reveal-delay": ".12s" }}>
            <h3 className="hb-card-title">Cross-border credibility</h3>
            <p className="muted">
              A partner in Dubai, London or New York can read your thinking before they meet you. For an India-based firm selling internationally, the profile is the due diligence.
            </p>
          </article>
          <article className="card hb-outcome" data-reveal="" style={{ "--reveal-delay": ".24s" }}>
            <h3 className="hb-card-title">Invitations</h3>
            <p className="muted">Panels, conference slots, podcasts, advisory and board seats. The compounding asset — it keeps paying after the retainer ends.</p>
          </article>
        </div>
      </div>
    </section>
    </>
  );
}
