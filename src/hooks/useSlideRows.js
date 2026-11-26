import { useEffect } from "react";
import { enabled, onLayout } from "../lib/motion";

// The site's signature move: every `.rb-track` inside `ref` scrolls sideways on its own at a steady speed
// (alternate rows in opposite directions; see the rb-marquee keyframes). Each track holds its content
// twice, so sliding it by half its width loops seamlessly. The duration is set from the measured width
// so every row moves at the same `speed` in px per second. Off under reduced motion (rows sit still).
export default function useSlideRows(ref, speed = 55) {
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return undefined;
    const tracks = Array.from(el.querySelectorAll(".rb-track"));
    const size = () => tracks.forEach((t) => {
      t.style.setProperty("--rb-dur", (t.scrollWidth / 2 / speed).toFixed(1) + "s");
    });
    size();
    return onLayout(size);
  }, [ref, speed]);
}
