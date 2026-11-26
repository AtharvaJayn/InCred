import { MotionConfig, motion } from "framer-motion";
import CaseIndex from "./CaseIndex";
import CaseDetail from "./CaseDetail";
import "./cases.css";

// The case-studies pages:
// #case-study          -> the index (hero + showcase / topics)
// #case-study/<slug>   -> one case study
export default function CasePages({ slug, marker }) {
  const key = slug || "index";
  const isCasePage = !marker;

  return (
    <MotionConfig reducedMotion="user">
      <div className={isCasePage ? "csx csx-premium-gold" : "csx"}>
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {slug ? <CaseDetail slug={slug} /> : <CaseIndex marker={marker} />}
        </motion.div>
      </div>
    </MotionConfig>
  );
}