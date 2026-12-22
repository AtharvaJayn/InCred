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

// Uniform-stroke typographic "in" letterform hit test
function isInsideInMark(x, y) {
  const dotDx = x + 0.68;
  const dotDy = y - 0.64;
  if (dotDx * dotDx + dotDy * dotDy <= 0.165 * 0.165) return true;

  if (x >= -0.82 && x <= -0.54 && y >= -0.82 && y <= 0.31) return true;
  if (x >= -0.21 && x <= 0.07 && y >= -0.82 && y <= 0.31) return true;

  if (y >= -0.16) {
    const adx = x - 0.31;
    const ady = y + 0.16;
    const r = Math.hypot(adx, ady);
    if (r >= 0.24 && r <= 0.52) return true;
  }

  if (x >= 0.55 && x <= 0.83 && y >= -0.82 && y <= -0.16) return true;
  return false;
}

function sampleRoundedSquarePerimeter(u, halfSize, cornerRadius) {
  const straight = 2 * (halfSize - cornerRadius);
  const arc = Math.PI * 0.5 * cornerRadius;
  const sideTotal = straight + arc;
  const total = sideTotal * 4;

  const d = (((u % 1) + 1) % 1) * total;
  const edgeIdx = Math.floor(d / sideTotal);
  const local = d - edgeIdx * sideTotal;

  const inner = halfSize - cornerRadius;
  let x = 0;
  let y = 0;

  if (local <= straight) {
    const t = local / straight;
    if (edgeIdx === 0) {
      x = -inner + t * straight;
      y = halfSize;
    } else if (edgeIdx === 1) {
      x = halfSize;
      y = inner - t * straight;
    } else if (edgeIdx === 2) {
      x = inner - t * straight;
      y = -halfSize;
    } else {
      x = -halfSize;
      y = -inner + t * straight;
    }
  } else {
    const a = (local - straight) / cornerRadius;
    if (edgeIdx === 0) {
      const ang = Math.PI * 0.5 - a;
      x = inner + Math.cos(ang) * cornerRadius;
      y = inner + Math.sin(ang) * cornerRadius;
    } else if (edgeIdx === 1) {
      const ang = -a;
      x = inner + Math.cos(ang) * cornerRadius;
      y = -inner + Math.sin(ang) * cornerRadius;
    } else if (edgeIdx === 2) {
      const ang = -Math.PI * 0.5 - a;
      x = -inner + Math.cos(ang) * cornerRadius;
      y = -inner + Math.sin(ang) * cornerRadius;
    } else {
      const ang = Math.PI - a;
      x = -inner + Math.cos(ang) * cornerRadius;
      y = inner + Math.sin(ang) * cornerRadius;
    }
  }

  return { x, y };
}

