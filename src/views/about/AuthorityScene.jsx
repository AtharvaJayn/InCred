import { useRef } from "react";
import useAuthorityScene from "../../hooks/useAuthorityScene";
// Wall image switched off for now (light background instead, see about.css). To restore, uncomment this and the <img> below.
// import bg from "../../assets/about/bg.webp";
import armLeft from "../../assets/about/arm-left.webp";
import armRight from "../../assets/about/arm-right.webp";

// "The birth of Authority". Credibility (left hand) and Visibility (right hand) meet; the spark becomes authority.
// Scroll scrubs the scene while it is pinned (useAuthorityScene). Without motion it shows the final composition.
//
// Art layers (src/assets/about): bg, arm-left, arm-right share one 1672x941 canvas, so they line up. The SVG below
// uses the same canvas; the fingertips meet at (846, 481). Swap the files to change the art; keep them aligned.
const CX = 846, CY = 481;

const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + 0.09;
  const len = i % 3 === 0 ? 560 : i % 3 === 1 ? 300 : 190;
  return { x1: CX + Math.cos(a) * 26, y1: CY + Math.sin(a) * 26, x2: CX + Math.cos(a) * len, y2: CY + Math.sin(a) * len };
});

// Dust motes: fixed positions (no randomness at render), drifting in CSS.
const DUST = [
  [12, 22, 0], [24, 64, 1.2], [33, 38, 2.4], [41, 78, .6], [47, 18, 3.1], [55, 58, 1.8], [61, 30, 4.2],
  [68, 72, .3], [74, 44, 2.9], [82, 20, 1.5], [88, 62, 3.6], [93, 36, .9], [18, 48, 4.8], [52, 86, 2.1],
];

export default function AuthorityScene() {
  const ref = useRef(null);
  useAuthorityScene(ref);
  return (
    <section className="hero ab-scene" aria-labelledby="ab-h" ref={ref}>
      <div className="ab-stage">
        {/* <img className="ab-bg" src={bg} alt="" decoding="async" fetchpriority="high" /> */}
        <div className="ab-art" aria-hidden="true">
          <img className="ab-arm ab-arm--l" src={armLeft} alt="" decoding="async" />
          <img className="ab-arm ab-arm--r" src={armRight} alt="" decoding="async" />
          <div className="ab-warm" />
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
            <circle className="ab-ring ab-ring--outer" cx={CX} cy={CY} r="420" pathLength="1" />
            <circle className="ab-ring" cx={CX} cy={CY} r="250" pathLength="1" />
            <g className="ab-rays">
              {RAYS.map((r, i) => <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />)}
              <rect x={CX - 1} y={CY - 380} width="2" height="760" fill="url(#ab-beam-v)" />
              <rect x={CX - 300} y={CY - 1} width="600" height="2" fill="url(#ab-beam-h)" />
            </g>
            <g className="ab-breathe">
              <circle className="ab-glow" cx={CX} cy={CY} r="300" fill="url(#ab-glow-g)" />
              <g className="ab-spark">
                <circle cx={CX} cy={CY} r="70" fill="url(#ab-glow-g)" />
                <circle cx={CX} cy={CY} r="7" style={{ fill: "var(--gold-hi)" }} />
              </g>
            </g>
          </svg>
        </div>
        <div className="ab-dust" aria-hidden="true">
          {DUST.map(([x, y, d], i) => <span key={i} style={{ left: x + "%", top: y + "%", animationDelay: -d + "s" }} />)}
        </div>
        <div className="ab-flash" aria-hidden="true" />

        <div className="ab-label ab-label--l">
          <p className="ab-label__h">Credibility</p>
          <p className="ab-label__sub"><span>Expertise</span> <span className="ab-sep" aria-hidden="true">/</span> <span>Trust</span> <span className="ab-sep" aria-hidden="true">/</span> <span>Substance</span></p>
        </div>
        <div className="ab-label ab-label--r">
          <p className="ab-label__h">Visibility</p>
          <p className="ab-label__sub"><span>Reach</span> <span className="ab-sep" aria-hidden="true">/</span> <span>Attention</span> <span className="ab-sep" aria-hidden="true">/</span> <span>Recognition</span></p>
        </div>

        <div className="ab-title">
          <h1 id="ab-h">
            <span className="ab-title__pre">The birth of</span>
            {" "}
            <span className="ab-title__main">Authority</span>
          </h1>
          <p className="ab-tag">Where expertise meets attention, influence is born.</p>
        </div>

        {/* was: <p className="ab-hint" aria-hidden="true">Scroll</p>; the word now sits in a pill (8 Nov 2026) */}
        <p className="ab-hint" aria-hidden="true"><span className="ab-hint__pill">Scroll</span></p>
      </div>
    </section>
  );
}
