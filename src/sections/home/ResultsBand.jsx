import { useRef } from "react";
import useSlideRows from "../../hooks/useSlideRows";

// Results band: one result from every case study in the case-studies doc (1–16 and 2A), in two rows of
// big type (one solid, one outlined) that scroll on their own at a steady speed, in opposite directions.
// Clients are named by role, not by name. Each result has a small line icon in a square box in front of it.
const ROWS = [
  {
    kind: "solid",
    items: [
      ["A CA chose a CA for his brand", "Financial advisor, CA & INSEAD MBA", "Credibility first", "shield"],
      ["1M+ impressions", "Financial advisor", "4,000 to 8,000 followers in two months", "trend"],
      // HIDDEN 7 Nov 2026 (taken out of the band): ["Letters to My Daughters", "Financial advisor", "A content IP of his own", "book"],
      ["Discovery calls from LinkedIn", "Wellness founder", "Retreats in Bali, Nepal & Meghalaya", "phone"],
      ["Sounded like the founder", "Wellness founder", "Not like the ghostwriter", "mic"],
      ["5–6 discovery calls a week", "Wellness founder", "Intent-based outreach", "calendar"],
      ["100+ reactions per post", "Career counsellor", "No paid promotion", "thumb"],
      ["Featured in LinkedIn News", "Career counsellor", "Page with 8M+ followers", "news"],
      ["10 referrals from one client", "Career counsellor", "Six-month engagement", "users"],
    ],
  },
  {
    kind: "outline",
    items: [
      ["Built around his comfort zone", "Transfer pricing expert", "Introverted, never pushed", "feather"],
      ["250+ reactions on transfer pricing", "Transfer pricing expert", "100K impressions", "bars"],
      ["5,000 to 13,000 followers", "Transfer pricing expert", "8–9 calls booked", "userplus"],
      ["51,000 impressions with 70 followers", "Data-centre industry", "Research-led content", "eye"],
      ["C-suite access", "Data-centre industry", "India’s leading companies", "key"],
      ["4,500 reactions on one post", "CA, educator & recruiter", "1 lakh impressions in a day", "heart"],
      ["A voice of his own", "CA, educator & recruiter", "Stories behind the teaching", "chat"],
      ["12K to 22K followers", "Recruiter for CAs", "Without hiring announcements", "growth"],
    ],
  },
];

// Line icons for each result (24x24, drawn with the row's colour). Each one says what the result is about.
const ICONS = {
  shield: <><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z" /><path d="M8.8 12.2l2.2 2.2 4.2-4.6" /></>,
  trend: <><path d="M3 20h18" /><path d="M4 16l5-5 4 3 7-8" /><path d="M15 6h5v5" /></>,
  book: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" /><path d="M12 6.5v13" /></>,
  phone: <><path d="M5 4h3.5l1.5 4-2 1.3a10 10 0 005.7 5.7L15 13l4 1.5V18a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0013 0" /><path d="M12 17.5V21" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /><path d="M8 13.5h2M14 13.5h2M8 16.5h2" /></>,
  thumb: <><path d="M7.5 10.5V20H4.5v-9.5h3z" /><path d="M7.5 10.5l3.5-6.5a2 2 0 012 2.3l-.6 3.2H18a2 2 0 012 2.3l-1.2 6.5a2 2 0 01-2 1.7H7.5" /></>,
  news: <><rect x="3.5" y="4.5" width="14" height="15" rx="1.5" /><path d="M17.5 8.5h3V18a1.5 1.5 0 01-3 0" /><path d="M7 8.5h7M7 12h7M7 15.5h4" /></>,
  users: <><circle cx="9" cy="8.5" r="3.2" /><path d="M3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2" /><path d="M15.5 5.6a3 3 0 010 5.8M17.5 14.6c1.8.6 3 2.3 3.5 4.9" /></>,
  feather: <><path d="M20 4c-7 0-12 4.5-13 12l-2 4" /><path d="M20 4c0 7-4.5 12-11.5 12" /><path d="M9.5 13.5L14 9" /></>,
  bars: <><path d="M3 20h18" /><path d="M6.5 20v-6M11 20V9.5M15.5 20v-8M20 20V5" /></>,
  userplus: <><circle cx="10" cy="8.5" r="3.5" /><path d="M3.5 20c.7-3.6 3.3-5.7 6.5-5.7 1.6 0 3 .5 4.1 1.4" /><path d="M18 13.5v6M15 16.5h6" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  key: <><circle cx="8" cy="14" r="4" /><path d="M11 11l8.5-8.5M16 6l2.5 2.5M14 8l2 2" /></>,
  heart: <><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.5 15.4 12 20 12 20z" /></>,
  chat: <><path d="M4 5.5h16v10H10l-4.5 3.5v-3.5H4z" /><path d="M8 10.5h8" /></>,
  growth: <><path d="M3 20h18" /><path d="M5 20v-4M9.5 20v-7M14 20v-9.5" /><path d="M17 4.5l3 3-3 3M13 7.5h7" /></>,
};
const Icon = ({ name }) => (
  <span className="rb-ico" aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">{ICONS[name]}</svg>
  </span>
);

function Row({ kind, items, copy }) {
  return items.map(([big, who, what, icon], i) => (
    <span className="rb-item" key={copy + "-" + i}>
      <Icon name={icon} />
      <span className={"rb-big rb-big--" + kind}>{big}</span>
      <span className="rb-meta"><span>{who}</span><i aria-hidden="true" /><span>{what}</span></span>
    </span>
  ));
}

export default function ResultsBand() {
  const ref = useRef(null);
  useSlideRows(ref);

  return (
    <section className="rb rb--peach" id="results" aria-labelledby="rb-h" ref={ref}>
      {/* REPLACED (8 Nov 2026): the section is now named by the heading below; it was
      <section className="rb" id="results" aria-label="What our clients’ LinkedIn did next" ref={ref}> */}
      {/* the heading row below is hidden, so the section takes its name from aria-label (was aria-labelledby="rb-title") */}
      {/* HIDDEN (7 Nov 2026): the title and the "Read the case studies" link above the moving rows. See HIDDEN_SECTIONS.md.
      <div className="wrap rb-head">
        <h2 className="rb-title" id="rb-title">What our clients’ LinkedIn did next</h2>
        <a className="rb-link" href="#case-study">Read the case studies</a>
      </div>
      */}
      {/* 8 Nov 2026: a heading that carries on from "We have worked with" above */}
      <div className="wrap"><h2 className="rb-h" id="rb-h">And generated great results</h2></div>
      <ul className="rb-sr">
        {ROWS.flatMap((r) => r.items).map(([big, who, what]) => <li key={big}>{big}: {who}, {what}.</li>)}
      </ul>
      <div className="rb-rows" aria-hidden="true">
        {ROWS.map((r) => (
          <div className={"rb-row rb-row--" + r.kind} key={r.kind}>
            <div className="rb-track">
              <Row kind={r.kind} items={r.items} copy="a" />
              <Row kind={r.kind} items={r.items} copy="b" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
