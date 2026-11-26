import { useEffect } from "react";
import useReveal from "../../hooks/useReveal";
import AuthorityScene from "./AuthorityScene";
import Founder from "./Founder";
import "./about.css";

// The scene must stay a direct child of <main id="about"> (the nav's hero detection and `.view-about > .hero`
// rely on it), so there is no wrapper element; reveals are scoped to the view's <main> instead.
const viewRoot = { get current() { return document.getElementById("about"); } };

export default function AboutPage() {
  useReveal(viewRoot);
  // This page mounts after the route change (lazy chunk): ask the shell to re-measure, so the nav sees the
  // scene as the hero (clear nav) and the chapter deck sizes itself.
  useEffect(() => {
    document.dispatchEvent(new CustomEvent("viewchange", { detail: { view: "about" } }));
  }, []);
  return (
    <>
      <AuthorityScene />
      <Founder />
    </>
  );
}
