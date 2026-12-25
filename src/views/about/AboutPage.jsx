import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import ObsidianParticles from "../../sections/home/ObsidianParticles";
import Founder, { FounderClose } from "./Founder";
import AuthorityScene from "./AuthorityScene";
import "./about.css";

export default function AboutPage() {
  useEffect(() => {
    document.dispatchEvent(new CustomEvent("viewchange", { detail: { view: "about" } }));
    const raf = window.requestAnimationFrame(() => {
      if (window.__lenis) window.__lenis.resize();
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="ab-canvas">
        <div className="ho-gridlines" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <Founder />
        <AuthorityScene />
        <FounderClose />
      </div>
      <ObsidianParticles />
    </MotionConfig>
  );
}