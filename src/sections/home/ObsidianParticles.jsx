import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  attribute float aSize;
  attribute float aWarmth;
  attribute float aHighlight;

  uniform float uPixelRatio;

  varying float vWarmth;
  varying float vHighlight;
  varying float vDepthFade;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.2, -mvPosition.z);
    // Perspective depth sizing + subtle bloom when energized by the cursor
    gl_PointSize = aSize * uPixelRatio * (11.5 / dist) * (1.0 + aHighlight * 0.55);

    vWarmth = aWarmth;
    vHighlight = aHighlight;
    vDepthFade = smoothstep(10.5, 2.2, dist);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  varying float vWarmth;
  varying float vHighlight;
  varying float vDepthFade;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;

    // Crisp luminous pinpoint core + delicate golden halo (zero smoke/mud)
    float core = smoothstep(0.24, 0.0, d);
    float halo = smoothstep(0.5, 0.06, d);

    vec3 deepGold  = vec3(0.72, 0.51, 0.13);  // #b88420
    vec3 warmGold  = vec3(0.89, 0.65, 0.21);  // #e3a535
    vec3 champagne = vec3(0.99, 0.91, 0.74);  // #fde8bd

    vec3 baseCol = mix(deepGold, warmGold, vWarmth);
    vec3 finalCol = mix(baseCol, champagne, clamp(core * 0.65 + vHighlight * 0.75, 0.0, 1.0));

    float alpha = (halo * 0.42 + core * 0.58) * (0.28 + 0.58 * vDepthFade + vHighlight * 0.35);
    gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.92));
  }
