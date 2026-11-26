// ORBIT · 180 — the 3D world: you are a sphere in a crowd, and every month of showing up adds gravity.
// The crowd (one Points draw call) is moved entirely on the GPU from uDay, so the CPU sets a few uniforms per
// frame; scrubbing backwards replays the story exactly. The shell (Orbit180.jsx) owns scroll, layout and theme
// state; this file only draws. API: see ORBIT_CONTRACT.md.
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, Matrix3, Matrix4, Mesh, NormalBlending,
  PerspectiveCamera, PlaneGeometry, Points, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3,
  WebGLRenderer,
} from 'three';
import { BEATS, IMPACT_DAYS, dipAt, ramp, smooth, DATA } from './timeline';
import { TIER } from './device';
import {
  CROWD_VERT, CROWD_FRAG, SPHERE_VERT, SPHERE_FRAG, BILLBOARD_VERT, HALO_FRAG, PLANE_VERT, RINGS_FRAG,
  STREAK_VERT, STREAK_FRAG, GHOST_FRAG, DUST_VERT, DUST_FRAG,
} from './scene-shaders';

// Used only if a token fails to resolve. The real colours always come from the section's CSS tokens.
const FALLBACK = {
  dark: { bg: '#0e1526', dust: '#5b6782', lit: '#f0b54a', core: '#f6c768', glow: '#f3b041', ghost: '#8b93a3' },
  light: { bg: '#f6f3ec', dust: '#2a3a63', lit: '#c98a1c', core: '#e7a73a', glow: '#e3a535', ghost: '#9aa1ad' },
};

// Where the sphere sits on screen (fractions of the stage), so the overlay can keep its text clear of it.
const COMPOSE = {
  wide: { x: 0.38, y: 0.52, sunX: 0.72, sunY: 0.52, ghostX: 0.28, ghostY: 0.52, fov: 38, dist: 1 },
  tall: { x: 0.5, y: 0.34, sunX: 0.5, sunY: 0.7, ghostX: 0.5, ghostY: 0.28, fov: 42, dist: 1.22 },
};

const STREAK_SPAN = 5;     // story days a prospect takes to streak into the core
const TRAIL = 28;          // points per streak
const MAX_PARTICLES = Math.max(TIER.full.particles, TIER.lite.particles);
const TAU = Math.PI * 2;

// ---------- data ----------
function rng(seed) {   // mulberry32: the same crowd on every load
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r) => { let s = 0; for (let i = 0; i < 4; i++) s += r(); return (s - 2) / 0.58; };

// Share of the eventual 180-day follower growth reached by `day` (0..1), from the illustrative targets.
const T = DATA.TARGETS;
const GROWTH = T[T.length - 1].followers - T[0].followers;
function growthAt(day) {
  for (let i = 1; i < T.length; i++) {
    const a = T[i - 1], b = T[i];
    if (day <= b.day) return (a.followers + (b.followers - a.followers) * (day - a.day) / (b.day - a.day || 1) - T[0].followers) / GROWTH;
  }
  return 1;
}
function dayForGrowth(u) {   // inverse of growthAt (bisection; growth is monotonic)
  let lo = 0, hi = 180;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (growthAt(m) < u) lo = m; else hi = m; }
  return hi;
}

