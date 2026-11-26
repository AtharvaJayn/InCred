export default function Pricing() {
  return (
    <>
    <section className="section" id="pricing" aria-labelledby="hb-pricing-h">
      <div className="wrap">
        <div className="section-head" data-reveal=""><h2 id="hb-pricing-h">Published, because{" "}<em>you shouldn't have to ask.</em></h2></div>
        <div className="grid grid-4 hb-tiers">
          <div className="hb-tierwrap" data-reveal="">
            <article className="card hb-tier">
              <h3 className="hb-tier__name">Positioning Sprint</h3>
              <p className="hb-price"><span className="stat">$600</span><span className="hb-price__per">one-time</span></p>
              <ul className="hb-incl"><li>90-minute session with Disha</li><li>Positioning and narrative</li><li>Full profile rebuild</li><li>A 90-day content plan you can run yourself</li></ul>
              <a className="btn btn--secondary hb-tier__cta" href="#audit">Start with the audit</a>
            </article>
          </div>
          <div className="hb-tierwrap" data-reveal="" style={{ "--reveal-delay": ".1s" }}>
            <article className="card hb-tier hb-tier--lead">
              <p className="hb-tier__label">Most firms start here</p>
              <h3 className="hb-tier__name">Authority</h3>
              <p className="hb-price"><span className="stat">$1,200</span><span className="hb-price__per">/mo</span></p>
              <ul className="hb-incl"><li>Strategy</li><li>Weekly interview</li><li>12 posts a month</li><li>Profile</li><li>Inbound engagement</li><li>Monthly report</li></ul>
              <a className="btn btn--primary hb-tier__cta" href="#audit">Start with the audit</a>
            </article>
          </div>
          <div className="hb-tierwrap" data-reveal="" style={{ "--reveal-delay": ".2s" }}>
            <article className="card hb-tier">
              <h3 className="hb-tier__name">Practice Growth</h3>
              <p className="hb-price"><span className="stat">$2,200</span><span className="hb-price__per">/mo</span></p>
              <ul className="hb-incl"><li>Everything in Authority</li><li>ICP outreach from your profile</li><li>Inbox qualification</li><li>Calls booked into your calendar</li></ul>
              <a className="btn btn--secondary hb-tier__cta" href="#audit">Start with the audit</a>
            </article>
          </div>
          <div className="hb-tierwrap" data-reveal="" style={{ "--reveal-delay": ".3s" }}>
            <article className="card hb-tier">
              <h3 className="hb-tier__name">Firm</h3>
              <p className="hb-price"><span className="hb-price__from">from</span><span className="stat">$3,500</span><span className="hb-price__per">/mo</span></p>
              <ul className="hb-incl"><li>Two or more partners</li><li>Shared firm narrative</li><li>Design and video</li></ul>
              <a className="btn btn--secondary hb-tier__cta" href="#audit">Start with the audit</a>
            </article>
          </div>
        </div>
        <div className="hb-terms" data-reveal="">
          <p className="prose hb-terms__text">
            Ninety days to start, then month to month with 30 days' notice. Ninety days is the minimum honest window to judge a personal brand. PR and podcast placement are priced per placement, not bundled — anyone including them in a monthly retainer is either under-delivering or losing money.
          </p>
          <p className="eyebrow hb-terms__scarcity">We take three new clients a month.</p>
        </div>
      </div>
    </section>
    </>
  );
}
