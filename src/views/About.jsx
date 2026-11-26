import { memo } from "react";
import AboutPage from "./about/AboutPage";

// About: the "birth of authority" hands scene + the founder. It is the landing page, so it ships in the main
// bundle (no lazy chunk): the painted wall and the scene appear with the first paint. GSAP itself still loads
// lazily from the scene hook. Mounts fresh on every visit, so the scene starts from the empty wall each time.
function About({ active }) {
  if (!active) return null;
  return <AboutPage />;
}

export default memo(About);
