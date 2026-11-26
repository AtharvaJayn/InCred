import { memo, useEffect, useRef } from "react";
import F from "../../lib/first180Data";
import { enabled, whileVisible, onLayout } from "../../lib/motion";

// The first 180 days (replaces First180.jsx, kept as a backup: see HIDDEN_SECTIONS.md).
// One picture tells it: a reach curve that draws itself across six months while a sun rises behind it.
// The stage pins (CSS sticky) and scrolling moves through the days: the curve and its milestones appear, the
// counters tick, and the panel below says what you'd see that month and what we'd be doing.
// Without motion, or on screens too short to pin, it is a plain page: the whole curve, then all six months.
// Every figure is illustrative and comes from lib/first180Data.js.

const W = 1000, H = 300;
const Y_MAX = 210 * 1.32; // headroom above the curve for the milestone labels
const toY = (v) => H - (v / Y_MAX) * H;
const LINE = F.REACH.map(([d, v], i) => (i ? "L" : "M") + ((d / 180) * W).toFixed(1) + " " + toY(v).toFixed(1)).join(" ");
const AREA = LINE + ` L${W} ${H} L0 ${H} Z`;

const TIER = { growth: "Practice Growth tier", addon: "Add-on, quoted separately" };
const MONTHS = [
  { title: "Foundation", from: 0, to: 30,
    see: ["Your profile rebuilt around one clear position", "Your first posts reach clearly more people than usual", "Then a short dip while LinkedIn learns your audience"],
    do: ["A positioning call and a full profile audit", "First posts drafted, fact-checked and tested"],
    note: "Most people stop posting during the dip. We don’t." },
  { title: "Recognised expertise", from: 31, to: 60, tier: "growth",
    see: ["Your own idea with a name: a framework or a recurring series", "Three to five posts a week", "New followers from your own industry"],
    do: ["We build the series with you", "Outreach to your target accounts begins"] },
  { title: "Momentum", from: 61, to: 90, tier: "growth",
    see: ["Followers growing by a clear percentage each month", "Replies to your outreach", "First messages from prospects who found you"],
    do: ["We qualify each conversation before it reaches you"] },
  { title: "Inbound", from: 91, to: 120, tier: "growth",
    see: ["Partnership enquiries", "People share their situation and ask for your view", "Leads by message, email and phone"],
    do: ["We route qualified leads to you"] },
  { title: "Community and stage", from: 121, to: 150, tier: "addon",
    see: ["A WhatsApp community of your own", "Invitations to speak"],
    do: ["We set up and run the community with you"] },
  { title: "Industry voice", from: 151, to: 180, tier: "addon",
    see: ["Your first event, hosted on Luma", "Peers treat you as a go-to voice on your subject", "300K+ impressions across the 180 days"],
    do: ["We support the event", "We plan the next 180 days with you"] },
];

// Milestones on the curve, in day order. `down` puts the label under the curve and `lift` (1 or 2) raises it a
// step or two above its neighbours', so labels never collide, even on narrow screens.
const FLAGS = [
  { day: 7, label: "First posts take off" },
  { day: 45, label: "Your series launches", lift: 1 },
  { day: 82, label: "A prospect messages you", lift: 2 },
  { day: 105, label: "Partnership enquiry", down: true },
  { day: 138, label: "Invited to speak" },
  { day: 165, label: "Your first event", down: true },
];

// Scroll share per month (month 1 holds the spike and the dip, so it gets more), plus a short hold at each end.
const WEIGHTS = [1.5, 1, 1, 1, 1, 1], LEAD = 0.2, HOLD = 0.45;
const TOTAL = LEAD + WEIGHTS.reduce((a, b) => a + b, 0) + HOLD;
// Must match the media query that turns the scene on in six-months.css.
const LIVE = "(min-height: 560px) and (min-width: 700px), (min-height: 720px)";

function dayAt(p) {
  let x = p * TOTAL - LEAD;
  if (x <= 0) return 0;
  for (let i = 0; i < WEIGHTS.length; i++) {
    if (x <= WEIGHTS[i]) return 30 * i + 30 * (x / WEIGHTS[i]);
    x -= WEIGHTS[i];
  }
  return 180;
}
function progressAt(m) {
  let x = LEAD;
  for (let i = 0; i < m; i++) x += WEIGHTS[i];
  return (x + (m ? WEIGHTS[m] * 0.12 : 0)) / TOTAL;
}
const monthAt = (day) => (day <= 30 ? 0 : Math.min(5, Math.ceil(day / 30) - 1));