// The crowd. Particles are generated in random order, so the first N (lite tier) are a fair sample of the story.
function buildCrowd() {
  const r = rng(180);
  const start = new Float32Array(MAX_PARTICLES * 3), target = new Float32Array(MAX_PARTICLES * 3), meta = new Float32Array(MAX_PARTICLES * 4);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const u = r();
    const kind = u < 0.31 ? 0 : u < 0.35 ? 1 : u < 0.44 ? 2 : 3;   // joiner, spike, community ring, dust
    // crowd: a wide, soft disk with two faint arms
    const r0 = 2.6 + Math.pow(r(), 0.9) * 14;
    let th0 = r() * TAU;
    if (r() < 0.45) th0 = (r() < 0.5 ? 0 : Math.PI) + r0 * 0.33 + gauss(r) * 0.38;
    const y0 = gauss(r) * (0.3 + r0 * 0.07);
    let join = 1e5, rT = 2, dT = 0, yT = 0;
    if (kind === 0) {
      join = dayForGrowth(0.012 + r() * 0.988) - 6;            // arrives (settles) as followers grow
      rT = 1.45 + Math.pow(r(), 1.35) * 3.3; dT = (r() - 0.5) * 1.2; yT = gauss(r) * (0.05 + rT * 0.05);
    } else if (kind === 1) {
      join = 5 + r() * 2;
      rT = 1.3 + r() * 1.3; dT = (r() - 0.5) * 0.8; yT = gauss(r) * 0.12;
    } else if (kind === 2) {
      join = BEATS.community - 10 + r() * 30;
      rT = 3.15 + gauss(r) * 0.09; dT = r() * TAU; yT = gauss(r) * 0.025;
    }
    start.set([r0, th0, y0], i * 3);
    target.set([rT, dT, yT], i * 3);
    meta.set([join, kind === 3 ? 0 : kind, r(), 1.7 + r() * 1.9], i * 4);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(MAX_PARTICLES * 3), 3)); // unused; three needs it for counts
  g.setAttribute('aStart', new BufferAttribute(start, 3));
  g.setAttribute('aTarget', new BufferAttribute(target, 3));
  g.setAttribute('aMeta', new BufferAttribute(meta, 4));
  return g;
}

