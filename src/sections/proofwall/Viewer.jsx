import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { url } from './data.js';

function fitRect(item, phone) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const padX = phone ? 14 : Math.max(84, vw * 0.08);
  const padTop = phone ? 68 : 76;
  const padBottom = phone ? 88 : 76;
  const maxW = vw - padX * 2;
  const maxH = vh - padTop - padBottom;
  const k = Math.min(maxW / item.w, maxH / item.h, phone ? 3 : 1.6);
  const w = item.w * k;
  const h = item.h * k;
  return { left: (vw - w) / 2, top: padTop + (maxH - h) / 2, width: w, height: h };
}

export default function Viewer({
  items,
  index,
  origin,
  getTileRect,
  onDock,
  onIndex,
  onClosed,
}) {
  const item = items[index];
  const phone = typeof window !== 'undefined' && window.innerWidth < 700;
  const [rect, setRect] = useState(() => fitRect(item, phone));
  const [closing, setClosing] = useState(false);
  const [fullReady, setFullReady] = useState(false);

  const root = useRef(null);
  const frameRef = useRef(null);
  const closeBtn = useRef(null);
  const first = useRef(true);
  const swipe = useRef(null);

  useEffect(() => {
    setRect(fitRect(item, phone));
    setFullReady(false);
  }, [item, phone]);

  useEffect(() => {
    const onResize = () => setRect(fitRect(item, window.innerWidth < 700));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [item]);

  // Smooth FLIP expand out of the clicked tile on open
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!first.current || !el) return;
    first.current = false;
    if (!origin || !document.documentElement.classList.contains('motion')) return;

    const r = fitRect(item, phone);
    const sx = origin.width / r.width;
    const sy = origin.height / r.height;

    el.style.transition = 'none';
    el.style.transform = `translate3d(${origin.left - r.left}px, ${origin.top - r.top}px, 0) scale(${sx}, ${sy})`;
    el.style.borderRadius = '6px';
    el.getBoundingClientRect();

    requestAnimationFrame(() => {
      el.style.transition = '';
      el.style.transform = '';
      el.style.borderRadius = '';
    });
  }, [item, origin, phone]);

  const go = useCallback(
    (d) => {
      if (!closing) onIndex((index + d + items.length) % items.length);
    },
    [closing, index, items.length, onIndex]
  );

  // Smooth FLIP minimize directly back into the screenshot's exact tile on the wall
  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);

    const el = frameRef.current;
    const reduce = !document.documentElement.classList.contains('motion');
    const target = getTileRect ? getTileRect(item.id) : null;

    if (!el || reduce) {
      onClosed();
      return;
    }

    const r = el.getBoundingClientRect();
    const inViewport =
      target &&
      target.left + target.width > 0 &&
      target.left < window.innerWidth &&
      target.top + target.height > 0 &&
      target.top < window.innerHeight;

    if (inViewport && r.width > 0 && r.height > 0) {
      const dx = target.left - r.left;
      const dy = target.top - r.top;
      const sx = target.width / r.width;
      const sy = target.height / r.height;

      el.style.transition =
        'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.42s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease, opacity 0.14s ease 0.28s';
      el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      el.style.borderRadius = '6px';
      el.style.boxShadow = '0 0 0 1px rgba(227, 165, 53, 0.7), 0 12px 30px -10px rgba(0,0,0,0.6)';
      el.style.opacity = '0';

      setTimeout(() => {
        if (onDock) onDock(item.id);
        onClosed();
      }, 420);
    } else {
      el.style.transformOrigin = '50% 50%';
      el.style.transition =
        'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease';
      el.style.transform = 'translate3d(0, 18px, 0) scale(0.92)';
      el.style.opacity = '0';

      setTimeout(onClosed, 300);
    }
  }, [closing, getTileRect, item.id, onDock, onClosed]);

  // Keyboard navigation + focus trap
  useEffect(() => {
    const prev = document.activeElement;
    if (closeBtn.current) closeBtn.current.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'Tab' && root.current) {
        const f = [...root.current.querySelectorAll('button')];
        if (!f.length) return;
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = overflow;
      if (prev && prev.focus) prev.focus({ preventScroll: true });
    };
  }, [close, go]);

  // Swipe left/right to browse; swipe down to smoothly minimize
  const onDown = (e) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };

  const onUp = (e) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (dy > 70 && dy > Math.abs(dx) * 1.25) {
      close();
    } else if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      go(dx < 0 ? 1 : -1);
    }
  };

  return createPortal(
    <div
      className={'pw-viewer' + (closing ? ' is-closing' : '')}
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`Screenshot ${index + 1} of ${items.length}: ${item.alt}`}
    >
      <div className="pw-viewer__backdrop" onClick={close} />
      <div
        className="pw-viewer__frame"
        ref={frameRef}
        key={item.id}
        style={{
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          '--pw-tint': item.color || '#14100c',
        }}
        onPointerDown={onDown}
        onPointerUp={onUp}
      >
        <img
          className="pw-viewer__thumb"
          src={url(item.thumb)}
          alt=""
          draggable="false"
        />
        <img
          className={'pw-viewer__full' + (fullReady ? ' is-ready' : '')}
          src={url(item.full)}
          alt={item.alt}
          draggable="false"
          onLoad={() => setFullReady(true)}
        />
      </div>

      <p className="pw-viewer__count" aria-hidden="true">
        <span>{index + 1}</span> / {items.length}
      </p>

      <button
        type="button"
        className="pw-viewer__btn pw-viewer__close"
        onClick={close}
        ref={closeBtn}
        aria-label="Close"
      >
        <X size={20} />
      </button>

      {items.length > 1 ? (
        <>
          <button
            type="button"
            className="pw-viewer__btn pw-viewer__prev"
            onClick={() => go(-1)}
            aria-label="Previous screenshot"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            className="pw-viewer__btn pw-viewer__next"
            onClick={() => go(1)}
            aria-label="Next screenshot"
          >
            <ChevronRight size={22} />
          </button>
        </>
      ) : null}
    </div>,
    document.body
  );
}