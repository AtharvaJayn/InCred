import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import CallButton from '../../components/CallButton.jsx';

function createRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Heavy, bold typographic "in" letterform hit test (stroke width = 0.36)
function isInsideInMark(x, y) {
  // Bold circular dot of "i"
  const dotDx = x + 0.74;
  const dotDy = y - 0.69;
  if (dotDx * dotDx + dotDy * dotDy <= 0.205 * 0.205) return true;

  // Bold vertical stem of "i"
  if (x >= -0.92 && x <= -0.56 && y >= -0.86 && y <= 0.32) return true;

  // Bold left vertical stem of "n"
  if (x >= -0.3 && x <= 0.06 && y >= -0.86 && y <= 0.32) return true;

  // Smooth bold upper arch of "n" (outer r = 0.61, inner r = 0.25 -> stroke = 0.36)
  if (y >= -0.25) {
    const adx = x - 0.31;
    const ady = y + 0.25;
    const r = Math.hypot(adx, ady);
    if (r >= 0.25 && r <= 0.61) return true;
  }

  // Bold right leg of "n"
  if (x >= 0.56 && x <= 0.92 && y >= -0.86 && y <= -0.25) return true;

  return false;
}

// Exact signed-distance field for a rounded square -> uniform thick border around all 4 corners
function sdRoundedBox(x, y, halfSize, radius) {
  const qx = Math.abs(x) - (halfSize - radius);
  const qy = Math.abs(y) - (halfSize - radius);
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  return outside + inside - radius;
}

function isInsideBorderFrame(x, y, outerHalf, cornerRadius, thickness) {
  const d = sdRoundedBox(x, y, outerHalf, cornerRadius);
  return d <= 0 && d >= -thickness;
}

function buildMonogramParticles(isMobile) {
  const rng = createRng(20261222);

  const letterCount = isMobile ? 1150 : 2100;
  const rimCount = isMobile ? 680 : 1200;
  const ambientCount = isMobile ? 90 : 200;
  const total = letterCount + rimCount + ambientCount;

  const startPositions = new Float32Array(total * 3);
  const targetPositions = new Float32Array(total * 3);
  const sizes = new Float32Array(total);
  const seeds = new Float32Array(total);
  const delays = new Float32Array(total);
  const swirls = new Float32Array(total);
  const roles = new Float32Array(total);

  const spreadScale = isMobile ? 0.68 : 1.0;
  const xAspect = isMobile ? 0.88 : 1.22;

  let idx = 0;

  const pushParticle = (tx, ty, tz, size, role, scatterMin, scatterMax, delayBias) => {
    const i3 = idx * 3;
    targetPositions[i3] = tx;
    targetPositions[i3 + 1] = ty;
    targetPositions[i3 + 2] = tz;

    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const radius =
      (scatterMin + Math.pow(rng(), 0.8) * (scatterMax - scatterMin)) * spreadScale;

    startPositions[i3] = tx * 0.48 + Math.sin(phi) * Math.cos(theta) * radius * xAspect;
    startPositions[i3 + 1] = ty * 0.48 + Math.sin(phi) * Math.sin(theta) * radius * 0.88;
    startPositions[i3 + 2] = tz + Math.cos(phi) * radius * 0.8;

    sizes[idx] = size;
    seeds[idx] = rng();
    const radialNorm = Math.min(1, Math.hypot(tx, ty) / 1.95);
    delays[idx] = Math.min(0.14, radialNorm * 0.06 + rng() * 0.06 + delayBias);
    swirls[idx] = (rng() < 0.5 ? -1 : 1) * (0.42 + rng() * 0.72);
    roles[idx] = role;
    idx++;
  };

  // 1. Dense, bold luminous gold "in" letterform particles
  let placedLetters = 0;
  let guard = 0;
  while (placedLetters < letterCount && guard < letterCount * 35) {
    guard++;
    const x = -0.96 + rng() * 1.92;
    const y = -0.9 + rng() * 1.84;
    if (!isInsideInMark(x, y)) continue;
    const z = (rng() - 0.5) * 0.16 + 0.06;
    const size = (isMobile ? 1.48 : 1.6) + Math.pow(rng(), 2.0) * 1.55;
    pushParticle(x, y, z, size, 1.0, 1.45, 3.6, 0.0);
    placedLetters++;
  }

  // 2. Thick uniform rounded-square border frame (0.16 thick across all edges & corners)
  const outerHalf = 1.48;
  const cornerR = 0.34;
  const borderThickness = 0.16;
  let placedRim = 0;
  let rimGuard = 0;
  while (placedRim < rimCount && rimGuard < rimCount * 40) {
    rimGuard++;
    const x = -outerHalf + rng() * (outerHalf * 2);
    const y = -outerHalf + rng() * (outerHalf * 2);
    if (!isInsideBorderFrame(x, y, outerHalf, cornerR, borderThickness)) continue;
    const z = (rng() - 0.5) * 0.12 - 0.02;
    const size = (isMobile ? 1.32 : 1.42) + Math.pow(rng(), 2.0) * 1.35;
    pushParticle(x, y, z, size, 0.9, 1.6, 3.9, 0.02);
    placedRim++;
  }

  // 3. Subtle interior/exterior depth motes
  for (let i = 0; i < ambientCount; i++) {
    const isHalo = i % 3 === 0;
    let x;
    let y;
    let z;
    if (isHalo) {
      const ang = rng() * Math.PI * 2;
      const r = 1.58 + rng() * 0.4;
      x = Math.cos(ang) * r;
      y = Math.sin(ang) * r;
      z = (rng() - 0.5) * 0.5;
    } else {
      x = (rng() - 0.5) * 2.45;
      y = (rng() - 0.5) * 2.45;
      z = -0.14 + (rng() - 0.5) * 0.14;
    }
    const size = 0.8 + rng() * 0.9;
    pushParticle(x, y, z, size, 0.22, 1.7, 4.0, 0.04);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(targetPositions, 3));
  geometry.setAttribute('aStart', new THREE.BufferAttribute(startPositions, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
  geometry.setAttribute('aSwirl', new THREE.BufferAttribute(swirls, 1));
  geometry.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));

  return geometry;
}

