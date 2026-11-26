import { useEffect, useRef } from "react";
import { enabled } from "../../lib/motion";

// data-photo-hi: URL of the licensed hero photo, loaded after window load and swapped in as --photo-img.
// Empty until the licensed file exists. Never a hotlinked image. Skipped for reduced motion / data saver.
const PHOTO_HI = "";

export default function Hero() {
  const heroRef = useRef(null);
  useEffect(() => {
    const hero = heroRef.current;
    let cancelled = false;
    const upgrade = () => {
      const url = (hero.getAttribute("data-photo-hi") || "").trim();
      const conn = navigator.connection || {};
      if (!url || !enabled || conn.saveData) return;
      const img = new Image();
      img.onload = () => { if (!cancelled) hero.style.setProperty("--photo-img", "url(" + JSON.stringify(url) + ")"); };
      img.src = url;
    };
    if (document.readyState === "complete") upgrade(); else window.addEventListener("load", upgrade);
    return () => { cancelled = true; window.removeEventListener("load", upgrade); };
  }, []);
  return (
    <>
    <section className="hero photo on-photo ha-hero" id="top" data-photo-hi={PHOTO_HI} ref={heroRef}>
      <div className="wrap ha-hero__inner">
        <h1><span className="ha-hero__l1">You’re working in Tax, Finance or Tech.</span>{" "}<em>You wish to create your personal brand.</em></h1>
        <p className="ha-hero__sub">But agencies don’t understand the depth of your work.</p>
        {/* REMOVED (6 Nov 2026): the hero buttons. To restore, put this line back:
            <div className="cluster ha-hero__cta"><a className="btn btn--cream" href="#audit">Get a free profile audit</a>{" "}<a className="textlink" href="#pricing">or see pricing →</a></div> */}
      </div>
    </section>
    </>
  );
}
