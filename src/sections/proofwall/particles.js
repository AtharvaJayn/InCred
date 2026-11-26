// The particle layer: ONE THREE.Points draw call over the pinned stage, orthographic camera in CSS pixels.
// Every particle is one sampled pixel of a screenshot: it knows where it starts (a corner of the stage, or a spot
// on the open viewer image), where it lands (its pixel on the wall), its colour and its tile's delay. The vertex
// shader moves all of them from a single uniform (uP, build progress 0..1), so the CPU only sets numbers per frame.
// Loaded lazily (separate chunk) only when the section comes near.
import {
  WebGLRenderer, Scene, OrthographicCamera, BufferGeometry, BufferAttribute, Points, ShaderMaterial,
  AdditiveBlending, NormalBlending,
} from 'three';
import { DUR, JIT, REVEAL } from './layout.js';

const VERT = /* glsl */`
  attribute vec2 aStart;
  attribute vec2 aTarget;
  attribute vec3 aColor;
  attribute float aDelay;
  attribute float aSeed;
  attribute float aSize;
  uniform float uP, uDur, uJit, uReveal, uTint, uBurst, uStartVis, uDpr;
  uniform vec3 uGlow, uSpark;
  varying vec3 vColor;
  varying float vAlpha, vLand;
  void main(){
    float t0 = aDelay + fract(aSeed * 13.17) * uJit;
    float t = clamp((uP - t0) / uDur, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    // curved path: quadratic bezier with a control point pushed sideways, plus a small burst on departure
    vec2 dir = aTarget - aStart;
    float len = length(dir) + 1e-3;
    vec2 nrm = vec2(-dir.y, dir.x) / len;
    vec2 ctrl = mix(aStart, aTarget, 0.42) + nrm * (fract(aSeed * 7.31) - 0.5) * 0.55 * len;
    vec2 p = mix(mix(aStart, ctrl, e), mix(ctrl, aTarget, e), e);
    float a = aSeed * 6.2831;
    p += vec2(cos(a), sin(a)) * sin(3.14159 * t) * uBurst * (0.4 + fract(aSeed * 3.7));
    // landed = a square "pixel" of the screenshot; in flight = a soft round spark
    float landEnd = smoothstep(0.78, 1.0, t);
    float landStart = uStartVis * (1.0 - smoothstep(0.0, 0.22, t));
    vLand = max(landEnd, landStart);
    float land = aDelay + uJit + uDur;
    float rev = smoothstep(land - 0.03, land + uReveal, uP);   // the real image fades in, the particles fade out
    float vis = uStartVis > 0.5 ? 1.0 : step(1e-4, t) * smoothstep(0.0, 0.05, t);
    vAlpha = vis * (1.0 - rev);
    vec3 flight = mix(uGlow, uSpark, step(0.82, fract(aSeed * 5.13)));
    vColor = mix(aColor, flight, uTint * (1.0 - vLand));
    gl_PointSize = aSize * mix(0.55, 1.12, vLand) * uDpr;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
  }
`;

