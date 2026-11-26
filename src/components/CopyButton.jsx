import { useEffect, useRef, useState } from 'react';

// <CopyButton target="element-id">Copy</CopyButton>
// Copies the target element's text. Falls back to selecting it when the clipboard is unavailable.
export default function CopyButton({ target, className = 'btn-copy', children }) {
  const [msg, setMsg] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  function done(m) {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2000);
  }

  function onClick() {
    const el = document.getElementById(target);
    if (!el) return;
    const text = el.textContent.trim();
    function selectIt() {
      const r = document.createRange(); r.selectNodeContents(el);
      const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      done('Selected');
    }
    try {
      navigator.clipboard.writeText(text).then(() => done('Copied'), selectIt);
    } catch (err) { selectIt(); }
  }

  return (
    <button type="button" className={className} data-copy-target={target} onClick={onClick}>{msg || children}</button>
  );
}
