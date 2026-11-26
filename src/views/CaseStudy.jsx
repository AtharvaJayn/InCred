import { lazy, memo, Suspense } from "react";

// The case-studies pages (from incredible-comms-casestudy.zip) live in ./cases.
// They load only when the view is opened (framer-motion + their CSS are a separate chunk),
// and mount fresh on every visit so their intro animations play when you arrive.
const CasePages = lazy(() => import("./cases/CasePages"));

function CaseStudy({ active, slug }) {
  if (!active) return null;
  return (
    <Suspense fallback={<div style={{ minHeight: "100svh" }} />}>
      <CasePages slug={slug} />
    </Suspense>
  );
}

export default memo(CaseStudy);
