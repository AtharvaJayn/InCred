import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Nav from './components/Nav';
import Footer from './components/Footer';
import PreviewBar from './components/PreviewBar';
import Home from './views/Home';
import CaseStudy from './views/CaseStudy';
import Audit from './views/Audit';
import About from './views/About';
import useReveal from './hooks/useReveal';
import { onLayout } from './lib/motion';
// #180-days: the ORBIT · 180 section as its own page, linked from the nav ("180 days"). Loaded as its own chunk
// (it brings three.js). It replaces the hidden #orbit-lab preview (views/OrbitLab.jsx, now unused).
const Days180 = lazy(() => import('./views/Days180'));

// Four views, bare hash tokens: #home, #case-study, #audit, #about and #180-days.
// #case-study: the token shows in shared links, so it does not name the client.
// A hash naming an element inside a view opens that view and scrolls to it.
const VIEWS = ['home', 'case-study', 'audit', 'about', '180-days'];
// The page visitors land on when the URL has no hash.
const LANDING = 'home';   // was 'about' until 7 Nov 2026

function readToken() {
  try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; }
}

// Needs the DOM (all three views stay mounted; only `hidden` changes), so it runs after the first commit.
// #case-study/<slug> opens one case study inside the case-study view.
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
  const [navClear, setNavClear] = useState(null); // null until the hero observer reports
  const heroIO = useRef(null);

  useReveal();

  // First commit: resolve the real route (element-id hashes need the DOM), then follow hash changes.
  useLayoutEffect(() => {
    setRoute(resolveRoute(1));
    const onHash = () => setRoute((r) => resolveRoute(r.seq + 1));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Nav: transparent over the home hero, then the sticky solid bar, driven by an IntersectionObserver.
  const watchHero = useCallback(() => {
    if (heroIO.current) { heroIO.current.disconnect(); heroIO.current = null; }
    const hero = document.querySelector('main[data-view]:not([hidden]) > .hero');
    if (!hero || !('IntersectionObserver' in window)) { setNavClear(false); return; }
    const nav = document.getElementById('site-nav');
    const navH = nav ? nav.offsetHeight : 68;
    // Same test the observer applies, done now so the first paint already has the right nav (no transition flash).
    const r = hero.getBoundingClientRect();
    setNavClear(r.bottom > navH && r.top < window.innerHeight);
    heroIO.current = new IntersectionObserver((entries) => setNavClear(entries[0].isIntersecting),
      { rootMargin: '-' + navH + 'px 0px 0px 0px' });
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

  // After each route commit: mark the body, close the menu, scroll, re-watch the hero, announce the view change.
  useLayoutEffect(() => {
    if (route.initial) return;
    document.body.dataset.view = route.view;
    setMenuOpen(false);
    const target = route.targetId && document.getElementById(route.targetId);
    if (target) target.scrollIntoView();
    else if (route.changed || route.isViewToken) window.scrollTo(0, 0);
    if (route.changed || !heroIO.current) watchHero();
    document.dispatchEvent(new CustomEvent('viewchange', { detail: { view: route.view } }));
  }, [route, watchHero]);

  const view = route.view;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav clear={navClear !== false} open={menuOpen} setOpen={setMenuOpen} />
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
        <main className="view view-180" id="180-days" data-view="180-days" hidden={view !== '180-days'}>
          {view === '180-days' ? <Suspense fallback={null}><Days180 /></Suspense> : null}
        </main>
      </div>
      <Footer />
      <PreviewBar />
    </>
  );
}