function SixMonths() {
  const ref = useRef(null);

  useEffect(() => {
    const sec = ref.current;
    if (!sec || !enabled) return undefined;
    const mq = window.matchMedia(LIVE);
    const track = sec.querySelector(".sm-track"), pin = sec.querySelector(".sm-pin");
    const months = Array.from(sec.querySelectorAll(".sm-month"));
    const axis = Array.from(sec.querySelectorAll(".sm-ax"));
    const flags = Array.from(sec.querySelectorAll(".sm-flag"));
    const out = (k) => sec.querySelector(`[data-out="${k}"]`);
    const outDay = out("day"), outF = out("followers"), outI = out("impressions"), announcer = out("announce");
    const st = { prev: {}, live: false, timer: 0 }; // scene state: last values written, scene on/off, announce timer
    const put = (k, v, fn) => { if (st.prev[k] !== v) { st.prev[k] = v; fn(v); } };

    function render(day) {
      sec.style.setProperty("--p", (day / 180).toFixed(4));
      sec.style.setProperty("--dy", ((1 - F.reachAt(day) / Y_MAX) * 100).toFixed(2) + "%");
      const s = F.stateAt(day);
      put("day", s.dayInt, (v) => { outDay.textContent = v; });
      put("f", s.followersLabel, (v) => { outF.textContent = v; });
      put("i", s.impressionsLabel, (v) => { outI.textContent = v; });
      put("m", monthAt(day), (m) => {
        months.forEach((el, i) => el.classList.toggle("is-on", i === m));
        axis.forEach((el, i) => { el.classList.toggle("is-on", i === m); el.classList.toggle("is-past", i < m); });
        if (st.prev.spoken) {
          clearTimeout(st.timer);
          st.timer = setTimeout(() => { announcer.textContent = `Month ${m + 1} of 6: ${MONTHS[m].title}`; }, 450);
        }
        st.prev.spoken = true;
      });
      const n = FLAGS.filter((f) => day >= f.day).length;
      put("flags", n, (k) => flags.forEach((el, i) => {
        el.classList.toggle("is-on", i < k);
        el.classList.toggle("is-latest", i === k - 1);
      }));
    }

    function update() {
      if (!st.live) return;
      const tr = track.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const run = tr.height - pin.offsetHeight;
      render(dayAt(run > 0 ? Math.min(1, Math.max(0, (top - tr.top) / run)) : 0));
    }

    function setMode() {
      const next = mq.matches;
      if (next !== st.live) {
        st.live = next; st.prev = {};
        sec.classList.toggle("is-live", next);
        if (!next) {
          sec.style.removeProperty("--p"); sec.style.removeProperty("--dy");
          axis.forEach((el) => el.classList.remove("is-on", "is-past"));
          flags.forEach((el) => el.classList.remove("is-on", "is-latest"));
        }
      }
      update();
    }

    const offScroll = whileVisible(sec, update, 200);
    const offLayout = onLayout(setMode);
    mq.addEventListener("change", setMode);
    setMode();
    return () => {
      offScroll(); offLayout(); mq.removeEventListener("change", setMode); clearTimeout(st.timer);
      sec.classList.remove("is-live"); sec.style.removeProperty("--p"); sec.style.removeProperty("--dy");
    };
  }, []);

  // Month buttons: in the scroll scene they travel to that month; on the plain page they jump to its row.
  const goMonth = (m) => {
    const sec = ref.current;
    if (!sec) return;
    if (sec.classList.contains("is-live")) {
      const track = sec.querySelector(".sm-track"), pin = sec.querySelector(".sm-pin");
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const y = track.getBoundingClientRect().top + window.scrollY - top + progressAt(m) * (track.offsetHeight - pin.offsetHeight);
      window.scrollTo({ top: Math.round(y) + 1 });
    } else {
      sec.querySelector("#sm-m" + (m + 1))?.scrollIntoView({ block: "start" });
    }
  };

  return (
    <section className="sm" id="first-180" aria-labelledby="sm-h" ref={ref}>
      <div className="wrap sm-head">
        <p className="sm-kicker">The first 180 days</p>
        <h2 id="sm-h">What your first six months look like.{" "}<em>From an empty profile to a voice in your field.</em></h2>
        <p className="sm-lede">
          An example engagement, month by month: what you would see on your profile, and what we would be doing behind it.
          The profile and every number here are illustrative.
        </p>
      </div>

      <div className="sm-track">
        <div className="sm-pin">
          <div className="wrap sm-stage">
            <div className="sm-bar" aria-hidden="true">
              <p className="sm-day"><span className="sm-day__word">Day</span>{" "}<span data-out="day">0</span><span className="sm-day__of"> of 180</span></p>
              <dl className="sm-stats">
                <div><dt>Followers</dt><dd data-out="followers">1,000</dd></div>
                <div><dt>Impressions</dt><dd data-out="impressions">0</dd></div>
              </dl>
              <span className="sm-tag">Illustrative</span>
            </div>

            <div className="sm-chart" aria-hidden="true">
              <div className="sm-sunbox"><span className="sm-sun" /></div>
              <span className="sm-dip"><span className="sm-dip__label">The dip</span></span>
              <svg className="sm-ghost" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" focusable="false"><path d={LINE} /></svg>
              <div className="sm-drawn">
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" focusable="false">
                  <defs>
                    <linearGradient id="sm-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop className="sm-stop-a" offset="0" />
                      <stop className="sm-stop-b" offset="1" />
                    </linearGradient>
                  </defs>
                  <path className="sm-area" d={AREA} />
                  <path className="sm-line" d={LINE} />
                </svg>
              </div>
              <span className="sm-scrub" />
              <span className="sm-dot" />
              <ul className="sm-flags">
                {FLAGS.map((f) => {
                  const x = f.day / 180;
                  const cls = "sm-flag" + (f.down ? " sm-flag--down" : "") + (f.lift ? " sm-flag--lift" + f.lift : "") + (x < 0.1 ? " sm-flag--start" : x > 0.88 ? " sm-flag--end" : "");
                  return (
                    <li className={cls} key={f.day} style={{ "--x": x.toFixed(4), "--y": (1 - F.reachAt(f.day) / Y_MAX).toFixed(4) }}>
                      <span className="sm-flag__pin" />
                      <span className="sm-flag__label">{f.label}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="sm-sr">
              Illustrative chart of daily reach over 180 days: a spike in the first week, a dip in weeks two and three,
              then a steady climb, with milestones from your first posts to hosting your first event.
            </p>

            <ol className="sm-axis">
              {MONTHS.map((m, i) => (
                <li key={m.title}>
                  <button type="button" className="sm-ax" onClick={() => goMonth(i)} aria-label={`Month ${i + 1}: ${m.title}`}>
                    <span className="sm-ax__long">Month </span><span className="sm-ax__short">M</span>{i + 1}
                  </button>
                </li>
              ))}
            </ol>

            <div className="sm-months">
              {MONTHS.map((m, i) => (
                <article className={"sm-month" + (i === 0 ? " is-on" : "")} id={"sm-m" + (i + 1)} key={m.title} aria-labelledby={"sm-m" + (i + 1) + "-h"}>
                  <header className="sm-month__head">
                    <p className="sm-month__n">Month {i + 1}</p>
                    <h3 className="sm-month__title" id={"sm-m" + (i + 1) + "-h"}>{m.title}</h3>
                    <p className="sm-month__days">Days {m.from}–{m.to}</p>
                  </header>
                  <div className="sm-col">
                    <h4 className="sm-col__h">What you’ll see</h4>
                    <ul>{m.see.map((t) => <li key={t}>{t}</li>)}</ul>
                  </div>
                  <div className="sm-col">
                    <h4 className="sm-col__h">What we do{m.tier ? <span className="sm-tier">{TIER[m.tier]}</span> : null}</h4>
                    <ul>{m.do.map((t) => <li key={t}>{t}</li>)}</ul>
                    {m.note ? <p className="sm-note">{m.note}</p> : null}
                  </div>
                </article>
              ))}
            </div>
            <p className="sm-sr" aria-live="polite" data-out="announce" />
          </div>
        </div>
      </div>

      <div className="wrap sm-end">
        <h3 className="sm-end__h">Day 0 and day 180, <em>side by side.</em></h3>
        <table className="sm-vs">
          <caption className="sm-sr">Illustrative comparison of a profile on day 0 and on day 180</caption>
          <thead>
            <tr><td /><th scope="col">Day 0</th><th scope="col" className="sm-vs__lit">Day 180</th></tr>
          </thead>
          <tbody>
            {F.FINALE.rows.map((r) => (
              <tr key={r.label}><th scope="row">{r.label}</th><td>{r.before}</td><td className="sm-vs__lit">{r.after}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="sm-end__cta">
          <a className="btn btn--cream" href="#audit">Get a free profile audit</a>
          <p className="sm-end__note">Illustrative journey. Real results depend on your niche, starting point and consistency.</p>
        </div>
      </div>
    </section>
  );
}

export default memo(SixMonths);
