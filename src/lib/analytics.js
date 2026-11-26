// Google Analytics 4 (19 Nov 2026). The Measurement ID lives in config.js (GA_MEASUREMENT_ID).
// Sends only on the live site (a production build served from incred.co), so local runs and Vercel previews
// count nothing. No consent banner by choice; the footer privacy note says the site uses Analytics.
//
// The pages sit after the "#", which GA ignores, so page views are sent by hand: one per page change
// (App.jsx fires `viewchange`), as /home, /about, /audit, /180-days, /case-study and /case-study/<slug>.
// Key actions are sent as events. Nothing typed into the audit form is ever sent.
import { GA_MEASUREMENT_ID } from '../config';

const LIVE = import.meta.env.PROD && /(^|\.)incred\.co$/.test(location.hostname);
const ON = Boolean(GA_MEASUREMENT_ID) && LIVE;

const TITLES = {
  home: 'Home', 'case-study': 'Case studies', audit: 'Free profile audit', about: 'About us', '180-days': 'Transformation',
};

function gtag() { window.dataLayer.push(arguments); }

export function track(name, params = {}) {
  if (ON) gtag('event', name, params);
}

let lastPath = null;
function pageview(view) {
  let token = '';
  try { token = decodeURIComponent(location.hash.slice(1)); } catch { /* keep '' */ }
  const path = '/' + (token.indexOf('case-study/') === 0 ? token : view);
  if (path === lastPath) return;   // e.g. the FAQ link: same page, a different spot on it
  lastPath = path;
  const slug = path.indexOf('/case-study/') === 0 ? path.slice('/case-study/'.length) : '';
  gtag('event', 'page_view', {
    page_location: location.origin + path,
    page_title: (slug ? 'Case study: ' + slug : TITLES[view] || view) + ' | ICC',
  });
}

// Where on the site a click happened: the page, plus the section it sits in when it has an id.
function placeOf(el) {
  // Footer and nav first: <body> carries data-view too, so closest('[data-view]') always finds something.
  if (el.closest('footer')) return 'footer';
  if (el.closest('nav')) return 'nav';
  const main = el.closest('main[data-view]');
  const view = main ? main.dataset.view : 'other';
  const section = el.closest('section[id]');
  return section ? view + '/' + section.id : view;
}

function onClick(e) {
  const el = e.target instanceof Element ? e.target : null;
  if (!el) return;
  const a = el.closest('a[href]');
  if (a) {
    const href = a.getAttribute('href');
    if (href.indexOf('calendly.com') !== -1) track('book_call_click', { click_location: placeOf(a), link_text: a.textContent.trim().slice(0, 60) });
    else if (href.indexOf('linkedin.com/in/disha-atolia') !== -1) track('linkedin_click', { click_location: placeOf(a) });
    return;
  }
  const copy = el.closest('[data-copy-target]');
  if (copy && copy.dataset.copyTarget === 'footer-email') track('email_copy', { click_location: 'footer' });
}

// Called once from main.jsx, before the app renders, so the first `viewchange` is caught.
export function initAnalytics() {
  if (!ON) return;
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });   // page views are sent by pageview()
  document.addEventListener('viewchange', (e) => pageview(e.detail.view));
  document.addEventListener('click', onClick, true);
  // The tag itself loads after the page has finished loading; calls made before then wait in dataLayer.
  const load = () => {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
    document.head.appendChild(s);
  };
  if (document.readyState === 'complete') load();
  else window.addEventListener('load', load, { once: true });
}
