// How much the Proof Wall may do on this device (same idea as ORBIT · 180's device.js).
//   'full'   good laptops and desktops: ~24k particles, crisp pixel ratio
//   'lite'   phones and low-end devices: ~6k particles, lower pixel ratio, simpler shatter
//   'static' reduced motion or no WebGL: tiles simply fade in; the 3D code never downloads
// For testing, ?pw=full|lite|static in the URL forces a tier.
import { enabled as motionAllowed } from '../../lib/motion.js';

function forced() {
  try {
    const v = new URLSearchParams(location.search).get('pw');
    return v === 'full' || v === 'lite' || v === 'static' ? v : null;
  } catch { return null; }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

export function detectTier() {
  const f = forced();
  if (f) return f;
  if (!motionAllowed || !hasWebGL()) return 'static';
  const nav = navigator;
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || 8;              // Chrome only; others assume enough
  const saveData = !!(nav.connection && nav.connection.saveData);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(screen.width, screen.height) < 820;
  if (saveData || cores <= 4 || mem <= 4 || (coarse && small)) return 'lite';
  return 'full';
}

export const TIER = {
  full: { particles: 24000, shatter: 5200, maxDpr: 2 },
  lite: { particles: 6000, shatter: 1400, maxDpr: 1.5 },
};
