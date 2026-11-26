import { useEffect } from "react";
import { enabled, whileVisible, onLayout } from "../lib/motion";

// Scroll-driven word reveal for a chapter headline built with <RevealWords>: as the chapter scrolls in,
// each `.hb-w` word goes from faint + light (--w 0) to full ink + bold (--w 1), one after another.
// Under reduced motion nothing is set and the CSS default (--w 1) shows the text in full.
export default function useWordReveal(chapterRef, headRef) {
  useEffect(() => {
    const ch = chapterRef.current, q = headRef.current;
    if (!enabled || !ch || !q) return undefined;
    const words = Array.from(q.querySelectorAll(".hb-w"));
    const n = words.length;
    const state = { last: -1 };
    const update = () => {
      const vh = window.innerHeight, top = ch.getBoundingClientRect().top;
      // 0 when the chapter's top is 85% down the screen; 1 once it has scrolled ~70% of a screen further.
      const p = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.7)));
      if (Math.abs(p - state.last) < 0.002) return;
      state.last = p;
      words.forEach((w, i) => w.style.setProperty("--w", Math.min(1, Math.max(0, p * (n + 1.5) - i)).toFixed(3)));
    };
    words.forEach((w) => w.style.setProperty("--w", "0"));
    update();
    const offScroll = whileVisible(ch, update, 200);
    const offLayout = onLayout(update);
    return () => { offScroll(); offLayout(); words.forEach((w) => w.style.removeProperty("--w")); };
  }, [chapterRef, headRef]);
}

// Splits text into words that each reserve their bold width (see .hb-w in site.css).
export function RevealWords({ text }) {
  return text.split(" ").map((w, i) => (
    <span key={i}><span className="hb-w" data-w={w} aria-hidden="true"><span>{w}</span></span>{" "}</span>
  ));
}
