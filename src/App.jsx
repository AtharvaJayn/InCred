import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import PreviewBar from './components/PreviewBar';
import Home from './views/Home';
import CaseStudy from './views/CaseStudy';
import Audit from './views/Audit';
import About from './views/About';
import FaqPage from './views/FaqPage';
import useReveal from './hooks/useReveal';
import useLenis from './hooks/useLenis';
import { onLayout } from './lib/motion';

const Days180 = lazy(() => import('./views/Days180'));

const VIEWS = ['home', 'case-study', 'audit', 'about', '180-days', 'faq'];
const LANDING = 'home';

function readToken() {
  try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; }
}

function readSlug(token) {
  return token.indexOf('case-study/') === 0 ? token.slice('case-study/'.length) || null : null;
}

function resolveRoute(seq) {
  const token = readToken();
  const current = document.body.dataset.view;
  const slug = readSlug(token);
  let view = current || LANDING, targetId = null;
  if (slug) {
    return { view: 'case-study', slug, targetId: null, changed: true, isViewToken: true, seq };
  }
  if (VIEWS.indexOf(token) !== -1) {
    view = token;
  } else if (token) {
    const target = document.getElementById(token);
    const owner = target && target.closest('[data-view]');
    if (owner) view = owner.dataset.view;
    if (target) targetId = token;
  } else {
    view = LANDING;
  }
  return { view, slug: null, targetId, changed: view !== current, isViewToken: VIEWS.indexOf(token) !== -1, seq };
}

export default function App() {
  const [route, setRoute] = useState(() => {
    const t = readToken();
    const slug = readSlug(t);
    return { view: slug ? 'case-study' : VIEWS.indexOf(t) !== -1 ? t : LANDING, slug, initial: true, seq: 0 };
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [navClear, setNavClear] = useState(null);
  const heroIO = useRef(null);

  useReveal();
  const lenisRef = useLenis();

  useLayoutEffect(() => {
    document.body.dataset.view = route.view;
    setRoute(resolveRoute(1));
    const onHash = () => setRoute((r) => resolveRoute(r.seq + 1));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const watchHero = useCallback(() => {
    if (heroIO.current) { heroIO.current.disconnect(); heroIO.current = null; }
    const hero = document.querySelector('main[data-view="home"]:not([hidden]) > .hero');
    if (!hero || !('IntersectionObserver' in window)) { setNavClear(false); return; }
    const nav = document.getElementById('site-nav');
    const navH = nav ? nav.offsetHeight : 68;
    const r = hero.getBoundingClientRect();
    setNavClear(r.bottom > navH && r.top < window.innerHeight);
    heroIO.current = new IntersectionObserver(
      (entries) => setNavClear(entries[0].isIntersecting),
      { rootMargin: '-' + navH + 'px 0px 0px 0px' }
    );
    heroIO.current.observe(hero);
  }, []);

  useEffect(() => {
    const off = onLayout(watchHero);
    return () => { off(); if (heroIO.current) heroIO.current.disconnect(); };
  }, [watchHero]);

  useEffect(() => {
    if (navClear === null) return;
    document.body.dataset.nav = navClear ? 'clear' : 'solid';
  }, [navClear]);

  useLayoutEffect(() => {
    document.body.dataset.view = route.view;
    if (route.initial) return;
    setMenuOpen(false);

    const lenis = lenisRef.current;
    const target = route.targetId && document.getElementById(route.targetId);

    if (lenis) {
      lenis.resize();
      if (target) {
        lenis.scrollTo(target, { immediate: route.changed });
      } else if (route.changed || route.isViewToken) {
        lenis.scrollTo(0, { immediate: true });
      }
    } else {
      if (target) target.scrollIntoView();
      else if (route.changed || route.isViewToken) window.scrollTo(0, 0);
    }

    if (route.changed || !heroIO.current) watchHero();
    document.dispatchEvent(new CustomEvent('viewchange', { detail: { view: route.view } }));
  }, [route, watchHero, lenisRef]);

  const view = route.view;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav clear={navClear !== false} open={menuOpen} setOpen={setMenuOpen} activeView={view} />
      <div id="main" tabIndex="-1">
        <main className="view view-home" id="home" data-view="home" hidden={view !== 'home'}>
          <Home />
        </main>
        <main className="view view-case" id="case-study" data-view="case-study" hidden={view !== 'case-study'}>
          <CaseStudy active={view === 'case-study'} slug={route.slug} />
        </main>
        <main className="view view-audit" id="audit" data-view="audit" hidden={view !== 'audit'}>
          <Audit />
        </main>
        <main className="view view-about" id="about" data-view="about" hidden={view !== 'about'}>
          <About active={view === 'about'} />
        </main>
        <main className="view view-faq" id="faq" data-view="faq" hidden={view !== 'faq'}>
          <FaqPage />
        </main>
        <main className="view view-180" id="180-days" data-view="180-days" hidden={view !== '180-days'}>
          {view === '180-days' ? <Suspense fallback={null}><Days180 /></Suspense> : null}
        </main>
      </div>
      <Footer />
      <PreviewBar />
    </>
  );
}