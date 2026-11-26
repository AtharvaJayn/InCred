import { useEffect, useRef } from 'react';
import CallButton from './CallButton';

// Nav: transparent over the home hero (clear), then the sticky solid bar (.is-scrolled).
// Mobile menu: hamburger morphs to ✕; closes on Escape, outside click, link click, or widening past 720px.
export default function Nav({ clear, open, setOpen }) {
  const navRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current && toggleRef.current.focus(); } };
    const onDocClick = (e) => { if (navRef.current && !navRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onDocClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('click', onDocClick); };
  }, [open, setOpen]);

  useEffect(() => {
    // const wide = window.matchMedia('(min-width: 721px)');   REPLACED 8 Nov 2026, with the CSS breakpoint (site.css)
    const wide = window.matchMedia('(min-width: 1180px)');
    const sync = () => { if (wide.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', sync); else wide.addListener(sync);
    return () => { if (wide.removeEventListener) wide.removeEventListener('change', sync); else wide.removeListener(sync); };
  }, [setOpen]);

  const cls = 'nav' + (open ? ' is-open' : '') + (!clear ? ' is-scrolled' : '');

  return (
    <header className={cls} id="site-nav" ref={navRef}>
      <div className="wrap nav__inner">
        {/* <a className="nav__brand" href="#home">ICC</a>   REPLACED 8 Nov 2026: full name */}
        <a className="nav__brand" href="#home">Incredible Corporate Communication</a>
        {" "}
        <button
          type="button" className="nav__toggle" id="nav-toggle" ref={toggleRef}
          aria-expanded={open ? 'true' : 'false'} aria-controls="nav-menu" aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        ><span className="nav__bar" aria-hidden="true" /><span className="nav__bar" aria-hidden="true" /><span className="nav__bar" aria-hidden="true" /></button>
        <div className="nav__menu" id="nav-menu" onClick={(e) => { if (e.target.closest('a')) setOpen(false); }}>
          <nav aria-label="Main"><ul className="nav__links"><li><a href="#home">Home</a></li>{/* HIDDEN 7 Nov 2026, see HIDDEN_SECTIONS.md: <li><a href="#pricing">Pricing</a></li> */}<li><a href="#case-study">Case studies</a></li><li><a href="#180-days">Transformation</a></li><li><a href="#faq">FAQ</a></li><li><a href="#about">About us</a></li></ul></nav>
          <CallButton className="nav__cta">Book a call</CallButton>
        </div>
      </div>
    </header>
  );
}