const VERTEX_SHADER = `
  attribute vec3 aStart;
  attribute float aSize;
  attribute float aSeed;
  attribute float aDelay;
  attribute float aSwirl;
  attribute float aRole;

  uniform float uTime;
  uniform float uProgress;
  uniform float uEntryFade;
  uniform float uPixelRatio;
  uniform vec2 uPointerLocal;
  uniform float uPointerActive;

  varying float vRole;
  varying float vHighlight;
  varying float vTwinkle;
  varying float vLocked;
  varying float vEdgeMask;

  void main() {
    float localT = clamp((uProgress - aDelay) / max(0.01, 1.0 - aDelay), 0.0, 1.0);
    float smoothT = localT * localT * (3.0 - 2.0 * localT);
    float easeOutT = 1.0 - pow(1.0 - localT, 2.35);
    float eased = mix(smoothT, easeOutT, 0.55);
    float chaos = 1.0 - eased;

    vec3 pos = mix(aStart, position, eased);

    // Graceful spiral swirl as particles converge into the bold "in" emblem
    float swirlAngle = aSwirl * chaos * sin(localT * 3.14159265);
    float c = cos(swirlAngle);
    float s = sin(swirlAngle);
    pos.xy = mat2(c, -s, s, c) * pos.xy;

    // Gentle orbital float when scattered -> quiet living shimmer when assembled
    float driftAmp = mix(0.01, 0.14, chaos);
    pos.x += sin(uTime * (0.45 + aSeed * 0.55) + aSeed * 25.0) * driftAmp;
    pos.y += cos(uTime * (0.38 + aSeed * 0.5) + aSeed * 19.0) * driftAmp;
    pos.z += sin(uTime * (0.32 + aSeed * 0.4) + aSeed * 31.0) * driftAmp * 0.75;

    // Tactile cursor interaction
    vec2 toCursor = pos.xy - uPointerLocal;
    float cDist = length(toCursor);
    float cursorForce = smoothstep(0.95, 0.0, cDist) * uPointerActive;
    vec2 pushDir = cDist > 0.0001 ? toCursor / cDist : vec2(0.0, 1.0);
    pos.xy += pushDir * cursorForce * cursorForce * 0.22;
    pos.z += cursorForce * 0.16;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Soft vertical edge feathering eliminates any visible particle density cliff
    float ndcY = gl_Position.y / max(0.001, gl_Position.w);
    float topFade = smoothstep(0.98, 0.42, ndcY);
    float bottomFade = smoothstep(-0.98, -0.56, ndcY);
    vEdgeMask = topFade * bottomFade * uEntryFade;

    float depth = max(1.6, -mvPosition.z);
    // Slightly swell particles as they lock in for a richer, bolder monolith
    float lockedScale = mix(0.92, 1.06, eased);
    gl_PointSize = aSize * uPixelRatio * (14.8 / depth) * lockedScale * (1.0 + cursorForce * 0.45);

    vRole = aRole;
    vHighlight = cursorForce;
    vTwinkle = 0.78 + 0.22 * sin(uTime * (1.4 + aSeed * 2.4) + aSeed * 43.0);
    vLocked = eased;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying float vRole;
  varying float vHighlight;
  varying float vTwinkle;
  varying float vLocked;
  varying float vEdgeMask;

  void main() {
    if (vEdgeMask <= 0.002) discard;

    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    float core = smoothstep(0.28, 0.0, d);
    float halo = smoothstep(0.5, 0.04, d);

    vec3 bronze    = vec3(0.72, 0.49, 0.12); // #b87d1f
    vec3 warmGold  = vec3(0.91, 0.67, 0.22); // #e8ab38
    vec3 champagne = vec3(1.0, 0.93, 0.77);  // #ffedc4

    vec3 baseCol = mix(bronze, warmGold, smoothstep(0.2, 0.9, vRole));
    float sparkle = clamp(core * (0.58 + 0.34 * vRole) + vHighlight * 0.75, 0.0, 1.0);
    vec3 finalCol = mix(baseCol, champagne, sparkle);

    float roleOpacity = mix(0.22, 0.98, vRole);
    float stateBoost = mix(0.32, 1.0, vLocked);
    float alpha = (halo * 0.44 + core * 0.62) * roleOpacity * stateBoost * vTwinkle * vEdgeMask;
    alpha = clamp(alpha + vHighlight * 0.3 * halo * vEdgeMask, 0.0, 0.98);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

function StaticMonogramFallback() {
  return (
    <div className="mono-fallback" aria-hidden="true">
      <svg viewBox="0 0 280 280" fill="none" className="mono-fallback__svg">
        <defs>
          <linearGradient id="mono-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbe3b5" />
            <stop offset="50%" stopColor="#e3a535" />
            <stop offset="100%" stopColor="#8d5d12" />
          </linearGradient>
        </defs>
        <rect
          x="22"
          y="22"
          width="236"
          height="236"
          rx="36"
          fill="rgba(227, 165, 53, 0.05)"
          stroke="url(#mono-gold-grad)"
          strokeWidth="14"
        />
        <circle cx="84" cy="84" r="17" fill="url(#mono-gold-grad)" />
        <rect x="68" y="114" width="32" height="96" rx="4" fill="url(#mono-gold-grad)" />
        <path
          d="M118 114H150V130C158 118 171 110 189 110C218 110 232 128 232 160V210H200V164C200 148 192 138 176 138C159 138 150 148 150 165V210H118V114Z"
          fill="url(#mono-gold-grad)"
        />
      </svg>
    </div>
  );
}

export default function LinkedInMonogram3D() {
  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const anchorRef = useRef(null);
  const haloRef = useRef(null);
  const progressFillRef = useRef(null);
  const [phase, setPhase] = useState(0);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setUseFallback(true);
      setPhase(1);
      return undefined;
    }

    const sectionEl = sectionRef.current;
    const hostEl = canvasHostRef.current;
    if (!sectionEl || !hostEl) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseFallback(true);
      setPhase(1);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'mono-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 40);
    camera.position.set(0, 0, 8.2);

    const isMobileInit = window.innerWidth < 768;
    const geometry = buildMonogramParticles(isMobileInit);

    const uniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uEntryFade: { value: 0 },
      uPixelRatio: { value: dpr },
      uPointerLocal: { value: new THREE.Vector2(99, 99) },
      uPointerActive: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const particleCloud = new THREE.Points(geometry, material);
    scene.add(particleCloud);

    let targetProgress = 0;
    let smoothProgress = 0;
    let targetEntryFade = 0;
    let smoothEntryFade = 0;
    let pointerNdcX = 0;
    let pointerNdcY = 0;
    let pointerActiveTarget = 0;
    let smoothTiltX = 0;
    let smoothTiltY = 0;
    let visibleW = 10;
    let visibleH = 6;
    let fitScale = 1;
    let inView = false;
    let rafId = 0;
    let lastPhase = 0;
    const clockStart = performance.now();

    const alignToAnchor = () => {
      const w = hostEl.clientWidth;
      const h = hostEl.clientHeight;
      if (w <= 0 || h <= 0) return;

      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 9.2 : 8.2;
      camera.updateProjectionMatrix();

      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      visibleH = 2 * Math.tan(vFovRad / 2) * camera.position.z;
      visibleW = visibleH * camera.aspect;

      const anchorEl = anchorRef.current;
      if (!anchorEl) return;

      const hostRect = hostEl.getBoundingClientRect();
      const anchorRect = anchorEl.getBoundingClientRect();
      if (!hostRect.width || !hostRect.height || !anchorRect.width) return;

      const cx = anchorRect.left + anchorRect.width * 0.5 - hostRect.left;
      const cy = anchorRect.top + anchorRect.height * 0.5 - hostRect.top;

      const ndcX = (cx / hostRect.width) * 2 - 1;
      const ndcY = -((cy / hostRect.height) * 2 - 1);

      particleCloud.position.set(
        ndcX * (visibleW * 0.5),
        ndcY * (visibleH * 0.5),
        0
      );

      const sizeFill = w < 640 ? 0.86 : 0.8;
      const targetWorldSize =
        (Math.min(anchorRect.width, anchorRect.height) / hostRect.height) *
        visibleH *
        sizeFill;
      fitScale = Math.max(0.55, Math.min(1.14, targetWorldSize / 2.98));
      particleCloud.scale.setScalar(fitScale);
    };

    const readScrollProgress = () => {
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const isNarrow = window.innerWidth <= 900;
      const scrollable = Math.max(1, rect.height - vh);

      const startTop = isNarrow ? vh * 0.54 : vh * 0.36;
      const endTop = -(scrollable * 0.82);
      const raw = (startTop - rect.top) / Math.max(1, startTop - endTop);
      targetProgress = Math.max(0, Math.min(1, raw));

      const enterT = Math.max(0, Math.min(1, (vh * 0.78 - rect.top) / (vh * 0.58)));
      const exitT = Math.max(0, Math.min(1, (rect.bottom - vh * 0.14) / (vh * 0.42)));
      targetEntryFade = enterT * exitT;
    };

    const renderFrame = (now) => {
      if (!inView || document.hidden || hostEl.clientWidth === 0) {
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(renderFrame);
      const elapsed = (now - clockStart) * 0.001;

      smoothProgress += (targetProgress - smoothProgress) * 0.11;
      smoothEntryFade += (targetEntryFade - smoothEntryFade) * 0.12;

      uniforms.uTime.value = elapsed;
      uniforms.uProgress.value = smoothProgress;
      uniforms.uEntryFade.value = smoothEntryFade;

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, smoothProgress).toFixed(4)})`;
      }

      if (haloRef.current) {
        const haloAlpha = Math.max(0, (smoothProgress - 0.35) / 0.65) * smoothEntryFade;
        haloRef.current.style.opacity = haloAlpha.toFixed(3);
      }

      const nextPhase = smoothProgress >= 0.6 ? 1 : 0;
      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setPhase(nextPhase);
      }

      const ptrWorldX = pointerNdcX * (visibleW * 0.5);
      const ptrWorldY = pointerNdcY * (visibleH * 0.5);
      const localX = (ptrWorldX - particleCloud.position.x) / Math.max(0.01, fitScale);
      const localY = (ptrWorldY - particleCloud.position.y) / Math.max(0.01, fitScale);

      uniforms.uPointerLocal.value.x += (localX - uniforms.uPointerLocal.value.x) * 0.14;
      uniforms.uPointerLocal.value.y += (localY - uniforms.uPointerLocal.value.y) * 0.14;
      uniforms.uPointerActive.value +=
        (pointerActiveTarget - uniforms.uPointerActive.value) * 0.1;

      const targetTiltX = pointerActiveTarget ? pointerNdcX : 0;
      const targetTiltY = pointerActiveTarget ? pointerNdcY : 0;
      smoothTiltX += (targetTiltX - smoothTiltX) * 0.06;
      smoothTiltY += (targetTiltY - smoothTiltY) * 0.06;

      particleCloud.rotation.y =
        Math.sin(elapsed * 0.32) * 0.08 * (1 - smoothProgress * 0.55) + smoothTiltX * 0.18;
      particleCloud.rotation.x =
        Math.cos(elapsed * 0.26) * 0.04 * (1 - smoothProgress * 0.55) - smoothTiltY * 0.12;

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && inView && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onScroll = () => {
      readScrollProgress();
      startLoop();
    };

    const onPointerMove = (e) => {
      const rect = hostEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerActiveTarget = 1;
    };

    const onPointerLeave = () => {
      pointerActiveTarget = 0;
    };

    const onVisibility = () => {
      if (!document.hidden && inView) startLoop();
    };

    const onViewChange = (e) => {
      if (e.detail?.view === 'home') {
        alignToAnchor();
        readScrollProgress();
        startLoop();
      }
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(alignToAnchor) : null;
    if (ro) {
      ro.observe(hostEl);
      if (anchorRef.current) ro.observe(anchorRef.current);
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? false;
              if (inView) {
                alignToAnchor();
                readScrollProgress();
                startLoop();
              }
            },
            { rootMargin: '200px 0px' }
          )
        : null;
    if (io) io.observe(sectionEl);

    alignToAnchor();
    readScrollProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', alignToAnchor, { passive: true });
    sectionEl.addEventListener('pointermove', onPointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('viewchange', onViewChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', alignToAnchor);
      sectionEl.removeEventListener('pointermove', onPointerMove);
      sectionEl.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('viewchange', onViewChange);
      if (ro) ro.disconnect();
      if (io) io.disconnect();

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === hostEl) {
        hostEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why-us"
      aria-labelledby="mono-heading"
      className={`mono-section${useFallback ? ' mono-section--static' : ''}`}
    >
      <div className="mono-sticky">
        <div ref={canvasHostRef} className="mono-stage-full" aria-hidden="true" />

        <div className="wrap mono-grid">
          <div className="mono-copy">
            <span className="eyebrow">Why senior leaders partner with us</span>

            <div className="mono-stage-copy">
              <div
                className={`mono-panel${phase === 0 ? ' is-active' : ''}`}
                aria-hidden={phase !== 0}
              >
                <h2 id={phase === 0 ? 'mono-heading' : undefined} className="mono-title">
                  Too busy running the firm to build your <em>LinkedIn?</em>
                </h2>
                <p className="mono-lead">
                  Not able to manage your LinkedIn due to professional work? We&apos;ve got you covered. Years of boardroom judgement shouldn&apos;t stay invisible while client mandates come first.
                </p>
              </div>

              <div
                className={`mono-panel${phase === 1 ? ' is-active' : ''}`}
                aria-hidden={phase !== 1}
              >
                <h2 id={phase === 1 ? 'mono-heading' : undefined} className="mono-title">
                  We turn scattered expertise into a <em>signal.</em>
                </h2>
                <p className="mono-lead">
                  Every regulatory shift, transaction lesson, and hard-won perspective — structured into a crisp, unmistakably senior presence in just 30 minutes/ week.
                </p>
                <div className="mono-cta">
                  <CallButton className="callbtn--gold mono-cta__btn" booking>
                    Book your free strategy call
                  </CallButton>
                </div>
              </div>
            </div>

            <div className="mono-progress" aria-hidden="true">
              <div className="mono-progress__track">
                <span
                  ref={progressFillRef}
                  className="mono-progress__fill"
                  style={{ transform: useFallback ? 'scaleX(1)' : 'scaleX(0.04)' }}
                />
              </div>
            </div>
          </div>

          <div ref={anchorRef} className="mono-anchor">
            <div
              ref={haloRef}
              className="mono-halo"
              style={{ opacity: useFallback ? 1 : 0 }}
              aria-hidden="true"
            />
            {useFallback ? <StaticMonogramFallback /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}