const FRAG = /* glsl */`
  precision mediump float;
  uniform float uDark;
  varying vec3 vColor;
  varying float vAlpha, vLand;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float roundA = uDark > 0.5 ? (1.0 - smoothstep(0.05, 0.5, d)) : (1.0 - smoothstep(0.34, 0.5, d));
    float a = mix(roundA, 1.0, vLand) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

export default function createParticles(canvas, { tier, theme, colors }) {
  const lite = tier === 'lite';
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false,
    powerPreference: lite ? 'low-power' : 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(0, 1, 0, 1, -10, 10);   // top=0, bottom=H: y grows downward like CSS
  camera.position.z = 5;
  const uniforms = {
    uP: { value: 0 }, uDur: { value: DUR }, uJit: { value: JIT }, uReveal: { value: REVEAL },
    uTint: { value: 0.7 }, uBurst: { value: 6 }, uStartVis: { value: 0 }, uDpr: { value: 1 },
    uGlow: { value: [1, 0.8, 0.4] }, uSpark: { value: [1, 1, 1] }, uDark: { value: 1 },
  };
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthTest: false, depthWrite: false });
  let points = null, geometry = null, dpr = 1, w = 1, h = 1, lost = false;

  function setTheme(next, c) {
    const dark = next !== 'light';
    uniforms.uDark.value = dark ? 1 : 0;
    material.blending = dark ? AdditiveBlending : NormalBlending;
    material.needsUpdate = true;
    if (c && c.glow) uniforms.uGlow.value = c.glow;
    if (c && c.spark) uniforms.uSpark.value = c.spark;
  }
  setTheme(theme, colors);

  function resize(width, height, maxDpr) {
    w = Math.max(1, width); h = Math.max(1, height);
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.left = 0; camera.right = w; camera.top = 0; camera.bottom = h;
    camera.updateProjectionMatrix();
    uniforms.uDpr.value = dpr;
  }

  function setGeometry(arrays) {
    if (points) { scene.remove(points); geometry.dispose(); }
    geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(arrays.count * 3), 3));
    geometry.setAttribute('aStart', new BufferAttribute(arrays.start, 2));
    geometry.setAttribute('aTarget', new BufferAttribute(arrays.target, 2));
    geometry.setAttribute('aColor', new BufferAttribute(arrays.color, 3));
    geometry.setAttribute('aDelay', new BufferAttribute(arrays.delay, 1));
    geometry.setAttribute('aSeed', new BufferAttribute(arrays.seed, 1));
    geometry.setAttribute('aSize', new BufferAttribute(arrays.size, 1));
    geometry.boundingSphere = null;
    points = new Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
  }

  // Sample `img` (cover-fitted, anchored top, like the tile's object-fit) into cols×rows colours.
  const sampler = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function sample(img, cols, rows, tileAspect) {
    sampler.canvas.width = cols; sampler.canvas.height = rows;
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    let sx = 0, sy = 0, sw = iw, sh = ih;
    if (tileAspect) {
      if (iw / ih > tileAspect) { sw = ih * tileAspect; sx = (iw - sw) / 2; } else { sh = iw / tileAspect; }
    }
    sampler.clearRect(0, 0, cols, rows);
    sampler.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
    return sampler.getImageData(0, 0, cols, rows).data;
  }

  function alloc(n) {
    return { count: n, start: new Float32Array(n * 2), target: new Float32Array(n * 2), color: new Float32Array(n * 3),
      delay: new Float32Array(n), seed: new Float32Array(n), size: new Float32Array(n) };
  }

  /** Particles for building the wall: every tile from the corner of its quadrant of the stage. */
  function buildWall(tiles, images, offset, budget) {
    const area = tiles.reduce((a, t) => a + t.w * t.h, 0) || 1;
    const step = Math.max(2.5, Math.sqrt(area / budget));
    const plan = tiles.map((t) => {
      const cols = Math.max(1, Math.round(t.w / step)), rows = Math.max(1, Math.round(t.h / step));
      return { t, cols, rows };
    });
    const n = plan.reduce((a, p) => a + p.cols * p.rows, 0);
    const A = alloc(n);
    let k = 0;
    const spread = Math.hypot(w, h) * 0.07;
    for (const { t, cols, rows } of plan) {
      const img = t.more ? null : images.get(t.id);
      const px = img && img.complete && img.naturalWidth ? sample(img, cols, rows, t.w / t.h) : null;
      const cx = offset.x + t.x + t.w / 2, cy = offset.y + t.y + t.h / 2;
      const cornerX = cx < w / 2 ? 0 : w, cornerY = cy < h / 2 ? 0 : h;
      const outX = cornerX === 0 ? -1 : 1, outY = cornerY === 0 ? -1 : 1;
      const cw = t.w / cols, ch = t.h / rows, size = Math.max(cw, ch) * 1.06;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++, k++) {
          const s = Math.random();
          A.start[k * 2] = cornerX + outX * Math.random() * spread * 0.6 - outX * Math.random() * spread;
          A.start[k * 2 + 1] = cornerY + outY * Math.random() * spread * 0.6 - outY * Math.random() * spread;
          A.target[k * 2] = offset.x + t.x + (c + 0.5) * cw;
          A.target[k * 2 + 1] = offset.y + t.y + (r + 0.5) * ch;
          const j = (r * cols + c) * 4;
          if (px) { A.color[k * 3] = px[j] / 255; A.color[k * 3 + 1] = px[j + 1] / 255; A.color[k * 3 + 2] = px[j + 2] / 255; }
          else { A.color[k * 3] = 0.85; A.color[k * 3 + 1] = 0.66; A.color[k * 3 + 2] = 0.3; }
          A.delay[k] = t.delay; A.seed[k] = s; A.size[k] = size;
        }
      }
    }
    uniforms.uDur.value = DUR; uniforms.uJit.value = JIT; uniforms.uTint.value = 0.72;
    uniforms.uBurst.value = 5; uniforms.uStartVis.value = 0;
    setGeometry(A);
  }

  /** Particles for closing the viewer: the open image breaks up and flies back into its tile. */
  function buildShatter(img, from, to, budget) {
    const step = Math.max(3, Math.sqrt((from.w * from.h) / budget));
    const cols = Math.max(1, Math.round(from.w / step)), rows = Math.max(1, Math.round(from.h / step));
    const px = sample(img, cols, rows, null);
    const A = alloc(cols * rows);
    const fw = from.w / cols, fh = from.h / rows, tw = to.w / cols, th = to.h / rows;
    let k = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, k++) {
        A.start[k * 2] = from.x + (c + 0.5) * fw; A.start[k * 2 + 1] = from.y + (r + 0.5) * fh;
        A.target[k * 2] = to.x + (c + 0.5) * tw; A.target[k * 2 + 1] = to.y + (r + 0.5) * th;
        const j = k * 4;
        A.color[k * 3] = px[j] / 255; A.color[k * 3 + 1] = px[j + 1] / 255; A.color[k * 3 + 2] = px[j + 2] / 255;
        A.delay[k] = 0; A.seed[k] = Math.random(); A.size[k] = Math.max(fw, fh) * 1.08;
      }
    }
    uniforms.uDur.value = 0.72; uniforms.uJit.value = 0.16; uniforms.uTint.value = 0.18;
    uniforms.uBurst.value = Math.min(90, from.w * 0.08); uniforms.uStartVis.value = 1;
    setGeometry(A);
    return { delay: 0, jit: 0.16, dur: 0.72 };
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });

  return {
    resize, setTheme, buildWall, buildShatter,
    setProgress(p) { uniforms.uP.value = p; },
    render() { if (!lost && points) renderer.render(scene, camera); },
    clear() { if (!lost) renderer.clear(); },
    get lost() { return lost; },
    dispose() {
      if (points) { scene.remove(points); geometry.dispose(); points = null; }
      material.dispose();
      renderer.dispose();
      // No renderer.forceContextLoss() here: the engine makes a new layer on this same canvas when the section comes
      // back into range (engine.js loadLayer), and a canvas whose context was forced lost can never get it back, so the
      // particles (and the viewer's shatter) stopped working after scrolling away once. (7 Nov 2026, home page integration)
    },
  };
}