`;

function isHomeViewActive() {
  const v = document.body.dataset.view;
  return !v || v === 'home';
}

export default function ObsidianParticles() {
  const hostRef = useRef(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setReduced(true);
      return undefined;
    }

    const hostEl = hostRef.current;
    if (!hostEl) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setReduced(true);
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'ho-particles__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 30);
    camera.position.set(0, 0, 6.2);

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 240 : 560;

    // World bounds sized around camera frustum at z = 0
    let spanX = 12;
    let spanY = 8;

    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const warmths = new Float32Array(count);
    const highlights = new Float32Array(count);

    // Per-particle state for smooth 3D drift + cursor spring physics
    const baseX = new Float32Array(count);
    const baseY = new Float32Array(count);
    const baseZ = new Float32Array(count);
    const dispX = new Float32Array(count);
    const dispY = new Float32Array(count);
    const velX = new Float32Array(count);
    const velY = new Float32Array(count);
    const phase = new Float32Array(count);
    const driftSpeed = new Float32Array(count);

    const computeBounds = () => {
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const visibleH = 2 * Math.tan(vFovRad / 2) * camera.position.z;
      const visibleW = visibleH * camera.aspect;
      spanX = visibleW * 1.45;
      spanY = visibleH * 1.45;
    };

    const seedParticles = () => {
      for (let i = 0; i < count; i++) {
        baseX[i] = (Math.random() - 0.5) * spanX;
        baseY[i] = (Math.random() - 0.5) * spanY;
        // Depth from -3.6 (distant faint motes) to +1.4 (crisp foreground motes)
        baseZ[i] = -3.6 + Math.random() * 5.0;

        const depthFactor = (baseZ[i] + 3.6) / 5.0;
        sizes[i] = 1.15 + Math.pow(Math.random(), 2.2) * 2.1 + depthFactor * 0.65;
        warmths[i] = Math.random();
        highlights[i] = 0;
        phase[i] = Math.random() * Math.PI * 2;
        driftSpeed[i] = 0.14 + Math.random() * 0.24;

        positions[i * 3] = baseX[i];
        positions[i * 3 + 1] = baseY[i];
        positions[i * 3 + 2] = baseZ[i];
      }
    };

    const resize = () => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      computeBounds();
    };

    resize();
    seedParticles();

    const geometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const hiAttr = new THREE.BufferAttribute(highlights, 1);
    hiAttr.setUsage(THREE.DynamicDrawUsage);

    geometry.setAttribute('position', posAttr);
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aWarmth', new THREE.BufferAttribute(warmths, 1));
    geometry.setAttribute('aHighlight', hiAttr);

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uPixelRatio: { value: dpr },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Interactive pointer state in world coordinates at z = 0
    let pointerActive = false;
    let pointerWorldX = 0;
    let pointerWorldY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let prevPtrX = 0;
    let prevPtrY = 0;

    let smoothScrollY = window.scrollY;
    let rafId = 0;
    let homeActive = isHomeViewActive();
    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now) => {
      if (!homeActive || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(34, Math.max(6, now - lastTime));
      lastTime = now;
      const dtNorm = dt / 16.6667;
      const elapsed = (now - startTime) * 0.001;

      smoothScrollY += (window.scrollY - smoothScrollY) * Math.min(1, 0.1 * dtNorm);
      smoothPtrX += (pointerWorldX - smoothPtrX) * Math.min(1, 0.16 * dtNorm);
      smoothPtrY += (pointerWorldY - smoothPtrY) * Math.min(1, 0.16 * dtNorm);

      const ptrVx = smoothPtrX - prevPtrX;
      const ptrVy = smoothPtrY - prevPtrY;
      prevPtrX = smoothPtrX;
      prevPtrY = smoothPtrY;

      const halfY = spanY * 0.5;
      const interactRadius = isMobile ? 1.55 : 2.15;
      const interactRadiusSq = interactRadius * interactRadius;

      for (let i = 0; i < count; i++) {
        const z = baseZ[i];
        const depthNorm = (z + 3.6) / 5.0; // 0 (far) -> 1 (near)

        // Parallax vertical scroll wrap so particles travel smoothly with depth
        const scrollShift = smoothScrollY * (0.0012 + depthNorm * 0.0024);
        let y = baseY[i] + scrollShift;
        y = ((((y + halfY) % spanY) + spanY) % spanY) - halfY;

        // Calm ambient drift
        const driftX = Math.sin(elapsed * driftSpeed[i] + phase[i]) * 0.16;
        const driftY = Math.cos(elapsed * driftSpeed[i] * 0.8 + phase[i]) * 0.14;

        const targetX = baseX[i] + driftX;
        const targetY = y + driftY;

        const curX = targetX + dispX[i];
        const curY = targetY + dispY[i];

        let targetHi = 0;

        if (pointerActive) {
          // Project pointer slightly toward the particle's z plane for accurate feel
          const planeScale = (camera.position.z - z) / camera.position.z;
          const px = smoothPtrX * planeScale;
          const py = smoothPtrY * planeScale;

          const dx = curX - px;
          const dy = curY - py;
          const dSq = dx * dx + dy * dy;

          if (dSq < interactRadiusSq && dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const falloff = 1 - d / interactRadius;
            const force = falloff * falloff;

            // Tactile radial parting + subtle tangential wake following cursor velocity
            const nx = dx / d;
            const ny = dy / d;
            velX[i] += (nx * force * 0.038 + ptrVx * force * 0.18) * dtNorm;
            velY[i] += (ny * force * 0.038 + ptrVy * force * 0.18) * dtNorm;
            targetHi = falloff;
          }
        }

        // Damped spring pull back to natural orbit
        velX[i] += -dispX[i] * 0.018 * dtNorm;
        velY[i] += -dispY[i] * 0.018 * dtNorm;

        const damping = Math.pow(0.9, dtNorm);
        velX[i] *= damping;
        velY[i] *= damping;

        dispX[i] += velX[i] * dtNorm;
        dispY[i] += velY[i] * dtNorm;

        highlights[i] += (targetHi - highlights[i]) * Math.min(1, 0.12 * dtNorm);

        const i3 = i * 3;
        positions[i3] = targetX + dispX[i];
        positions[i3 + 1] = targetY + dispY[i];
        positions[i3 + 2] = z;
      }

      posAttr.needsUpdate = true;
      hiAttr.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && homeActive && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const ndcX = (e.clientX / w) * 2 - 1;
      const ndcY = -(e.clientY / h) * 2 + 1;
      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      const visibleH = 2 * Math.tan(vFovRad / 2) * camera.position.z;
      const visibleW = visibleH * camera.aspect;
      pointerWorldX = ndcX * (visibleW * 0.5);
      pointerWorldY = ndcY * (visibleH * 0.5);
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVisibility = () => {
      if (!document.hidden && homeActive) startLoop();
    };

    const onViewChange = (e) => {
      homeActive = e.detail?.view === 'home';
      if (homeActive) {
        resize();
        startLoop();
      }
    };

    startLoop();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('viewchange', onViewChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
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
      className={`ho-particles${reduced ? ' ho-particles--static' : ''}`}
      aria-hidden="true"
    />
  );
}