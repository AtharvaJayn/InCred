// Picks how much the ORBIT · 180 scene may do on this device.
//   'full'   good laptops and desktops: dense particles, glow, real glass blur
//   'lite'   phones and low-end devices: fewer particles, cheaper glow, "fake glass" (no live blur)
//   'static' reduced motion or no WebGL: the plain page, and the 3D code never downloads
// For testing, ?orbit=full|lite|static in the URL forces a tier.
import { enabled as motionAllowed } from '../../../lib/motion';

function forced() {
  try {
    const v = new URLSearchParams(location.search).get('orbit');
    return v === 'full' || v === 'lite' || v === 'static' ? v : null;
  } catch (e) { return null; }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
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

/** Particle counts and pixel-ratio caps per tier (the scene reads these). */
export const TIER = {
  full: { particles: 9000, maxDpr: 2, glow: true, glass: true },
  lite: { particles: 2600, maxDpr: 1.5, glow: false, glass: false },
};