function buildMonogramParticles(isMobile) {
  const rng = createRng(20261222);

  const letterCount = isMobile ? 820 : 1520;
  const rimCount = isMobile ? 400 : 760;
  const ambientCount = isMobile ? 110 : 260;
  const total = letterCount + rimCount + ambientCount;

  const startPositions = new Float32Array(total * 3);
  const targetPositions = new Float32Array(total * 3);
  const sizes = new Float32Array(total);
  const seeds = new Float32Array(total);
  const delays = new Float32Array(total);
  const swirls = new Float32Array(total);
  const roles = new Float32Array(total);

  // Tighter scatter on narrow mobile viewports so particles converge gracefully inside the frame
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
    // Compact delay window (0.0 -> 0.14) so sculpting begins immediately and flows continuously
    const radialNorm = Math.min(1, Math.hypot(tx, ty) / 1.9);
    delays[idx] = Math.min(0.14, radialNorm * 0.06 + rng() * 0.06 + delayBias);
    swirls[idx] = (rng() < 0.5 ? -1 : 1) * (0.42 + rng() * 0.72);
    roles[idx] = role;
    idx++;
  };

  // 1. Dense luminous gold "in" letterform particles
  let placedLetters = 0;
  let guard = 0;
  while (placedLetters < letterCount && guard < letterCount * 35) {
    guard++;
    const x = -0.9 + rng() * 1.8;
    const y = -0.9 + rng() * 1.8;
    if (!isInsideInMark(x, y)) continue;
    const z = (rng() - 0.5) * 0.16 + 0.05;
    const size = (isMobile ? 1.22 : 1.35) + Math.pow(rng(), 2.0) * 1.5;
    pushParticle(x, y, z, size, 1.0, 1.45, 3.6, 0.0);
    placedLetters++;
  }

  // 2. Complete rounded-square LinkedIn emblem frame (all 4 corners smooth & intact)
  const frameHalf = 1.42;
  const cornerR = 0.28;
  for (let i = 0; i < rimCount; i++) {
    const u = (i + rng()) / rimCount;
    const pt = sampleRoundedSquarePerimeter(u, frameHalf, cornerR);
    const jitter = (rng() - 0.5) * 0.048;
    const len = Math.max(0.001, Math.hypot(pt.x, pt.y));
    const x = pt.x + (pt.x / len) * jitter;
    const y = pt.y + (pt.y / len) * jitter;
    const z = (rng() - 0.5) * 0.12 - 0.03;
    const size = (isMobile ? 1.05 : 1.15) + Math.pow(rng(), 2.2) * 1.25;
    pushParticle(x, y, z, size, 0.68, 1.6, 3.9, 0.02);
  }

  // 3. Subtle interior depth motes (kept light so they never create a noisy cloud)
  for (let i = 0; i < ambientCount; i++) {
    const isHalo = i % 3 === 0;
    let x;
    let y;
    let z;
    if (isHalo) {
      const ang = rng() * Math.PI * 2;
      const r = 1.52 + rng() * 0.42;
      x = Math.cos(ang) * r;
      y = Math.sin(ang) * r;
      z = (rng() - 0.5) * 0.5;
    } else {
      x = (rng() - 0.5) * 2.45;
      y = (rng() - 0.5) * 2.45;
      z = -0.14 + (rng() - 0.5) * 0.14;
    }
    const size = 0.8 + rng() * 0.95;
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
    // Balanced continuous convergence across the entire scroll range (no late snap)
    float smoothT = localT * localT * (3.0 - 2.0 * localT);
    float easeOutT = 1.0 - pow(1.0 - localT, 2.35);
    float eased = mix(smoothT, easeOutT, 0.55);
    float chaos = 1.0 - eased;

    vec3 pos = mix(aStart, position, eased);

    // Graceful spiral swirl as particles converge into the "in" mark
    float swirlAngle = aSwirl * chaos * sin(localT * 3.14159265);
    float c = cos(swirlAngle);
    float s = sin(swirlAngle);
    pos.xy = mat2(c, -s, s, c) * pos.xy;

    // Gentle orbital float when scattered -> quiet living shimmer when assembled
    float driftAmp = mix(0.012, 0.14, chaos);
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

    // Softly feather top & bottom edges of the canvas -> eliminates any visible horizontal density cliff
    float ndcY = gl_Position.y / max(0.001, gl_Position.w);
    float topFade = smoothstep(0.98, 0.42, ndcY);
    float bottomFade = smoothstep(-0.98, -0.56, ndcY);
    vEdgeMask = topFade * bottomFade * uEntryFade;

    float depth = max(1.6, -mvPosition.z);
    float lockedScale = mix(0.92, 0.96, eased);
    gl_PointSize = aSize * uPixelRatio * (13.2 / depth) * lockedScale * (1.0 + cursorForce * 0.48);

    vRole = aRole;
    vHighlight = cursorForce;
    vTwinkle = 0.74 + 0.26 * sin(uTime * (1.4 + aSeed * 2.4) + aSeed * 43.0);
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

    float core = smoothstep(0.24, 0.0, d);
    float halo = smoothstep(0.5, 0.05, d);

    vec3 bronze    = vec3(0.68, 0.46, 0.11); // #ad751c
    vec3 warmGold  = vec3(0.89, 0.65, 0.21); // #e3a535
    vec3 champagne = vec3(0.99, 0.91, 0.74); // #fde8bd

    vec3 baseCol = mix(bronze, warmGold, smoothstep(0.2, 0.95, vRole));
    float sparkle = clamp(core * (0.55 + 0.35 * vRole) + vHighlight * 0.78, 0.0, 1.0);
    vec3 finalCol = mix(baseCol, champagne, sparkle);

    // Stay understated & airy while scattered so density matches ambient site particles;
    // brighten steadily into a crisp golden emblem as particles lock in.
    float roleOpacity = mix(0.24, 0.96, vRole);
    float stateBoost = mix(0.34, 1.0, vLocked);
    float alpha = (halo * 0.42 + core * 0.58) * roleOpacity * stateBoost * vTwinkle * vEdgeMask;
    alpha = clamp(alpha + vHighlight * 0.32 * halo * vEdgeMask, 0.0, 0.96);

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
          x="26"
          y="26"
          width="228"
          height="228"
          rx="32"
          fill="rgba(227, 165, 53, 0.04)"
          stroke="url(#mono-gold-grad)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        <circle cx="88" cy="88" r="14" fill="url(#mono-gold-grad)" />
        <rect x="74" y="116" width="28" height="90" rx="3" fill="url(#mono-gold-grad)" />
        <path
          d="M124 116H152V131C159 120 171 113 187 113C213 113 226 130 226 159V206H198V163C198 147 190 138 176 138C160 138 152 148 152 164V206H124V116Z"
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
      fitScale = Math.max(0.55, Math.min(1.14, targetWorldSize / 2.86));
      particleCloud.scale.setScalar(fitScale);
    };

    const readScrollProgress = () => {
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const isNarrow = window.innerWidth <= 900;
      const scrollable = Math.max(1, rect.height - vh);

      // Start sculpting early as the section enters the viewport, and lock cleanly before unpinning
      const startTop = isNarrow ? vh * 0.54 : vh * 0.36;
      const endTop = -(scrollable * 0.82);
      const raw = (startTop - rect.top) / Math.max(1, startTop - endTop);
      targetProgress = Math.max(0, Math.min(1, raw));

      // Smooth fade-in on entry & fade-out on exit so particle density blends seamlessly with PostMarquee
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

      // Update hairline gold progress bar without triggering React re-renders
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${Math.max(0.04, smoothProgress).toFixed(4)})`;
      }

      // Bloom the warm ambient halo behind the "in" ONLY as the sculpture coalesces (zero blob below PostMarquee)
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
                    Book your free call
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