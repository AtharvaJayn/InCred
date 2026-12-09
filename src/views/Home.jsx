import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react';
import Hero from '../sections/home/Hero';
import ResultsBand from '../sections/home/ResultsBand';
import WeWorkWith from '../sections/home/WeWorkWith';
import PostMarquee from './cases/PostMarquee';
import SlideType from '../sections/home/SlideType';
import Process from '../sections/home/Process';
import Impact from '../sections/home/Impact';
import WeDont from '../sections/home/WeDont';
const CasePages = lazy(() => import('./cases/CasePages'));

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

import Faq from '../sections/home/Faq';
import StartCta from '../sections/home/StartCta';
import ProofWall from '../sections/proofwall/ProofWall.jsx';

// Home: the hero must stay a direct child of <main> (the nav watches `main > .hero`), so sections are fragments.
function Home() {
  return (
    <>
      <Hero />
      <WeWorkWith />
      <PostMarquee />
      <ResultsBand />
      <Process />
      <Impact />
      <WeDont />
      <NearOnPhone minHeight="60rem"><Suspense fallback={null}><CasePages marker="#5" /></Suspense></NearOnPhone>
      <ProofWall />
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