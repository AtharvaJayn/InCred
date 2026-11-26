import { useEffect, useRef, useState } from 'react';
import CopyButton from '../../components/CopyButton';
import CallButton from '../../components/CallButton.jsx';
import { enabled } from '../../lib/motion';

// REPLACED (8 Nov 2026) with the seven questions from incred-co-case-study-faq.zip (src/pages/FAQs.jsx).
// Sentences that were notes for the agency rather than for visitors are left out:
//   01 "Provisional answer — confirm the agency's actual process."
//   02 "The final balance should reflect the agency's approved workflow."
//   04 "Exact scope and approval processes need agency confirmation."
// 05 keeps the 120-minute wording approved on 8 Nov instead of the zip's "The time commitment depends on the service scope."
const FAQS = [
  ['01', 'How can a team of young writers represent the voice of senior executives?', "We begin by learning the executive’s language, experiences, opinions and professional context. Through structured conversations, research and iterative editing, we build a voice guide that keeps drafts grounded in the client’s perspective."],
  ['02', 'Do you research content on my behalf or is it completely based on interviews?', "A content programme can combine executive interviews, independent research, industry developments and the client’s own expertise."],
  ['03', 'How do you make sure the content sounds like me?', 'We learn from existing writing, interviews, preferred vocabulary, opinions and feedback. Drafts are reviewed and refined so the voice becomes more consistent over time.'],
  ['04', 'Do you manage comments and LinkedIn engagement?', 'Engagement support may include identifying relevant conversations, preparing thoughtful responses and helping maintain a consistent presence.'],
  ['05', 'How much time do I need to invest every week?', 'The intention is to make the process manageable through planned interviews, focused inputs and an agreed approval rhythm. About one hundred and twenty minutes a month. The work begins with a positioning session of sixty to ninety minutes. After that, we try to stick to one hundred and twenty minutes a month.'],
  ['06', 'Is ghostwriting confidential?', 'Confidentiality is central to this service positioning. Client identities and working arrangements are not disclosed publicly unless explicit permission has been provided.'],
  ['07', 'How do you measure performance?', 'Performance can be reviewed through agreed reporting periods and metrics such as impressions, members reached, engagement, follower growth, profile activity and relevant conversations.'],
];

// Previous questions (before 8 Nov 2026), kept for reference:
// const FAQS = [
//   ['01', 'What are the compliance limits on what you write?', "Disha is a chartered accountant, so compliance is built in rather than checked at the end. We already know what a practising professional cannot claim, cannot promise, and cannot publish about a client. We work within your professional body's rules on advertising and solicitation, and client confidentiality comes before any story. Nothing publishes without your sign-off."],
//   ['02', 'Who approves the posts?', 'You do. Posts arrive in a shared document in batches, and you approve, edit or reject each one. Nothing publishes without your sign-off.'],
//   ['03', 'Will it sound like me, or like AI?', 'The drafts start from your own work: the questions your clients keep asking, the regulation that just moved, and your interviews with us. A twenty-minute conversation about a technical issue becomes a post that holds up in front of your peers. You see every draft before it goes out, and anything that does not sound like you gets edited or rejected.'],
//   // REPLACED (8 Nov 2026) with new wording:
//   // ['04', 'How much of my time does it take?', 'About forty-five minutes of conversation a month, and about two hours in all once you count reviewing drafts. The work begins with a positioning session of sixty to ninety minutes. After that, the monthly plan is built from your actual work.'],
//   ['04', 'How much of my time does it take?', 'About one hundred and twenty minutes a month. The work begins with a positioning session of sixty to ninety minutes. After that, we try to stick to one hundred and twenty minutes a month.'],
//   // REPLACED (8 Nov 2026) to match the US, UAE and Europe markets used elsewhere on the site:
//   // ['05', 'Why an India-based team for a UAE or UK client?', 'Working hours overlap with the Gulf and with UK mornings. The writer is also a chartered accountant, who reads the same regulation your clients do.'],
//   // HIDDEN (8 Nov 2026), see HIDDEN_SECTIONS.md #17; the questions after it are renumbered (06-08 became 05-07):
//   // ['05', 'Why an India-based team for a US, UAE or European client?', 'Our working day overlaps with the Gulf, with European mornings and with US evenings. The writer is also a chartered accountant, who reads the same regulation your clients do.'],
//   ['05', "What if I don't like the posts?", "Edit them or reject them. Nothing publishes without your sign-off, so a post you dislike never goes out. If the direction is wrong, tell us; the monthly plan is built from your work and can be adjusted. After the first ninety days the contract runs month to month with 30 days' notice."],
//   // HIDDEN (8 Nov 2026), see HIDDEN_SECTIONS.md #18; "How are results measured?" after it went from 07 to 06:
//   // ['06', 'How long is the contract?', "Ninety days to start, then month to month with 30 days' notice. Ninety days is the minimum honest window to judge a personal brand. The Positioning Sprint is a one-time fee, and PR and podcast placement are priced per placement rather than bundled into a retainer."],
//   ['06', 'How are results measured?', 'Each month you get a report on reach, profile views, enquiries and invitations. Every figure is set against the baseline we agree in week one, so you can see what changed and what did not.'],
// ];

