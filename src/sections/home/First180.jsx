import { memo, useRef } from "react";
import useFirst180 from "../../hooks/useFirst180";

// The First 180 Days. The markup is the static fallback (the full phase list); useFirst180 turns it into the
// desktop scroll-scrub / phone slider. Memoised with no props so React never re-renders over the imperative frames.
function First180() {
  const sectionRef = useRef(null);
  useFirst180(sectionRef);
  return (
    <>
    <section className="section f180" id="first-180" aria-labelledby="f180-h" ref={sectionRef}>
      <div className="wrap">
        <header className="section-head f180-head">
          <p className="eyebrow">The first 180 days</p>
          <h2 id="f180-h">What the first six months look like.{" "}<em>From an empty profile to a voice in your field.</em></h2>
          <p className="lede">
            Move through an example engagement, day by day: what you would see on your profile, and what we would be doing behind it. The profile is an illustration, not a client.
          </p>
        </header>
      </div>
      <div className="f180-track">
        <div className="f180-stage" id="f180-stage">
          <div className="wrap f180-grid">
            <div className="f180-dash">
              <div className="f180-top" aria-hidden="true">
                <span className="f180-odo">
                  <span className="f180-odo__word">Day</span>
                  <span className="f180-odo__digits">
                    <span className="f180-odo__col"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span></span>
                    <span className="f180-odo__col"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span></span>
                    <span className="f180-odo__col"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span></span>
                  </span>
                </span>
                <p className="f180-top__phase"><span className="f180-top__n" /><span className="f180-top__title" /></p>
                <div className="f180-rail">
                  <span className="f180-rail__fill" />
                  <span className="f180-rail__mark" style={{ "--at": "0.0000" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.1089" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.2079" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.3564" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.4554" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.5545" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.6535" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.7525" }} />
                  <span className="f180-rail__mark" style={{ "--at": "0.8515" }} />
                </div>
              </div>
              <div className="f180-card" aria-hidden="true">
                <span className="f180-card__tag">Illustrative</span>
                <div className="f180-banner"><span className="f180-banner__new" /></div>
                <div className="f180-id">
                  <span className="f180-avatar">YN</span>
                  <div className="f180-id__text">
                    <p className="f180-name">Your name</p>
                    <p className="f180-headline" data-out="headline">Partner</p>
                    <p className="f180-about" data-out="about">No About section yet.</p>
                  </div>
                </div>
                <dl className="f180-stats"><div><dt>Followers</dt><dd data-out="followers">1,000</dd></div><div><dt>Impressions since day 0</dt><dd data-out="impressions">0</dd></div></dl>
                <div className="f180-spark">
                  <p className="f180-mini">Daily reach</p>
                  <div className="f180-spark__plot">
                    <svg viewBox="0 0 300 64" preserveAspectRatio="none" focusable="false"><line className="f180-spark__base" x1="0" y1="63" x2="300" y2="63" /><path className="f180-spark__line" d="" /></svg>
                    {" "}
                    <span className="f180-spark__dot" />
                  </div>
                </div>
                <div className="f180-slot">
                  <div className="f180-feed">
                    <p className="f180-mini">Activity</p>
                    <p className="f180-feed__empty">No activity yet.</p>
                    <ul className="f180-feed__list">
                      <li className="f180-act" data-day="8" style={{ order: "-8" }}><span className="f180-act__dot" />24 reactions on your post</li>
                      <li className="f180-act" data-day="25" style={{ order: "-25" }}><span className="f180-act__dot" />12 new comments from finance leaders</li>
                      <li className="f180-act" data-day="75" style={{ order: "-75" }}><span className="f180-act__dot" />3 replies to your outreach</li>
                      <li className="f180-act" data-day="100" style={{ order: "-100" }}><span className="f180-act__dot" />Partnership enquiry</li>
                      <li className="f180-act" data-day="108" style={{ order: "-108" }}><span className="f180-act__dot" />New email from a prospect</li>
                      <li className="f180-act" data-day="115" style={{ order: "-115" }}><span className="f180-act__dot" />Call request from a prospect</li>
                    </ul>
                  </div>
                  <div className="f180-note">
                    <p className="f180-note__label">The settle</p>
                    <p className="f180-note__text">LinkedIn is learning who your audience is. This is where most people stop posting. We don't.</p>
                  </div>
                </div>
                <ul className="f180-features">
                  <li className="f180-feat f180-feat--post" data-id="post" style={{ order: "-4" }}>
                    <span className="f180-feat__icon" />
                    {" "}
                    <span className="f180-feat__text"><span className="f180-feat__title">Draft post</span><span className="f180-feat__sub" /></span>
                    {" "}
                    <span className="f180-chip">Tested before posting ✓</span>
                  </li>
                  <li className="f180-feat f180-feat--series" data-id="series" style={{ order: "-45" }}>
                    <span className="f180-feat__icon" />
                    {" "}
                    <span className="f180-feat__text"><span className="f180-feat__title">Your series: ‘Tax in 60 seconds’</span><span className="f180-feat__sub">A named, recurring series</span></span>
                    {" "}
                    <span className="f180-chip" />
                  </li>
                  <li className="f180-feat f180-feat--dm" data-id="dm" style={{ order: "-82" }}>
                    <span className="f180-feat__icon" />
                    {" "}
                    <span className="f180-feat__text">
                      <span className="f180-feat__title">Message from a finance director</span>
                      <span className="f180-feat__sub">“Read your series on cross-border tax. Could we talk about our India–UAE set-up?”</span>
                    </span>
                    {" "}
                    <span className="f180-chip" />
                  </li>
                  <li className="f180-feat f180-feat--community" data-id="community" style={{ order: "-128" }}>
                    <span className="f180-feat__icon" />
                    {" "}
                    <span className="f180-feat__text"><span className="f180-feat__title">WhatsApp community · 140 members</span><span className="f180-feat__sub">Your own group of peers and clients</span></span>
                    {" "}
                    <span className="f180-chip" />
                  </li>
                  <li className="f180-feat f180-feat--speak" data-id="speak" style={{ order: "-138" }}>
                    <span className="f180-feat__icon" />
                    {" "}
                    <span className="f180-feat__text"><span className="f180-feat__title">Invited to speak</span><span className="f180-feat__sub">A panel on cross-border tax</span></span>
                    {" "}
                    <span className="f180-chip" />
                  </li>
                  <li className="f180-feat f180-feat--event" data-id="event" style={{ order: "-165" }}>
                    <span className="f180-feat__icon" />
                    {" "}
                    <span className="f180-feat__text"><span className="f180-feat__title">Hosting on Luma</span><span className="f180-feat__sub">Your first event · Ticket</span></span>
                    {" "}
                    <span className="f180-chip" />
                  </li>
                </ul>
              </div>
              {/* Big day counter above the phase panel (desktop). Same odometer, driven by the same render. */}
              <div className="f180-big" aria-hidden="true">
                <span className="f180-odo f180-odo--big">
                  <span className="f180-odo__word">Day</span>
                  <span className="f180-odo__digits">
                    <span className="f180-odo__col"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span></span>
                    <span className="f180-odo__col"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span></span>
                    <span className="f180-odo__col"><span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>0</span></span>
                  </span>
                </span>
              </div>
            </div>
            <ol className="f180-list" role="list">
              <li className="f180-phase" data-phase="0">
                <div className="f180-phase__when"><span className="eyebrow">Phase 1 of 9</span>{" "}<span className="f180-phase__days">Days 0–4</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Foundation</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li>Your profile rebuilt around <mark className="f180-key">one clear position</mark></li><li>Three or four <mark className="f180-key">content pillars</mark> drawn from your own work</li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do</h4>
                      <ul className="f180-phase__list"><li>An audit of your profile and a <mark className="f180-key">positioning call</mark></li><li>Your first posts, <mark className="f180-key">drafted and tested</mark> before they go live</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 4: 1,000 followers · 0 impressions · New on the profile: Rebuilt banner, headline and About; a tested draft</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="1">
                <div className="f180-phase__when"><span className="eyebrow">Phase 2 of 9</span>{" "}<span className="f180-phase__days">Days 5–10</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">First spark</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col"><h4 className="f180-phase__h">What you see</h4><ul className="f180-phase__list"><li>Your first posts reach <mark className="f180-key">clearly more people</mark> than your usual</li></ul></div>
                    <div className="f180-phase__col"><h4 className="f180-phase__h">What we do</h4><ul className="f180-phase__list"><li>We publish on the <mark className="f180-key">agreed schedule</mark></li><li>We reply to <mark className="f180-key">every comment</mark></li></ul></div>
                  </div>
                  <p className="f180-phase__by"><span className="f180-tag">Illustrative</span>{" "}<span>By day 10: 1,060 followers · 8K impressions · New on the profile: 24 reactions on your post</span></p>
                </div>
              </li>
              <li className="f180-phase f180-phase--dip" data-phase="2">
                <div className="f180-phase__when"><span className="eyebrow">Phase 3 of 9</span>{" "}<span className="f180-phase__days">Days 11–20</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">The settle</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li><mark className="f180-key">Reach dips</mark> while LinkedIn learns who your audience is</li><li>This is <mark className="f180-key">expected</mark>, and it passes</li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do</h4>
                      <ul className="f180-phase__list"><li>We <mark className="f180-key">hold the cadence</mark></li><li>We <mark className="f180-key">adjust formats</mark> to what the first posts showed</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__note"><span className="f180-note__label">The settle</span>{" "}LinkedIn is learning who your audience is. This is where most people stop posting. We don't.</p>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 20: 1,075 followers · 13K impressions · New on the profile: The reach dip, and why it happens</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="3">
                <div className="f180-phase__when"><span className="eyebrow">Phase 4 of 9</span>{" "}<span className="f180-phase__days">Days 21–30</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Stabilise</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li>New followers from <mark className="f180-key">your own industry</mark></li><li>Real comments from <mark className="f180-key">peers and prospects</mark>, not just friends</li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do{" "}<span className="f180-tier">Add-on, quoted separately</span></h4>
                      <ul className="f180-phase__list"><li>Daily comments on the <mark className="f180-key">accounts your buyers follow</mark></li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 30: 1,140 followers · 22K impressions · New on the profile: 12 new comments from finance leaders</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="4">
                <div className="f180-phase__when"><span className="eyebrow">Phase 5 of 9</span>{" "}<span className="f180-phase__days">Days 31–60</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Recognised expertise</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li>Your own <mark className="f180-key">idea with a name</mark>: a framework or a recurring series</li><li><mark className="f180-key">Three to five posts</mark> a week</li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do{" "}<span className="f180-tier">Practice Growth tier</span></h4>
                      <ul className="f180-phase__list"><li>We build your <mark className="f180-key">framework or series</mark> with you</li><li>Outreach to your <mark className="f180-key">target accounts</mark> begins</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 60: 1,450 followers · 60K impressions · New on the profile: Your series: ‘Tax in 60 seconds’</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="5">
                <div className="f180-phase__when"><span className="eyebrow">Phase 6 of 9</span>{" "}<span className="f180-phase__days">Days 61–90</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Momentum</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li>Followers growing by a <mark className="f180-key">clear percentage</mark> each month</li><li><mark className="f180-key">Replies</mark> to outreach</li><li>Your first messages from <mark className="f180-key">prospects who found you</mark></li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do{" "}<span className="f180-tier">Practice Growth tier</span></h4>
                      <ul className="f180-phase__list"><li>We <mark className="f180-key">qualify each conversation</mark> before it reaches you</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 90: 1,900 followers · 105K impressions · New on the profile: A first message from a prospect; 3 outreach replies</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="6">
                <div className="f180-phase__when"><span className="eyebrow">Phase 7 of 9</span>{" "}<span className="f180-phase__days">Days 91–120</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Inbound</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li><mark className="f180-key">Partnership enquiries</mark></li><li>People share their situation and <mark className="f180-key">ask for your view</mark></li><li><mark className="f180-key">Leads arrive</mark> by message, email and phone</li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do{" "}<span className="f180-tier">Practice Growth tier</span></h4>
                      <ul className="f180-phase__list"><li>We route <mark className="f180-key">qualified leads</mark> to you</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 120: 2,500 followers · 160K impressions · New on the profile: A partnership enquiry, an email and a call request</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="7">
                <div className="f180-phase__when"><span className="eyebrow">Phase 8 of 9</span>{" "}<span className="f180-phase__days">Days 121–150</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Community and stage</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col"><h4 className="f180-phase__h">What you see</h4><ul className="f180-phase__list"><li>A <mark className="f180-key">WhatsApp community</mark> of your own</li><li><mark className="f180-key">Invitations to speak</mark></li></ul></div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do{" "}<span className="f180-tier">Add-on, quoted separately</span></h4>
                      <ul className="f180-phase__list"><li>We set up and <mark className="f180-key">run the community</mark> with you</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by">
                    <span className="f180-tag">Illustrative</span>
                    {" "}
                    <span>By day 150: 3,100 followers · 225K impressions · New on the profile: Invited to speak; WhatsApp community · 140 members</span>
                  </p>
                </div>
              </li>
              <li className="f180-phase" data-phase="8">
                <div className="f180-phase__when"><span className="eyebrow">Phase 9 of 9</span>{" "}<span className="f180-phase__days">Days 151–180</span></div>
                <div className="f180-phase__body">
                  <h3 className="f180-phase__title">Industry voice</h3>
                  <div className="f180-phase__cols">
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What you see</h4>
                      <ul className="f180-phase__list"><li>Your <mark className="f180-key">first event</mark>, hosted on Luma</li><li>Peers treat you as a <mark className="f180-key">go-to voice</mark> on your subject</li><li><mark className="f180-key">300K+ impressions</mark> across the 180 days</li></ul>
                    </div>
                    <div className="f180-phase__col">
                      <h4 className="f180-phase__h">What we do{" "}<span className="f180-tier">Add-on, quoted separately</span></h4>
                      <ul className="f180-phase__list"><li>We <mark className="f180-key">support the event</mark></li><li>We plan the <mark className="f180-key">next 180 days</mark> with you</li></ul>
                    </div>
                  </div>
                  <p className="f180-phase__by"><span className="f180-tag">Illustrative</span>{" "}<span>By day 180: 3,800 followers · 300K+ impressions · New on the profile: Your event ticket on Luma</span></p>
                </div>
              </li>
            </ol>
          </div>
        </div>
        <div className="f180-spacer" aria-hidden="true" />
      </div>
      <p className="f180-sr" aria-live="polite" id="f180-announce" />
      <div className="wrap">
        <div className="card f180-finale" id="f180-finale">
          <div className="f180-finale__head"><h3>Day 0 and day 180{" "}<em>side by side.</em></h3><span className="f180-tag">Illustrative</span></div>
          <table className="f180-vs">
            <thead><tr><td /><th scope="col">Day 0</th><th scope="col">Day 180</th></tr></thead>
            <tbody>
              <tr><th scope="row">Followers</th><td className="f180-vs__before">1,000</td><td className="f180-vs__after">3,800</td></tr>
              <tr><th scope="row">Impressions</th><td className="f180-vs__before">0</td><td className="f180-vs__after">300K+</td></tr>
              <tr><th scope="row">Inbound messages</th><td className="f180-vs__before">None</td><td className="f180-vs__after">Messages, emails and calls from prospects</td></tr>
              <tr><th scope="row">Community</th><td className="f180-vs__before">None</td><td className="f180-vs__after">WhatsApp community · 140 members</td></tr>
              <tr><th scope="row">Invitations</th><td className="f180-vs__before">None</td><td className="f180-vs__after">Invited to speak; hosting your own event</td></tr>
            </tbody>
          </table>
          <p className="f180-finale__cta"><a className="btn btn--primary" href="#audit">Get a free profile audit</a></p>
        </div>
        <p className="f180-disclaimer small muted">Illustrative journey. Real results depend on your niche, starting point and consistency.</p>
      </div>
    </section>
    </>
  );
}

export default memo(First180);
