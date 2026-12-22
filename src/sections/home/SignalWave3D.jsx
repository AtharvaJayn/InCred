import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  attribute vec3 aTarget;
  attribute float aSeed;
  attribute float aSize;

  uniform float uTime;
  uniform float uAlign;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerActive;

  varying float vAlpha;
  varying float vGoldMix;

  void main() {
    // Organic chaotic drift (Unstructured expertise)
    float driftX = sin(uTime * 0.42 + aSeed * 19.0) * 0.48 + cos(uTime * 0.25 + aSeed * 7.0) * 0.22;
    float driftY = cos(uTime * 0.36 + aSeed * 23.0) * 0.44 + sin(uTime * 0.5 + aSeed * 13.0) * 0.16;
    float driftZ = sin(uTime * 0.3 + aSeed * 11.0) * 0.35;
    vec3 chaosPos = position + vec3(driftX, driftY, driftZ);

    // Parallel golden orbital streams (Strategic positioning)
    float waveY = sin(aTarget.x * 0.65 - uTime * 0.85 + aTarget.z * 1.4) * 0.14;
    float waveZ = cos(aTarget.x * 0.45 - uTime * 0.6 + aTarget.z) * 0.12;
    vec3 streamPos = vec3(aTarget.x, aTarget.y + waveY, aTarget.z + waveZ);

    // Local cursor focus amplifies alignment cleanly around the pointer
    vec2 pointerWorld = vec2(uPointer.x * 5.8, uPointer.y * 1.5);
    float distToCursor = distance(streamPos.xy, pointerWorld);
    float cursorPull = (1.0 - smoothstep(0.0, 2.4, distToCursor)) * uPointerActive * 0.55;

    float localAlign = clamp(uAlign + cursorPull, 0.0, 1.0);
    // Smoothstep for silky lock-in
    float t = localAlign * localAlign * (3.0 - 2.0 * localAlign);

    vec3 finalPos = mix(chaosPos, streamPos, t);

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float perspectiveScale = 14.0 / max(1.0, -mvPosition.z);
    gl_PointSize = aSize * uPixelRatio * perspectiveScale * (0.85 + 0.25 * t);

    // Subtle edge vignette along X so streams fade cleanly into obsidian
    float edgeFade = 1.0 - smoothstep(4.6, 6.4, abs(finalPos.x));
    vAlpha = edgeFade * (0.34 + 0.56 * t);
    vGoldMix = t;
  }
`;

const FRAGMENT_SHADER = `
  varying float vAlpha;
  varying float vGoldMix;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float core = smoothstep(0.5, 0.06, dist);
    vec3 bronze = vec3(0.72, 0.51, 0.13);   // #b88420
    vec3 brightGold = vec3(0.96, 0.85, 0.62); // #f5d89e
    vec3 color = mix(bronze, brightGold, vGoldMix * 0.85 + core * 0.25);

    gl_FragColor = vec4(color, core * vAlpha);
  }
