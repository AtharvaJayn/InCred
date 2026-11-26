import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { url } from './data.js';

// Full-screen viewer: opens by zooming out of the clicked tile, shows the full-size screenshot (thumb first, full
// fades in), prev/next with buttons, arrow keys and swipe, Esc to close, focus kept inside. Closing asks the wall to
// shatter the image back into its tile (onShatter); if that isn't possible it simply fades.
function fitRect(item, phone) {
  const vw = window.innerWidth, vh = window.innerHeight;
  const padX = phone ? 12 : Math.max(72, vw * 0.07), padTop = phone ? 64 : 72, padBottom = phone ? 84 : 72;
  const maxW = vw - padX * 2, maxH = vh - padTop - padBottom;
  const k = Math.min(maxW / item.w, maxH / item.h, phone ? 3 : 1.6);
  const w = item.w * k, h = item.h * k;
  return { left: (vw - w) / 2, top: padTop + (maxH - h) / 2, width: w, height: h };
}

export default function Viewer({ items, index, origin, theme, onIndex, onShatter, onClosed }) {
  const item = items[index];
  const phone = typeof window !== 'undefined' && window.innerWidth < 700;
  const [rect, setRect] = useState(() => fitRect(item, phone));
  const [closing, setClosing] = useState(false);
  const [fullReady, setFullReady] = useState(false);
  const root = useRef(null), frameRef = useRef(null), fullRef = useRef(null), thumbRef = useRef(null), closeBtn = useRef(null);
  const first = useRef(true), swipe = useRef(null);

  useEffect(() => { setRect(fitRect(item, phone)); setFullReady(false); }, [item, phone]);
  useEffect(() => {
    const onResize = () => setRect(fitRect(item, window.innerWidth < 700));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [item]);

  // Zoom out of the tile on open (FLIP), once.
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!first.current || !el) return;
    first.current = false;
    if (!origin || !document.documentElement.classList.contains('motion')) return;
    const r = fitRect(item, phone);
    const sx = origin.width / r.width, sy = origin.height / r.height;
    el.style.transition = 'none';
    el.style.transform = `translate(${origin.left - r.left}px, ${origin.top - r.top}px) scale(${sx}, ${sy})`;
    el.getBoundingClientRect();
    requestAnimationFrame(() => { el.style.transition = ''; el.style.transform = ''; });
  }, [item, origin, phone]);

  const go = useCallback((d) => { if (!closing) onIndex((index + d + items.length) % items.length); }, [closing, index, items.length, onIndex]);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    const img = fullReady && fullRef.current ? fullRef.current : thumbRef.current;
    const box = frameRef.current ? frameRef.current.getBoundingClientRect() : null;
    const shattered = box && onShatter ? onShatter(box, img, index) : false;
    if (shattered && frameRef.current) frameRef.current.style.visibility = 'hidden';
    setTimeout(onClosed, shattered ? 200 : 260);
  }, [closing, fullReady, index, onShatter, onClosed]);

  // keys + focus trap
  useEffect(() => {
    const prev = document.activeElement;
    if (closeBtn.current) closeBtn.current.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'Tab' && root.current) {
        const f = [...root.current.querySelectorAll('button')];
        if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const html = document.documentElement, overflow = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = overflow;
      if (prev && prev.focus) prev.focus({ preventScroll: true });
    };
  }, [close, go]);

  const onDown = (e) => { swipe.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e) => {
    const s = swipe.current; swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1);
  };

  return createPortal(
    <div className={'pw-viewer' + (closing ? ' is-closing' : '')} data-pw-theme={theme} ref={root}
      role="dialog" aria-modal="true" aria-label={`Screenshot ${index + 1} of ${items.length}: ${item.alt}`}>
      <div className="pw-viewer__backdrop" onClick={close} />
      <div className="pw-viewer__frame" ref={frameRef} key={item.id}
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, '--pw-tint': item.color || '#fff' }}
        onPointerDown={onDown} onPointerUp={onUp}>
        <img ref={thumbRef} className="pw-viewer__thumb" src={url(item.thumb)} alt="" draggable="false" />
        <img ref={fullRef} className={'pw-viewer__full' + (fullReady ? ' is-ready' : '')} src={url(item.full)} alt={item.alt}
          draggable="false" onLoad={() => setFullReady(true)} />
      </div>
      <p className="pw-viewer__count" aria-hidden="true"><span>{index + 1}</span> / {items.length}</p>
      <button type="button" className="pw-viewer__btn pw-viewer__close" onClick={close} ref={closeBtn} aria-label="Close"><X size={20} /></button>
      {items.length > 1 ? (
        <>
          <button type="button" className="pw-viewer__btn pw-viewer__prev" onClick={() => go(-1)} aria-label="Previous screenshot"><ChevronLeft size={22} /></button>
          <button type="button" className="pw-viewer__btn pw-viewer__next" onClick={() => go(1)} aria-label="Next screenshot"><ChevronRight size={22} /></button>
        </>
      ) : null}
    </div>,
    document.body,
  );
}