function buildStreaks() {
  const r = rng(82);
  const n = IMPACT_DAYS.length * TRAIL;
  const imp = new Float32Array(n * 2), p0 = new Float32Array(n * 3), p1 = new Float32Array(n * 3);
  IMPACT_DAYS.forEach((day, k) => {
    const a = r() * TAU, rad = 9 + r() * 3, y = (r() - 0.5) * 3;
    const s = [Math.cos(a) * rad, y, Math.sin(a) * rad];
    const b = a + 0.9 + r() * 0.5;
    const c = [Math.cos(b) * rad * 0.45, y * 0.4, Math.sin(b) * rad * 0.45];
    for (let j = 0; j < TRAIL; j++) {
      const i = k * TRAIL + j;
      imp.set([day, j / (TRAIL - 1)], i * 2); p0.set(s, i * 3); p1.set(c, i * 3);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aImp', new BufferAttribute(imp, 2));
  g.setAttribute('aP0', new BufferAttribute(p0, 3));
  g.setAttribute('aP1', new BufferAttribute(p1, 3));
  return g;
}

function buildGhostDust() {
  const r = rng(23), n = 90, off = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const v = new Vector3(gauss(r), gauss(r) * 0.5, gauss(r)).normalize().multiplyScalar(0.75 + Math.pow(r(), 0.8) * 1.7);
    off.set([v.x, v.y, v.z, r()], i * 4);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aOff', new BufferAttribute(off, 4));
  return g;
}

// ---------- colours ----------
const tmp = new Color();
function toVec(c, fb) {   // [r,g,b] 0..1 sRGB (or a hex fallback) → Vector3 in sRGB, written out as-is by the shaders
  if (Array.isArray(c) && c.length >= 3 && c.every((x) => Number.isFinite(x))) return new Vector3(c[0], c[1], c[2]);
  tmp.setStyle(fb, SRGBColorSpace); const o = tmp.getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
  return new Vector3(o.r, o.g, o.b);
}
function palette(theme, colors) {
  const fb = FALLBACK[theme] || FALLBACK.dark, c = colors || {};
  // A token that resolved to pure black on a light theme almost certainly failed to resolve.
  const ok = (v) => Array.isArray(v) && !(theme === 'light' && v[0] + v[1] + v[2] === 0);
  const out = {};
  for (const k of Object.keys(fb)) out[k] = toVec(ok(c[k]) ? c[k] : null, fb[k]);
  return out;
}

// ---------- the scene ----------
export default function createOrbitScene(canvas, opts = {}) {
  let tier = opts.tier === 'lite' ? 'lite' : 'full';
  let theme = opts.theme === 'light' ? 'light' : 'dark';
  const onSlow = typeof opts.onSlow === 'function' ? opts.onSlow : null;
  const onFirstFrame = typeof opts.onFirstFrame === 'function' ? opts.onFirstFrame : null;

  const renderer = new WebGLRenderer({
    canvas, antialias: tier === 'full', alpha: false, depth: true, stencil: false,
    powerPreference: tier === 'full' ? 'high-performance' : 'low-power',
  });
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 200);

  // shared uniforms (same object referenced by several materials)
  const U = {
    uDay: { value: 0 }, uTime: { value: 0 }, uDip: { value: 0 }, uGrav: { value: 0 }, uDim: { value: 1 },
    uPR: { value: 1 }, uViewH: { value: 900 }, uSizeK: { value: 1 }, uLight: { value: 0 }, uLite: { value: 0 },
    uBg: { value: new Vector3() }, uDust: { value: new Vector3() }, uLit: { value: new Vector3() },
    uCore: { value: new Vector3() }, uGlow: { value: new Vector3() }, uGhost: { value: new Vector3() },
  };

  // crowd
  const crowdGeo = buildCrowd();
  const crowdMat = new ShaderMaterial({
    vertexShader: CROWD_VERT, fragmentShader: CROWD_FRAG, transparent: true, depthWrite: false,
    uniforms: {
      uDay: U.uDay, uTime: U.uTime, uDip: U.uDip, uGrav: U.uGrav, uPR: U.uPR, uViewH: U.uViewH, uSizeK: U.uSizeK,
      uDim: U.uDim, uLight: U.uLight, uDust: U.uDust, uLit: U.uLit,
      uDustAlpha: { value: 0.55 }, uFar: { value: 1 },
      uTilt: { value: new Matrix3().setFromMatrix4(new Matrix4().makeRotationX(0.42).multiply(new Matrix4().makeRotationZ(0.16))) },
    },
  });
  const crowd = new Points(crowdGeo, crowdMat);
  crowd.frustumCulled = false;
  scene.add(crowd);

  // sphere
  const sphereGeo = new SphereGeometry(1, 64, 48);
  const sphereMat = new ShaderMaterial({
    vertexShader: SPHERE_VERT, fragmentShader: SPHERE_FRAG,
    uniforms: {
      uCore: U.uCore, uGlow: U.uGlow, uDust: U.uDust, uBg: U.uBg, uLight: U.uLight, uTime: U.uTime,
      uHeat: { value: 0 }, uIgnite: { value: 0 }, uFlare: { value: 0 }, uDim: { value: 1 },
    },
  });
  const sphere = new Mesh(sphereGeo, sphereMat);
  sphere.renderOrder = 1;
  scene.add(sphere);

  // halos (screen-facing): a tight inner glow and a wide outer one (full tier only)
  const quad = new PlaneGeometry(1, 1);
  const makeHalo = (width) => {
    const m = new ShaderMaterial({
      vertexShader: BILLBOARD_VERT, fragmentShader: HALO_FRAG, transparent: true, depthWrite: false,
      uniforms: { uGlow: U.uGlow, uDim: U.uDim, uScale: { value: 8 }, uRadius: { value: 0.5 }, uWidth: { value: width }, uIntensity: { value: 0 } },
    });
    const h = new Mesh(quad, m); h.frustumCulled = false; h.renderOrder = 2; scene.add(h);
    return h;
  };
  const haloIn = makeHalo(0.5), haloOut = makeHalo(2.2);

  // pulse rings, lying in the disk plane
  const RING_SIZE = 16;
  const ringsMat = new ShaderMaterial({
    vertexShader: PLANE_VERT, fragmentShader: RINGS_FRAG, transparent: true, depthWrite: false,
    uniforms: {
      uGlow: U.uGlow, uDay: U.uDay, uTime: U.uTime, uDip: U.uDip, uDim: U.uDim, uLite: U.uLite,
      uScale: { value: RING_SIZE }, uR: { value: 0.5 }, uImpactAge: { value: -1 }, uStrength: { value: 1 },
    },
  });
  const rings = new Mesh(new PlaneGeometry(RING_SIZE, RING_SIZE), ringsMat);
  rings.rotation.x = -Math.PI / 2;
  rings.renderOrder = 3;
  scene.add(rings);

  // prospects streaking in
  const streakGeo = buildStreaks();
  const streakMat = new ShaderMaterial({
    vertexShader: STREAK_VERT, fragmentShader: STREAK_FRAG, transparent: true, depthWrite: false,
    uniforms: { uDay: U.uDay, uPR: U.uPR, uViewH: U.uViewH, uSizeK: U.uSizeK, uLit: U.uLit, uDim: U.uDim, uLight: U.uLight, uSpan: { value: STREAK_SPAN } },
  });
  const streaks = new Points(streakGeo, streakMat);
  streaks.frustumCulled = false;
  scene.add(streaks);

  // the ghost twin (finale only)
  const ghost = new Group();
  const ghostMat = new ShaderMaterial({
    vertexShader: SPHERE_VERT, fragmentShader: GHOST_FRAG, transparent: true,
    uniforms: { uGhost: U.uGhost, uBg: U.uBg, uLight: U.uLight, uOpacity: { value: 0 } },
  });
  const ghostBody = new Mesh(new SphereGeometry(1, 40, 30), ghostMat);
  ghostBody.scale.setScalar(0.5);
  const ghostDustGeo = buildGhostDust();
  const ghostDustMat = new ShaderMaterial({
    vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, transparent: true, depthWrite: false,
    uniforms: { uGhost: U.uGhost, uOpacity: ghostMat.uniforms.uOpacity, uT: { value: 0 }, uTime: U.uTime, uPR: U.uPR, uViewH: U.uViewH },
  });
  const ghostDust = new Points(ghostDustGeo, ghostDustMat);
  ghostDust.frustumCulled = false;
  ghost.add(ghostBody, ghostDust);
  ghost.visible = false;
  scene.add(ghost);

  const blended = [crowdMat, haloIn.material, haloOut.material, ringsMat, streakMat];

  // ---------- state ----------
  const want = { day: 0, pull: 0, finale: 0 };
  const cur = { day: 0, pull: 0, finale: 0 };
  let W = 1, H = 1, layout = 'wide';
  let active = false, lost = false, disposed = false, raf = 0;
  let lastChange = performance.now(), lastRender = 0, lastFrame = 0, drawn = false;
  const perf = { t0: 0, frames: 0, warm: 0, fired: false };
  const right = new Vector3(), up = new Vector3();

  function applyTheme(nextTheme, colors) {
    theme = nextTheme === 'light' ? 'light' : 'dark';
    const p = palette(theme, colors);
    U.uBg.value.copy(p.bg); U.uDust.value.copy(p.dust); U.uLit.value.copy(p.lit);
    U.uCore.value.copy(p.core); U.uGlow.value.copy(p.glow); U.uGhost.value.copy(p.ghost);
    U.uLight.value = theme === 'light' ? 1 : 0;
    renderer.setClearColor(new Color().setRGB(p.bg.x, p.bg.y, p.bg.z, SRGBColorSpace), 1);
    // Additive light vanishes on a light background, so light mode draws with ordinary alpha blending.
    for (const m of blended) m.blending = theme === 'light' ? NormalBlending : AdditiveBlending;
    crowdMat.uniforms.uDustAlpha.value = theme === 'light' ? 0.5 : 0.85;
    ringsMat.uniforms.uStrength.value = theme === 'light' ? 0.75 : 1;
    kick();
  }

  function applyTier(next) {
    tier = next === 'lite' ? 'lite' : 'full';
    const t = TIER[tier];
    crowdGeo.setDrawRange(0, Math.min(t.particles, MAX_PARTICLES));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, t.maxDpr));
    U.uPR.value = renderer.getPixelRatio();
    U.uLite.value = tier === 'lite' ? 1 : 0;
    U.uSizeK.value = tier === 'lite' ? 1.22 : 1;   // fewer, slightly larger particles keep the same density of light
    haloOut.visible = tier === 'full';
    if (W > 1) renderer.setSize(W, H, false);
    kick();
  }

  // ---------- per-frame choreography ----------
  function choreograph() {
    const { day, pull, finale } = cur;
    const dip = dipAt(day);
    const grow = growthAt(day);
    const ignite = ramp(day, BEATS.speak, BEATS.event);
    const fe = smooth(finale), pe = smooth(pull);
    const c = COMPOSE[layout] || COMPOSE.wide;

    U.uDay.value = day; U.uDip.value = dip;
    U.uGrav.value = grow + 0.35 * pe;
    U.uDim.value = 1 - 0.65 * fe;
    crowdMat.uniforms.uFar.value = 1 + 0.8 * pe;   // keep the crowd legible when the camera pulls far back

    // you: grows with followers, warms with the first post, dims in the dip, ignites at the stage
    const R = 0.32 + 0.52 * grow + 0.12 * ignite;
    sphere.scale.setScalar(R);
    const heat = (0.1 + 0.3 * ramp(day, BEATS.rebuild, BEATS.spike) + 0.6 * grow) * (1 - 0.5 * dip);
    sphereMat.uniforms.uHeat.value = Math.min(1, heat + 0.25 * ignite);
    sphereMat.uniforms.uIgnite.value = ignite;

    // prospects: the newest arrival flares
    let age = -1;
    for (const d of IMPACT_DAYS) if (day >= d && day - d < 2.5) age = day - d;
    const flare = age >= 0 ? Math.pow(1 - age / 2.5, 2) : 0;
    sphereMat.uniforms.uFlare.value = flare;
    ringsMat.uniforms.uImpactAge.value = age;
    ringsMat.uniforms.uR.value = R;

    const light = theme === 'light';
    const hi = haloIn.material.uniforms, ho = haloOut.material.uniforms;
    hi.uRadius.value = ho.uRadius.value = R;
    hi.uScale.value = R * 5 + 2; ho.uScale.value = R * 9 + 4;
    hi.uWidth.value = R * 0.45 + 0.08; ho.uWidth.value = R * 1.4 + 0.35;
    const glow = Math.min(1, 0.16 + 0.5 * heat + 0.3 * ignite + 0.6 * flare) * (1 - 0.6 * dip);
    hi.uIntensity.value = glow * (light ? 0.42 : 0.7);
    ho.uIntensity.value = glow * (light ? 0.2 : 0.26);
    // the sun you became stays readable in the finale; only its surroundings recede
    sphereMat.uniforms.uDim.value = 1 - 0.35 * fe;

    // camera: a slow orbit; eases in for the rebuild, drifts back as the system grows, pulls far back at day 180
    let dist = 10.5 - 1.4 * ramp(day, 0, 25) + 2.8 * ramp(day, 50, 180);
    dist = dist + (21 - dist) * pe;
    dist = dist + (18 - dist) * fe;
    dist *= c.dist;
    const elev = 0.22 + 0.36 * pe - 0.1 * fe;
    const azim = 0.5 + day * 0.0035 + U.uTime.value * 0.004;
    camera.position.set(dist * Math.cos(elev) * Math.sin(azim), dist * Math.sin(elev), dist * Math.cos(elev) * Math.cos(azim));
    camera.lookAt(0, 0, 0);

    // composition: shift the projection so the sphere lands where the overlay expects it
    const cx = c.x + (c.sunX - c.x) * fe, cy = c.y + (c.sunY - c.y) * fe;
    camera.fov = c.fov;
    camera.aspect = W / H;
    camera.setViewOffset(W, H, (0.5 - cx) * W, (0.5 - cy) * H, W, H);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    // the ghost: drifts in beside you for the finale, at the same depth, placed in screen terms
    ghost.visible = finale > 0.001;
    if (ghost.visible) {
      const visH = 2 * dist * Math.tan((c.fov * Math.PI) / 360), visW = visH * (W / H);
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      const k = 1.8 - 0.8 * fe;   // starts off to the side, settles
      ghost.position.set(0, 0, 0)
        .addScaledVector(right, (c.ghostX - c.sunX) * visW * k)
        .addScaledVector(up, -(c.ghostY - c.sunY) * visH * k);
      ghost.scale.setScalar(Math.max(1, dist / 12));
      ghostMat.uniforms.uOpacity.value = fe * (light ? 0.95 : 0.9);
      ghostDustMat.uniforms.uT.value = fe;
    }
  }

  function render(now) {
    U.uTime.value = now / 1000;
    choreograph();
    renderer.render(scene, camera);
    lastRender = now;
    if (!drawn) { drawn = true; if (onFirstFrame) onFirstFrame(); }
  }

  function loop(now) {
    raf = 0;
    if (!active || lost || disposed || document.hidden) return;
    raf = requestAnimationFrame(loop);
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 1 / 60;
    lastFrame = now;
    // ease toward the scroll position so wheel steps become motion, not jumps
    let moving = false;
    for (const k of ['day', 'pull', 'finale']) {
      const diff = want[k] - cur[k];
      const eps = k === 'day' ? 0.004 : 0.0004;
      if (Math.abs(diff) > eps) { cur[k] += diff * Math.min(1, dt * 9); moving = true; } else cur[k] = want[k];
    }
    if (moving) lastChange = now;
    const busy = now - lastChange < 1000;
    if (busy || now - lastRender >= 33) {
      render(now);
      if (busy) watchPerf(now); else perf.frames = 0;
    }
  }

  // On 'full', if busy frames average under 45 fps for ~2 s, ask the shell to drop to 'lite' (once).
  function watchPerf(now) {
    if (!onSlow || perf.fired || tier !== 'full') return;
    if (!perf.frames) { perf.t0 = now; perf.frames = 1; return; }
    perf.frames++;
    const span = now - perf.t0;
    if (span >= 2000) {
      const fps = (perf.frames - 1) / (span / 1000);
      perf.frames = 0;
      if (perf.warm++ < 1) return;          // ignore the first window (shader compile, layout)
      if (fps < 45) { perf.fired = true; onSlow(); }
    }
  }

  function kick() {
    lastChange = performance.now();
    if (active && !raf && !lost && !disposed && !document.hidden) raf = requestAnimationFrame(loop);
  }

  const onVis = () => { lastFrame = 0; perf.frames = 0; kick(); };
  const onLost = (e) => { e.preventDefault(); lost = true; if (raf) cancelAnimationFrame(raf); raf = 0; };
  const onRestored = () => { lost = false; applyTier(tier); kick(); };
  document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('webglcontextlost', onLost, false);
  canvas.addEventListener('webglcontextrestored', onRestored, false);

  applyTier(tier);
  applyTheme(theme, opts.colors);

  return {
    update({ day = 0, pull = 0, finale = 0 } = {}) {
      want.day = Math.max(0, Math.min(180, +day || 0));
      want.pull = Math.max(0, Math.min(1, +pull || 0));
      want.finale = Math.max(0, Math.min(1, +finale || 0));
      if (!drawn) { cur.day = want.day; cur.pull = want.pull; cur.finale = want.finale; }   // no fly-in on first paint
      kick();
    },
    setTheme(t, colors) { applyTheme(t, colors); },
    setTier(t) { applyTier(t); },
    resize(width, height, nextLayout) {
      W = Math.max(1, Math.round(width)); H = Math.max(1, Math.round(height));
      layout = nextLayout === 'tall' ? 'tall' : 'wide';
      renderer.setSize(W, H, false);
      U.uViewH.value = H;
      kick();
    },
    setActive(on) {
      active = !!on;
      if (!active) { if (raf) cancelAnimationFrame(raf); raf = 0; lastFrame = 0; perf.frames = 0; } else kick();
    },
    /** Draw one frame right now (used for first paint and tests). */
    renderNow() { if (!lost && !disposed) render(performance.now()); },
    dispose() {
      disposed = true; active = false;
      if (raf) cancelAnimationFrame(raf); raf = 0;
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      quad.dispose();
      renderer.dispose();
      // No forceContextLoss(): the section can start the scene again on this same canvas (resizing across the
      // live/plain breakpoint), and a canvas whose context was force-lost cannot give a new renderer a context.
    },
  };
}