`;

function StaticWaveFallback() {
  return (
    <svg
      viewBox="0 0 1200 220"
      fill="none"
      preserveAspectRatio="none"
      className="sw-fallback"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sw-line-gold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#b88420" stopOpacity="0" />
          <stop offset="25%" stopColor="#e3a535" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#f5d89e" stopOpacity="0.9" />
          <stop offset="75%" stopColor="#e3a535" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#b88420" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[54, 82, 110, 138, 166].map((y, idx) => (
        <path
          key={y}
          d={`M0 ${y} C 260 ${y - 18 + idx * 3}, 520 ${y + 18 - idx * 3}, 800 ${y - 10} C 980 ${y + 10}, 1100 ${y - 4}, 1200 ${y}`}
          stroke="url(#sw-line-gold)"
          strokeWidth={idx === 2 ? '1.6' : '1'}
          strokeDasharray={idx % 2 === 0 ? 'none' : '4 8'}
        />
      ))}
    </svg>
  );
}

export default function SignalWave3D() {
  const sectionRef = useRef(null);
  const hostRef = useRef(null);
  const [aligned, setAligned] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setUseFallback(true);
      setAligned(true);
      return undefined;
    }

    const sectionEl = sectionRef.current;
    const hostEl = hostRef.current;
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
      setAligned(true);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.domElement.className = 'sw-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 3, 0.1, 30);
    camera.position.set(0, 0, 5.4);

    // Lightweight particle buffer: 520 particles on desktop, 260 on mobile
    const isSmall = window.innerWidth < 760;
    const count = isSmall ? 260 : 520;
    const streams = 5;

    const chaosPositions = new Float32Array(count * 3);
    const targetPositions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const lane = i % streams;
      const u = Math.floor(i / streams) / Math.max(1, Math.floor(count / streams) - 1);

      // Chaotic cloud coordinates
      chaosPositions[i3] = (Math.random() - 0.5) * 12.2;
      chaosPositions[i3 + 1] = (Math.random() - 0.5) * 3.1;
      chaosPositions[i3 + 2] = (Math.random() - 0.5) * 2.2;

      // Clean parallel orbital wave lines
      const x = (u - 0.5) * 12.0;
      const laneOffset = (lane - (streams - 1) * 0.5) * 0.42;
      const arch = Math.cos(x * 0.24) * 0.14;
      targetPositions[i3] = x;
      targetPositions[i3 + 1] = laneOffset + arch;
      targetPositions[i3 + 2] = (lane - 2) * 0.18;

      seeds[i] = Math.random();
      sizes[i] = lane === 2 ? 1.55 + Math.random() * 0.85 : 1.05 + Math.random() * 0.85;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(chaosPositions, 3));
    geometry.setAttribute('aTarget', new THREE.BufferAttribute(targetPositions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const uniforms = {
      uTime: { value: 0 },
      uAlign: { value: 0.1 },
      uPixelRatio: { value: dpr },
      uPointer: { value: new THREE.Vector2(0, 0) },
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

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let inView = false;
    let rafId = 0;
    let targetAlign = 0.12;
    let smoothAlign = 0.12;
    let pointerActiveTarget = 0;
    let lastAlignedFlag = false;
    const ptrTarget = new THREE.Vector2(0, 0);
    const t0 = performance.now();

    const resize = () => {
      const w = hostEl.clientWidth;
      const h = hostEl.clientHeight;
      if (w <= 0 || h <= 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const updateScrollAlign = () => {
      const rect = sectionEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Enters bottom as chaotic noise -> smoothly aligns as it passes viewport center
      const raw = (vh * 0.9 - rect.top) / (vh * 0.65);
      const clamped = Math.max(0, Math.min(1, raw));
      targetAlign = 0.08 + clamped * 0.88;
    };

    const tick = (now) => {
      if (!inView || document.hidden || hostEl.clientWidth === 0) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      uniforms.uTime.value = (now - t0) * 0.001;
      smoothAlign += (targetAlign - smoothAlign) * 0.075;
      uniforms.uAlign.value = smoothAlign;

      uniforms.uPointer.value.lerp(ptrTarget, 0.1);
      uniforms.uPointerActive.value +=
        (pointerActiveTarget - uniforms.uPointerActive.value) * 0.08;

      const isNowAligned = smoothAlign > 0.56 || pointerActiveTarget > 0.5;
      if (isNowAligned !== lastAlignedFlag) {
        lastAlignedFlag = isNowAligned;
        setAligned(isNowAligned);
      }

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && inView && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      updateScrollAlign();
      startLoop();
    };

    const onPointerMove = (e) => {
      const rect = sectionEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ptrTarget.set(
        ((e.clientX - rect.left) / rect.width - 0.5) * 2,
        -(((e.clientY - rect.top) / rect.height - 0.5) * 2)
      );
      pointerActiveTarget = 1;
      startLoop();
    };

    const onPointerLeave = () => {
      pointerActiveTarget = 0;
    };

    const onVisibility = () => {
      if (!document.hidden && inView) startLoop();
    };

    const onViewChange = (e) => {
      if (e.detail?.view === 'home') {
        resize();
        updateScrollAlign();
        startLoop();
      }
    };

    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(hostEl);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? false;
              if (inView) {
                resize();
                updateScrollAlign();
                startLoop();
              }
            },
            { rootMargin: '120px 0px' }
          )
        : null;
    if (io) io.observe(sectionEl);

    resize();
    updateScrollAlign();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    sectionEl.addEventListener('pointermove', onPointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('viewchange', onViewChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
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
    <div
      ref={sectionRef}
      className={`sw-band${aligned ? ' is-aligned' : ''}`}
      role="region"
      aria-label="From unstructured expertise to strategic positioning"
    >
      <div ref={hostRef} className="sw-host">
        {useFallback ? <StaticWaveFallback /> : null}
      </div>

      <div className="wrap sw-overlay">
        <span className={`sw-label sw-label--left${!aligned ? ' is-active' : ''}`}>
          Unstructured expertise
        </span>
        <span className="sw-divider-line" aria-hidden="true" />
        <span className={`sw-label sw-label--right${aligned ? ' is-active' : ''}`}>
          Strategic positioning
        </span>
      </div>
    </div>
  );
}