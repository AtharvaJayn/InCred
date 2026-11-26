// GLSL for the ORBIT · 180 scene. All motion is a function of the uniforms (mostly uDay), so the CPU only sets a
// handful of numbers per frame and scrubbing backwards replays the story exactly.
// Colours arrive as sRGB and are written out as sRGB (these ShaderMaterials skip three's colour-space chunks).

const NOISE = /* glsl */ `
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;

// ---------- the crowd ----------
// aStart  (r, theta, y)  where the particle sits in the crowd (cylindrical, around the sphere)
// aTarget (r, dTheta, y) where it settles once it has noticed you
// aMeta   (joinDay, kind, seed, size)   kind 0 = joiner or dust (dust joins at 1e5), 1 = spike (leaves in the dip), 2 = community ring
export const CROWD_VERT = /* glsl */ `
attribute vec3 aStart;
attribute vec3 aTarget;
attribute vec4 aMeta;
uniform float uDay, uTime, uDip, uGrav, uPR, uViewH, uSizeK, uDustAlpha, uFar;
uniform mat3 uTilt;
varying float vLit;
varying float vAlpha;
void main(){
  float join = aMeta.x, kind = aMeta.y, seed = aMeta.z, size = aMeta.w;
  float r0 = aStart.x, th0 = aStart.y, y0 = aStart.z;

  // the crowd drifts slowly, and bends toward you as your gravity grows (a soft spiral, flatter disk)
  float drift = (uDay * 0.006 + uTime * 0.01) * (0.5 + seed) * 4.0 / (r0 + 1.0);
  float g = uGrav;
  float rD = r0 * (1.0 - 0.3 * g * exp(-r0 * 0.06)) * (1.0 + 0.06 * uDip);
  float thD = th0 + drift + g * 1.3 / (1.0 + r0 * 0.2);
  float yD = y0 * (1.0 - 0.55 * g);

  // joining: spiral in from the crowd to an orbit
  float dur = kind > 1.5 ? 12.0 : (kind > 0.5 ? 1.5 : 10.0);
  float t = smoothstep(join, join + dur, uDay);
  if (kind > 0.5 && kind < 1.5) t *= 1.0 - uDip;          // the spike's audience drifts away in the dip
  float rT = aTarget.x;
  float om = 0.3 / pow(rT, 1.5);
  float thT = thD + aTarget.y + om * (max(uDay - join, 0.0) + uTime * 0.7);
  float r = mix(rD, rT, t);
  float th = mix(thD, thT, t);
  float y = mix(yD, aTarget.z, t);
  vec3 p = vec3(cos(th) * r, y, sin(th) * r);
  if (kind > 1.5) p = mix(p, uTilt * p, t);                // community: its own tilted ring

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = max(-mv.z, 0.01);
  float twinkle = 0.78 + 0.22 * sin(uTime * 1.6 + seed * 61.0);
  float px = size * mix(1.0, 1.6, t) * uFar * uSizeK * uPR * (uViewH / 900.0) * (10.0 / depth);
  gl_PointSize = min(px, 7.0 * uPR);
  vLit = t;
  vAlpha = smoothstep(1.2, 4.0, depth) * mix(uDustAlpha * twinkle * (1.0 - 0.3 * uDip), 1.0 - 0.45 * uDip, t);
}`;

export const CROWD_FRAG = /* glsl */ `
uniform vec3 uDust, uLit;
uniform float uDim, uLight;
varying float vLit;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  float a = mix(smoothstep(0.5, 0.05, d), smoothstep(0.5, 0.3, d), uLight);
  vec3 col = mix(uDust, uLit, vLit);
  col += (1.0 - uLight) * vLit * smoothstep(0.22, 0.0, d) * 0.35;  // a white-hot centre on lit particles (dark only)
  gl_FragColor = vec4(col, a * vAlpha * uDim);
}`;

// ---------- the sphere (you) ----------
export const SPHERE_VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vP;
void main(){
  vN = normalize(normalMatrix * normal);
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const SPHERE_FRAG = /* glsl */ `
uniform vec3 uCore, uGlow, uDust, uBg;
uniform float uHeat, uIgnite, uDim, uLight, uTime, uFlare;
varying vec3 vN;
varying vec3 vP;
${NOISE}
void main(){
  vec3 n = normalize(vN);
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.2);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.7));
  float lam = clamp(dot(n, L), 0.0, 1.0);
  vec3 base = mix(uDust, uCore, smoothstep(0.06, 0.42, uHeat));
  vec3 q = normalize(vP);
  float gran = noise3(q * 6.0 + vec3(0.0, uTime * 0.12, 0.0)) * 0.55 + noise3(q * 15.0 - uTime * 0.08) * 0.45;
  vec3 hot = mix(uCore, vec3(1.0, 0.97, 0.9), 0.32);

  // dark: a body lit from inside, with a gold rim
  vec3 dark = base * (0.28 + 0.62 * lam) * (0.55 + 0.65 * uHeat);
  dark += uGlow * fres * (0.2 + 0.95 * uHeat);
  dark = mix(dark, hot * (0.9 + 0.18 * gran) + uGlow * fres * 0.6, uIgnite);
  dark += uFlare * 0.45 * hot;

  // light: a solid object, shaded and limb-darkened, with a soft highlight
  vec3 lc = base * (0.6 + 0.5 * lam);
  lc = mix(lc, base * 0.62, fres * 0.65);
  lc += vec3(1.0) * pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 22.0) * 0.28 * (0.3 + uHeat);
  lc = mix(lc, mix(uCore, vec3(1.0, 0.95, 0.84), 0.22) * (0.94 + 0.09 * gran) * (0.8 + 0.28 * lam), uIgnite * 0.85);
  lc += uFlare * 0.2 * uCore;

  gl_FragColor = vec4(mix(uBg, mix(dark, lc, uLight), uDim), 1.0);
}`;

// ---------- screen-facing quads (halo) ----------
export const BILLBOARD_VERT = /* glsl */ `
uniform float uScale;
varying vec2 vUv;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  mv.xy += position.xy * uScale;
  gl_Position = projectionMatrix * mv;
}`;

export const HALO_FRAG = /* glsl */ `
uniform vec3 uGlow;
uniform float uScale, uRadius, uWidth, uIntensity, uDim;
varying vec2 vUv;
void main(){
  float d = length(vUv - 0.5) * uScale;
  float x = max(d - uRadius * 0.92, 0.0) / uWidth;
  float a = exp(-x * x) * smoothstep(0.5 * uScale, 0.36 * uScale, d);
  gl_FragColor = vec4(uGlow, a * uIntensity * uDim);
}`;

// ---------- pulse rings, in the disk plane (a flat quad at the sphere) ----------
export const PLANE_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const RINGS_FRAG = /* glsl */ `
uniform vec3 uGlow;
uniform float uScale, uR, uDay, uTime, uDip, uDim, uLite, uImpactAge, uStrength;
varying vec2 vUv;
float ring(float d, float r, float w){ float x = (d - r) / w; return exp(-x * x); }
void main(){
  float d = length(vUv - 0.5) * uScale;
  float a = 0.0;
  // the first post and the spike
  for (int i = 0; i < 2; i++){
    float age = uDay - (6.0 + float(i));
    if (age > 0.0 && age < 8.0){ float k = age / 8.0; a += ring(d, uR + k * 5.5, 0.05 + k * 0.16) * pow(1.0 - k, 2.0) * 0.9; }
  }
  // the heartbeat, from the series on (keeps breathing while idle)
  float hb = smoothstep(45.0, 50.0, uDay);
  if (hb > 0.0){
    float ph = (uDay - 45.0) * 0.2 + uTime * 0.22;
    float k = fract(ph);
    a += ring(d, uR + k * 4.6, 0.04 + k * 0.14) * pow(1.0 - k, 2.0) * 0.55 * hb;
    if (uLite < 0.5){ k = fract(ph + 0.5); a += ring(d, uR + k * 4.6, 0.04 + k * 0.14) * pow(1.0 - k, 2.0) * 0.4 * hb; }
  }
  // a prospect arrives
  if (uImpactAge >= 0.0 && uImpactAge < 2.5){ float k = uImpactAge / 2.5; a += ring(d, uR + k * 3.2, 0.04 + k * 0.1) * pow(1.0 - k, 2.0) * 1.1; }
  a *= (1.0 - 0.85 * uDip) * uDim * uStrength * smoothstep(uR * 0.95, uR * 1.15, d);
  gl_FragColor = vec4(uGlow, a);
}`;

// ---------- prospects streaking in ----------
// aImp (impactDay, trail 0..1); aP0 start in the crowd, aP1 bezier control; the end point is the core.
export const STREAK_VERT = /* glsl */ `
attribute vec2 aImp;
attribute vec3 aP0;
attribute vec3 aP1;
uniform float uDay, uPR, uViewH, uSizeK, uSpan;
varying float vA;
void main(){
  float s = (uDay - (aImp.x - uSpan)) / uSpan - aImp.y * 0.16;
  float vis = step(0.0, s) * step(s, 1.0);
  float e = s * s;
  vec3 p = (1.0 - e) * (1.0 - e) * aP0 + 2.0 * (1.0 - e) * e * aP1;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = max(-mv.z, 0.01);
  gl_PointSize = vis * mix(8.0, 1.5, aImp.y) * uSizeK * uPR * (uViewH / 900.0) * (10.0 / depth);
  vA = vis * pow(1.0 - aImp.y, 1.4);
}`;

export const STREAK_FRAG = /* glsl */ `
uniform vec3 uLit;
uniform float uDim, uLight;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5 || vA <= 0.0) discard;
  float a = mix(smoothstep(0.5, 0.0, d), smoothstep(0.5, 0.25, d), uLight);
  vec3 col = uLit + (1.0 - uLight) * smoothstep(0.25, 0.0, d) * 0.4;
  gl_FragColor = vec4(col, a * vA * uDim);
}`;

// ---------- the ghost twin (finale) ----------
export const GHOST_FRAG = /* glsl */ `
uniform vec3 uGhost, uBg;
uniform float uOpacity, uLight;
varying vec3 vN;
varying vec3 vP;
void main(){
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(-0.45, 0.55, 0.7));
  float lam = clamp(dot(n, L), 0.0, 1.0);
  float fres = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.0);
  vec3 c = uGhost * (0.42 + 0.55 * lam);
  c = mix(c, uGhost * mix(0.75, 0.55, uLight), fres * 0.6);
  gl_FragColor = vec4(c, uOpacity);
}`;

export const DUST_VERT = /* glsl */ `
attribute vec4 aOff;   // xyz offset, seed
uniform float uT, uTime, uPR, uViewH;
varying float vA;
void main(){
  vec3 dir = normalize(aOff.xyz);
  vec3 p = aOff.xyz * (1.0 + uT * 0.35) + dir * sin(uTime * 0.4 + aOff.w * 30.0) * 0.06;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.4 + aOff.w * 1.6) * uPR * (uViewH / 900.0) * (14.0 / max(-mv.z, 0.01));
  vA = 0.35 + 0.4 * aOff.w;
}`;

export const DUST_FRAG = /* glsl */ `
uniform vec3 uGhost;
uniform float uOpacity;
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uGhost, smoothstep(0.5, 0.2, d) * vA * uOpacity);
}`;
