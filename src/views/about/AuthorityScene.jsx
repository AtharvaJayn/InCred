import { useEffect, useRef } from "react";
import armLeft from "../../assets/about/arm-left.webp";
import armRight from "../../assets/about/arm-right.webp";

// "The birth of Authority". Credibility (left hand) and Visibility (right hand) meet; the spark becomes authority.
// Unified entry + pin scrub with exponential inertia damping (matches GSAP scrub smoothness without chunk delay).
const CX = 846, CY = 481;

const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + 0.09;
  const len = i % 3 === 0 ? 560 : i % 3 === 1 ? 300 : 190;
  return {
    x1: CX + Math.cos(a) * 26,
    y1: CY + Math.sin(a) * 26,
    x2: CX + Math.cos(a) * len,
    y2: CY + Math.sin(a) * len,
  };
});

const DUST = [
  [12, 22, 0], [24, 64, 1.2], [33, 38, 2.4], [41, 78, 0.6], [47, 18, 3.1], [55, 58, 1.8], [61, 30, 4.2],
  [68, 72, 0.3], [74, 44, 2.9], [82, 20, 1.5], [88, 62, 3.6], [93, 36, 0.9], [18, 48, 4.8], [52, 86, 2.1],
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);

export default function AuthorityScene() {
  const secRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLabelRef = useRef(null);
  const rightLabelRef = useRef(null);
  const warmRef = useRef(null);
  const raysRef = useRef(null);
  const ringInnerRef = useRef(null);
  const ringOuterRef = useRef(null);
  const glowRef = useRef(null);
  const sparkRef = useRef(null);
  const flashRef = useRef(null);
  const titleRef = useRef(null);
  const hintRef = useRef(null);

  // Preload & decode both WebP arm layers immediately when #about opens
  useEffect(() => {
    [armLeft, armRight].forEach((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
    });
  }, []);

  useEffect(() => {
    const sec = secRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!sec || !track || !stage) return undefined;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const applyState = (u) => {
      // Single continuous progress u in [0, 1] across entry + pin (zero velocity kink at pin boundary).
      // Hands enter early at 34% offset and glide smoothly to 0% by u = 0.72.
      const handT = clamp01(u / 0.72);
      const shift = 34 * (1 - easeOutQuad(handT));

      if (leftArmRef.current) {
        leftArmRef.current.style.transform = `translate3d(${(-shift).toFixed(3)}%, 0, 0)`;
      }
      if (rightArmRef.current) {
        rightArmRef.current.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      }

      // Labels fade in smoothly across entry and early pin
      const lblP = easeOutCubic(clamp01(u / 0.45));
      const lblOpacity = 0.15 + 0.85 * lblP;
      const lblY = (1 - lblP) * 10;
      if (leftLabelRef.current) {
        leftLabelRef.current.style.opacity = lblOpacity.toFixed(3);
        leftLabelRef.current.style.transform = `translate3d(0, ${lblY.toFixed(2)}px, 0)`;
      }
      if (rightLabelRef.current) {
        rightLabelRef.current.style.opacity = lblOpacity.toFixed(3);
        rightLabelRef.current.style.transform = `translate3d(0, ${lblY.toFixed(2)}px, 0)`;
      }

      // Golden spark, warm light, rays & GPU-scaled rings bloom right as fingertips meet
      const sparkP = easeOutCubic(clamp01((u - 0.56) / 0.2));
      const ringP = easeOutCubic(clamp01((u - 0.6) / 0.24));
      const flashP = Math.sin(clamp01((u - 0.64) / 0.18) * Math.PI) * 0.26;

      if (warmRef.current) warmRef.current.style.opacity = (sparkP * 0.58).toFixed(3);
      if (glowRef.current) glowRef.current.style.opacity = sparkP.toFixed(3);
      if (sparkRef.current) sparkRef.current.style.opacity = sparkP.toFixed(3);
      if (raysRef.current) raysRef.current.style.opacity = (sparkP * 0.72).toFixed(3);

      const innerScale = 0.72 + 0.28 * ringP;
      const outerScale = 0.76 + 0.24 * ringP;
      if (ringInnerRef.current) {
        ringInnerRef.current.style.opacity = (ringP * 0.78).toFixed(3);
        ringInnerRef.current.style.transform = `scale(${innerScale.toFixed(4)})`;
      }
      if (ringOuterRef.current) {
        ringOuterRef.current.style.opacity = (ringP * 0.4).toFixed(3);
        ringOuterRef.current.style.transform = `scale(${outerScale.toFixed(4)})`;
      }
      if (flashRef.current) flashRef.current.style.opacity = flashP.toFixed(3);

      // "THE BIRTH OF AUTHORITY" rises cleanly after contact
      const titleP = easeOutCubic(clamp01((u - 0.64) / 0.22));
      if (titleRef.current) {
        titleRef.current.style.opacity = titleP.toFixed(3);
        titleRef.current.style.transform = `translate3d(0, ${((1 - titleP) * 18).toFixed(2)}px, 0)`;
      }

      // Scroll hint fades out cleanly once pinning starts
      if (hintRef.current) {
        const hintIn = easeOutCubic(clamp01(u / 0.25));
        const hintOut = 1 - clamp01((u - 0.34) / 0.18);
        hintRef.current.style.opacity = (hintIn * hintOut).toFixed(3);
      }

      sec.classList.toggle("is-done", u >= 0.84);
    };

    if (mq.matches) {
      sec.classList.remove("is-live");
      applyState(1);
      return undefined;
    }

    sec.classList.add("is-live");

    let vh = window.innerHeight || 1;
    let stageH = stage.offsetHeight || vh;
    let trackH = track.offsetHeight || vh;
    let entrySpan = vh * 0.85;
    let pinSpan = Math.max(1, trackH - stageH);
    let totalSpan = entrySpan + pinSpan;

    const measure = () => {
      vh = window.innerHeight || 1;
      stageH = stage.offsetHeight || vh;
      trackH = track.offsetHeight || vh;
      entrySpan = vh * 0.85;
      pinSpan = Math.max(1, trackH - stageH);
      totalSpan = entrySpan + pinSpan;
    };

    const readTarget = () => {
      const top = track.getBoundingClientRect().top;
      return clamp01((entrySpan - top) / totalSpan);
    };

    let target = readTarget();
    let current = target;
    let rafId = 0;
    let lastTime = performance.now();

    applyState(current);

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      target = readTarget();
      const diff = target - current;

      if (Math.abs(diff) < 0.00025) {
        current = target;
        applyState(current);
        rafId = 0;
        return;
      }

      // Frame-rate-independent exponential scrub damping (silky on wheel ticks & touch)
      const alpha = 1 - Math.exp(-dt * 11);
      current += diff * alpha;
      applyState(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      target = readTarget();
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measure();
      kick();
    };

    const initRaf = window.requestAnimationFrame(() => {
      if (window.__lenis) window.__lenis.resize();
      measure();
      current = readTarget();
      target = current;
      applyState(current);
    });

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.cancelAnimationFrame(initRaf);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      sec.classList.remove("is-live", "is-done");
    };
  }, []);

  return (
    <section className="ab-scene" aria-labelledby="ab-h" ref={secRef}>
      <div className="ab-scene__track" ref={trackRef}>
        <div className="ab-stage" ref={stageRef}>
          <div className="ab-art" aria-hidden="true">
            <div className="ab-arms-mask">
              <img
                ref={leftArmRef}
                className="ab-arm ab-arm--l"
                src={armLeft}
                alt=""
                width="1672"
                height="941"
                loading="eager"
                decoding="async"
              />
              <img
                ref={rightArmRef}
                className="ab-arm ab-arm--r"
                src={armRight}
                alt=""
                width="1672"
                height="941"
                loading="eager"
                decoding="async"
              />
            </div>

            <div className="ab-warm" ref={warmRef} />

            <svg className="ab-fx" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid meet" focusable="false">
              <defs>
                <radialGradient id="ab-glow-g">
                  <stop offset="0" style={{ stopColor: "var(--gold-hi)" }} stopOpacity=".95" />
                  <stop offset=".18" style={{ stopColor: "var(--gold)" }} stopOpacity=".7" />
                  <stop offset=".5" style={{ stopColor: "var(--gold-lo)" }} stopOpacity=".22" />
                  <stop offset="1" style={{ stopColor: "var(--gold-lo)" }} stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ab-beam-v" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" style={{ stopColor: "var(--gold)" }} stopOpacity="0" />
                  <stop offset=".5" style={{ stopColor: "var(--gold-hi)" }} stopOpacity=".9" />
                  <stop offset="1" style={{ stopColor: "var(--gold)" }} stopOpacity="0" />
                </linearGradient>
                <linearGradient id="ab-beam-h" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" style={{ stopColor: "var(--gold)" }} stopOpacity="0" />
                  <stop offset=".5" style={{ stopColor: "var(--gold-hi)" }} stopOpacity=".9" />
                  <stop offset="1" style={{ stopColor: "var(--gold)" }} stopOpacity="0" />
                </linearGradient>
              </defs>
              <circle ref={ringOuterRef} className="ab-ring ab-ring--outer" cx={CX} cy={CY} r="420" />
              <circle ref={ringInnerRef} className="ab-ring" cx={CX} cy={CY} r="250" />
              <g ref={raysRef} className="ab-rays">
                {RAYS.map((r, i) => (
                  <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />
                ))}
                <rect x={CX - 1} y={CY - 380} width="2" height="760" fill="url(#ab-beam-v)" />
                <rect x={CX - 300} y={CY - 1} width="600" height="2" fill="url(#ab-beam-h)" />
              </g>
              <g className="ab-breathe">
                <circle ref={glowRef} className="ab-glow" cx={CX} cy={CY} r="300" fill="url(#ab-glow-g)" />
                <g ref={sparkRef} className="ab-spark">
                  <circle cx={CX} cy={CY} r="70" fill="url(#ab-glow-g)" />
                  <circle cx={CX} cy={CY} r="7" style={{ fill: "var(--gold-hi)" }} />
                </g>
              </g>
            </svg>
          </div>

          <div className="ab-dust" aria-hidden="true">
            {DUST.map(([x, y, d], i) => (
              <span key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-d}s` }} />
            ))}
          </div>
          <div className="ab-flash" ref={flashRef} aria-hidden="true" />

          <div className="ab-label ab-label--l" ref={leftLabelRef}>
            <p className="ab-label__h">Credibility</p>
            <p className="ab-label__sub">
              <span>Expertise</span> <span className="ab-sep" aria-hidden="true">/</span>{" "}
              <span>Trust</span> <span className="ab-sep" aria-hidden="true">/</span>{" "}
              <span>Substance</span>
            </p>
          </div>
          <div className="ab-label ab-label--r" ref={rightLabelRef}>
            <p className="ab-label__h">Visibility</p>
            <p className="ab-label__sub">
              <span>Reach</span> <span className="ab-sep" aria-hidden="true">/</span>{" "}
              <span>Attention</span> <span className="ab-sep" aria-hidden="true">/</span>{" "}
              <span>Recognition</span>
            </p>
          </div>

          <div className="ab-title" ref={titleRef}>
            <h2 id="ab-h" className="ab-title__h">
              <span className="ab-title__pre">The birth of</span>{" "}
              <span className="ab-title__main">Authority</span>
            </h2>
            <p className="ab-tag">Where expertise meets attention, influence is born.</p>
          </div>

          <p className="ab-hint" ref={hintRef} aria-hidden="true">
            <span className="ab-hint__pill">Scroll</span>
          </p>
        </div>
      </div>
    </section>
  );
}