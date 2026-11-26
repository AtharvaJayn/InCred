import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react';
import Hero from '../sections/home/Hero';
// HIDDEN (see HIDDEN_SECTIONS.md in the project folder): "A boutique cross-border tax practice across India and the UAE."
// import Strip from '../sections/home/Strip';
import ResultsBand from '../sections/home/ResultsBand';
import WeWorkWith from '../sections/home/WeWorkWith';
import SlideType from '../sections/home/SlideType';
// HIDDEN (see HIDDEN_SECTIONS.md in the project folder): #1 "You are the most qualified person in the room."
// import Problem from '../sections/home/Problem';
// HIDDEN (see HIDDEN_SECTIONS.md in the project folder): "Three things a working profile should actually produce."
// import Outcomes from '../sections/home/Outcomes';
// HIDDEN (see HIDDEN_SECTIONS.md in the project folder): "A content agency has to ask you what transfer pricing is."
// import WhyCa from '../sections/home/WhyCa';
// HIDDEN (see HIDDEN_SECTIONS.md in the project folder): "Both founding partners. One cross-border practice."
// import ClientBand from '../sections/home/ClientBand';
import Process from '../sections/home/Process';
import Impact from '../sections/home/Impact';
import WeDont from '../sections/home/WeDont';
// HIDDEN 16 Nov 2026 (see HIDDEN_SECTIONS.md #25): import Visibility from '../sections/home/Visibility';
// REPLACED (see HIDDEN_SECTIONS.md): the original "First 180 days" section, kept as a backup.
// import First180 from '../sections/home/First180';
// REPLACED (see HIDDEN_SECTIONS.md): the sunrise-chart "first 180 days" section, kept as a backup.
// import SixMonths from '../sections/home/SixMonths';
// MOVED 16 Nov 2026 to views/Days180.jsx: import LivingProfile from '../sections/home/LivingProfile';
// The case-studies page, shown in full under #5 (the same component as #case-study; loaded as its own chunk).
const CasePages = lazy(() => import('./cases/CasePages'));

// Phones only (11 Nov 2026): holds a section's place and mounts it once it is within ~2.5 screens, so its code is
// not downloaded while the visitor is still at the top. Wider screens render the children immediately.
function NearOnPhone({ minHeight, children }) {
  const [on, setOn] = useState(() => !(typeof window !== 'undefined' && 'IntersectionObserver' in window && window.matchMedia('(max-width: 699px)').matches));
  const ref = useRef(null);
  useEffect(() => {
    if (on || !ref.current) return undefined;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: '250% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [on]);
  return on ? children : <div ref={ref} style={{ minHeight }} aria-hidden="true" />;
}
// HIDDEN 16 Nov 2026 (see HIDDEN_SECTIONS.md #21): import Steps from '../sections/home/Steps';
// HIDDEN 7 Nov 2026 (see HIDDEN_SECTIONS.md): import Pricing from '../sections/home/Pricing';
// HIDDEN 7 Nov 2026 (see HIDDEN_SECTIONS.md): import NotFor from '../sections/home/NotFor';
import Faq from '../sections/home/Faq';
import StartCta from '../sections/home/StartCta';
import ProofWall from '../sections/proofwall/ProofWall.jsx';

// Home: the hero must stay a direct child of <main> (the nav watches `main > .hero`), so sections are fragments.
function Home() {
  return (
    <>
      <Hero />
      {/* HIDDEN: <Strip />  (see HIDDEN_SECTIONS.md) */}
      {/* MOVED (7 Nov 2026): <ResultsBand /> was here, right under the hero; it now sits after <WeWorkWith /> */}
      {/* "We work with ... Try us", from the client's note (7 Nov 2026) */}
      <WeWorkWith />
      <ResultsBand />
      {/* HIDDEN: <Problem />  (see HIDDEN_SECTIONS.md) */}
      <Process />
      <Impact />
      <WeDont />
      {/* HIDDEN 16 Nov 2026 (see HIDDEN_SECTIONS.md #25): <Visibility />  ("VISIBILITY keeping credibility.") */}
      {/* 11 Nov 2026: on phones the case-studies code is fetched when #5 is about two screens away (NearOnPhone);
          desktop mounts it straight away, as before. Was: <Suspense fallback={null}><CasePages marker="#5" /></Suspense> */}
      <NearOnPhone minHeight="60rem"><Suspense fallback={null}><CasePages marker="#5" /></Suspense></NearOnPhone>
      <ProofWall />
      {/* HIDDEN 16 Nov 2026 (see HIDDEN_SECTIONS.md #21): <Steps />  (#7 "Four steps.") */}
      {/* HIDDEN: <Outcomes />  (see HIDDEN_SECTIONS.md) */}
      {/* HIDDEN: <WhyCa />  (see HIDDEN_SECTIONS.md) */}
      {/* HIDDEN: <ClientBand />  (see HIDDEN_SECTIONS.md) */}
      {/* HIDDEN (see HIDDEN_SECTIONS.md): the "120 minutes a month" band.
      <SlideType
        solid={['120 minutes a month', 'A writer from your field', '100% fact-checked']}
        outline={['No oversharing', 'Written in your voice']}
        text="120 minutes a month, a writer from your field, 100% fact-checked, no oversharing, written in your voice."
      /> */}
      {/* REPLACED: <First180 />  (see HIDDEN_SECTIONS.md) */}
      {/* REPLACED: <SixMonths />  (see HIDDEN_SECTIONS.md) */}
      {/* MOVED 16 Nov 2026 (see HIDDEN_SECTIONS.md): <LivingProfile /> is now the Transformation tab (#180-days) */}
      {/* HIDDEN 7 Nov 2026 (see HIDDEN_SECTIONS.md): <Pricing /> */}
      {/* HIDDEN 7 Nov 2026 (see HIDDEN_SECTIONS.md): <NotFor /> */}
      <Faq />
      <SlideType
        solid={['Your name could be a brand']}
        outline={['In your niche, too']}
        text="Your name could be a brand in your niche, too."
      />
      <StartCta />
    </>
  );
}

export default memo(Home);
