import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cases } from "./caseData";

// Format concise executive metric chip from each client's lead result
function formatMetricChip(result) {
  if (!result?.value) return null;
  const val = String(result.value).trim();
  const label = String(result.label || "");
  if (val === "51,000") return "51K+";
  if (/discovery-call leads/i.test(label)) return `${val} leads/wk`;
  if (/reactions/i.test(label)) return `${val} reactions`;
  return val;
}

// Exactly 1 standout post per distinct client from caseData.js
const POSTS = cases
  .map((c) => {
    const validPosts = (c.posts || []).filter((p) => p.image);
    if (!validPosts.length) return null;
    // Prefer a high-signal analytics/milestone proof image when present, else lead post
    const featured =
      validPosts.find((p) => /470k|51k|viral|impressions/i.test(p.title)) ||
      validPosts[0];
    return {
      ...featured,
      slug: c.slug,
      client: c.client,
      metricChip: formatMetricChip(c.results?.[0]),
    };
  })
  .filter(Boolean);

// 0.35 = leading 35% peeks in from the right before scrolling begins
const INITIAL_RIGHT_PEEK = 0.35;
// Smooth exponential damping factor (prevents stepped mouse-wheel jitter)
const LERP_FACTOR = 0.09;

function PostCard({ post }) {
  return (
    <a href={`#case-study/${post.slug}`} className="om-card">
      {/* Clean uncropped post / analytics preview with zero overlaid labels */}
      <div className="om-media">
        <div className="om-media__img-wrap">
          <img
            src={post.image}
            alt={post.title}
            loading="lazy"
            decoding="async"
            className="om-media__img"
          />
        </div>
      </div>

      {/* Compact editorial title + metric chip + distinct client footer */}
      <div className="om-body">
        <div className="om-metric-row">
          <h3 className="om-metric">{post.title}</h3>
          {post.metricChip ? (
            <span className="om-stat-chip">{post.metricChip}</span>
          ) : null}
        </div>

        <div className="om-foot">
          <span className="om-client">{post.client}</span>
          <span className="om-pill">
            Explore
            <ArrowRight size={12} aria-hidden="true" />
          </span>
        </div>
      </div>
    </a>
  );
}

export default function PostMarquee() {
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener("change", sync);
    else mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", sync);
      else mq.removeListener(sync);
    };
  }, []);

  // Pure scroll-scrubbed horizontal glide (zero movement when idle)
  useEffect(() => {
    const stageEl = stageRef.current;
    const trackEl = trackRef.current;
    if (!stageEl || !trackEl) return undefined;

    if (reducedMotion) {
      trackEl.style.transform = "";
      return undefined;
    }

    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 800;
    let trackWidth = trackEl.scrollWidth || vw;
    let startX = vw * (1 - INITIAL_RIGHT_PEEK);
    let currentX = startX;
    let targetX = startX;
    let rafId = 0;
    let lastTime = 0;

    const computeTarget = () => {
      const rect = stageEl.getBoundingClientRect();
      // Starts gliding as soon as cards enter from the bottom; finishes smoothly as they exit top
      const startY = vh * 0.94;
      const endY = -rect.height * 0.65;
      const verticalSpan = Math.max(1, startY - endY);
      const rawProgress = (startY - rect.top) / verticalSpan;
      const progress = Math.max(0, Math.min(1, rawProgress));

      // Glide cleanly so the 6th client card lands comfortably inside the right margin
      const rightMargin = Math.min(64, vw * 0.06);
      const endX = Math.min(vw * 0.08, vw - trackWidth - rightMargin);
      const travel = Math.max(0, startX - endX);

      return startX - progress * travel;
    };

    const applyTransform = (x) => {
      trackEl.style.transform = `translate3d(${x.toFixed(3)}px, 0, 0)`;
    };

    const measure = () => {
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 800;
      trackWidth = trackEl.scrollWidth || vw;
      startX = vw * (1 - INITIAL_RIGHT_PEEK);
      targetX = computeTarget();
      currentX = targetX;
      applyTransform(currentX);
    };

    const tick = (now) => {
      const dt = lastTime ? Math.min(40, Math.max(4, now - lastTime)) : 16.6667;
      lastTime = now;
      const dtNorm = dt / 16.6667;

      const ease = 1 - Math.pow(1 - LERP_FACTOR, dtNorm);
      currentX += (targetX - currentX) * ease;

      if (Math.abs(targetX - currentX) < 0.08) {
        currentX = targetX;
        applyTransform(currentX);
        rafId = 0;
        lastTime = 0;
        return;
      }

      applyTransform(currentX);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetX = computeTarget();
      startLoop();
    };

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(trackEl);

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      if (ro) ro.disconnect();
      trackEl.style.transform = "";
    };
  }, [reducedMotion]);

  return (
    <section aria-labelledby="om-heading" className="om-band">
      <div className="wrap">
        <div className="om-head">
          <div className="om-head__copy">
            <span className="eyebrow">Proof in the feed</span>
            <h2 id="om-heading" className="om-head__title">
              What our clients have achieved <em>with us.</em>
            </h2>
          </div>
        </div>
      </div>

      <div ref={stageRef} className="om-stage">
        <div className="om-fade om-fade--left" aria-hidden="true" />
        <div className="om-fade om-fade--right" aria-hidden="true" />

        <div
          className={`om-viewport${reducedMotion ? " om-viewport--static" : ""}`}
        >
          <div ref={trackRef} className="om-track">
            {POSTS.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}