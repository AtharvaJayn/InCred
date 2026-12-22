import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// Domain-warped volumetric obsidian & burnished-gold nebula + fine drifting stardust.
// Single fullscreen pass (very lightweight GPU footprint).
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  // Subtle fine golden stardust drifting at parallax speed
  float starLayer(vec2 uv, float scale, float scrollShift, float t) {
    vec2 p = uv * scale + vec2(t * 0.04, -scrollShift * 0.65);
    vec2 id = floor(p);
    vec2 gv = fract(p) - 0.5;
    float rnd = hash(id);
    // Only keep ~7% of cells so dust feels refined and sparse, never noisy
    if (rnd < 0.93) return 0.0;
    vec2 offset = vec2(hash(id + 13.7), hash(id + 29.3)) - 0.5;
    float d = length(gv - offset * 0.55);
    float twinkle = 0.55 + 0.45 * sin(t * (1.2 + rnd * 2.2) + rnd * 31.4);
    return smoothstep(0.085, 0.0, d) * twinkle;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
    vec2 p = (vUv - 0.5) * aspect;
    vec2 mouseP = (uMouse - 0.5) * aspect;

    float t = uTime * 0.075;
    float scrollDrift = uScroll * 1.15;

    // Gentle magnetic distortion around the pointer
    vec2 toMouse = p - mouseP;
    float mDist = length(toMouse);
    float mInfluence = exp(-mDist * mDist * 4.2) * uMouseActive;
    vec2 flowUv = p * 1.45 + vec2(0.0, -scrollDrift) - toMouse * mInfluence * 0.24;

    // Two-stage domain warping creates silky liquid-gold smoke ribbons
    vec2 q = vec2(
      fbm(flowUv + vec2(t * 0.65, t * 0.28)),
      fbm(flowUv + vec2(-t * 0.45 + 5.2, t * 0.35 + 1.3))
    );

    vec2 r = vec2(
      fbm(flowUv + 2.35 * q + vec2(1.7, 9.2) + t * 0.35),
      fbm(flowUv + 2.35 * q + vec2(8.3, 2.8) - t * 0.28)
    );

    float density = fbm(flowUv + 1.85 * r);

    // Sculpt a sweeping diagonal galactic current across the viewport
    float ribbon = exp(-pow((p.y + sin(p.x * 1.15 + scrollDrift * 0.9) * 0.28) * 1.65, 2.0));
    float mist = smoothstep(0.24, 0.88, density * 0.82 + ribbon * 0.32);
    float coreFilament = smoothstep(0.56, 0.94, density * (0.65 + 0.55 * r.x)) * (0.45 + 0.55 * ribbon);

    // Executive obsidian & antique gold palette (strictly warm, zero neon)
    vec3 obsidian   = vec3(0.039, 0.031, 0.024); // #0a0806
    vec3 umberSmoke = vec3(0.118, 0.078, 0.036); // deep bronze shadow
    vec3 antiqueGld = vec3(0.560, 0.365, 0.095); // #8f5d18
    vec3 burnished  = vec3(0.890, 0.647, 0.208); // #e3a535
    vec3 champagne  = vec3(0.965, 0.855, 0.635); // #f6daa2

    vec3 col = obsidian;
    col = mix(col, umberSmoke, mist * 0.72);
    col = mix(col, antiqueGld, smoothstep(0.38, 0.82, mist) * 0.42);
    col += burnished * coreFilament * 0.34;

    // Cursor-tracking warm champagne nebula bloom (illuminates filaments near pointer)
    float cursorHalo = exp(-mDist * mDist * 5.2) * uMouseActive;
    col += mix(burnished, champagne, 0.45) * cursorHalo * (0.11 + 0.22 * mist);

    // Fine drifting gold micro-dust
    float dust1 = starLayer(p, 11.0, scrollDrift, uTime);
    float dust2 = starLayer(p + 3.1, 18.5, scrollDrift * 1.35, uTime * 0.75);
    col += champagne * (dust1 * 0.38 + dust2 * 0.24) * (0.45 + 0.55 * mist + cursorHalo * 0.8);

    // Subtle edge vignette keeps center readable & luxury-framed
    float vignette = smoothstep(1.32, 0.22, length((vUv - 0.5) * vec2(1.15, 1.05)));
    col *= (0.58 + 0.42 * vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function ObsidianNebula() {
  const hostRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setFallback(true);
      return undefined;
    }

    const hostEl = hostRef.current;
    if (!hostEl) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return undefined;
    }

    // Cap pixel ratio at 1.25 for silky 60fps volumetric shading across all displays
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(dpr);
    renderer.domElement.className = 'ho-nebula__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    let rafId = 0;
    let isHomeActive = document.body.dataset.view !== 'case-study' &&
      document.body.dataset.view !== 'audit' &&
      document.body.dataset.view !== 'about' &&
      document.body.dataset.view !== '180-days';
    let targetScroll = 0;
    let smoothScroll = 0;
    const targetMouse = new THREE.Vector2(0.5, 0.5);
    let targetMouseActive = 0;
    const t0 = performance.now();

    const resize = () => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      renderer.setSize(w, h, false);
      uniforms.uResolution.value.set(w, h);
    };

    const readScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = window.scrollY / maxScroll;
    };

    const tick = (now) => {
      if (!isHomeActive || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      uniforms.uTime.value = (now - t0) * 0.001;
      smoothScroll += (targetScroll - smoothScroll) * 0.06;
      uniforms.uScroll.value = smoothScroll;
      uniforms.uMouse.value.lerp(targetMouse, 0.065);
      uniforms.uMouseActive.value += (targetMouseActive - uniforms.uMouseActive.value) * 0.05;

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && isHomeActive && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetMouse.set(e.clientX / w, 1 - e.clientY / h);
      targetMouseActive = 1;
    };

    const onPointerLeave = () => {
      targetMouseActive = 0;
    };

    const onVisibility = () => {
      if (!document.hidden && isHomeActive) startLoop();
    };

    const onViewChange = (e) => {
      isHomeActive = e.detail?.view === 'home';
      if (isHomeActive) {
        resize();
        readScroll();
        startLoop();
      }
    };

    resize();
    readScroll();
    startLoop();

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('viewchange', onViewChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('viewchange', onViewChange);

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
      ref={hostRef}
      className={`ho-nebula${fallback ? ' ho-nebula--fallback' : ''}`}
      aria-hidden="true"
    />
  );
}