// Exclusive <details name="faq"> accordion. Opening is CSS (grid rows 0fr -> 1fr). Closing is intercepted so the
// rows can collapse before `open` is removed. Under reduced motion the native details behaviour applies untouched.
const CLOSE_MS = 430;

function FaqItem({ num, q, a, defaultOpen }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  function onSummaryClick(e) {
    const item = ref.current;
    if (!enabled || !item.open) return; // opening (and the native close of its siblings) is left alone
    e.preventDefault();
    if (closing) return;
    setClosing(true);
    timer.current = setTimeout(() => {
      item.open = false;
      setClosing(false);
    }, CLOSE_MS);
  }

  return (
    <details ref={ref} className={'hc-faq__item' + (closing ? ' is-closing' : '')} name="faq" open={defaultOpen || undefined}>
      <summary className="hc-faq__q" onClick={onSummaryClick}>
        <span className="hc-faq__num">{num}</span><span className="hc-faq__text">{q}</span><span className="hc-faq__icon" aria-hidden="true" />
      </summary>
      <div className="hc-faq__a"><div className="hc-faq__a-in"><p>{a}</p></div></div>
    </details>
  );
}

export default function Faq() {
  return (
    <section className="section hc-faq" id="faq" aria-labelledby="hc-faq-h">
      <div className="wrap">
        <div className="hc-faq__grid">
          <div className="hc-faq__aside">
            {/* .hc-faq__head (11 Nov 2026): groups the number + heading so they can stay pinned on phones; display: contents on desktop */}
            <div className="hc-faq__head">
            <span className="marker" aria-hidden="true">#9</span>{/* section number (7 Nov 2026) */}
            <h2 id="hc-faq-h">Questions partners ask.{" "}<em>Before the first call.</em></h2>
            </div>
            <p className="hc-faq__sub">Nothing publishes without your sign-off.</p>
            {/* REPLACED (8 Nov 2026) with the gold call button used in #7 and #10:
            <div><a className="btn btn--primary" href="#audit">Get a free profile audit</a></div> */}
            <div><CallButton className="callbtn--gold">Get a free profile audit</CallButton></div>
            <div className="hc-faq__mail">
              <span className="eyebrow">Email</span>
              <div className="copy-field"><span className="copy-field__value" id="faq-email">disha.atolia@gmail.com</span>{" "}<CopyButton target="faq-email">Copy</CopyButton></div>
            </div>
          </div>
          <div className="hc-faq__list" data-reveal="">
            {FAQS.map(([num, q, a], i) => <FaqItem key={num} num={num} q={q} a={a} defaultOpen={i === 0} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
