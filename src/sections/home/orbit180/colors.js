// Turns the section's CSS colour tokens into plain [r, g, b] (0..1, sRGB) for the 3D scene.
// The site's colours are oklch() relative colours, which WebGL can't read, so each token is resolved by
// painting it into a 1×1 canvas and reading the pixel back. Because it reads the live tokens, the palette
// switcher (?palette=...) and the light/dark toggle recolour the scene too.

// The tokens the scene uses. Defined per theme in orbit-180.css on .orb[data-orbit-theme="..."].
export const SCENE_TOKENS = {
  bg: '--orb-bg',             // canvas clear colour (matches the section background)
  dust: '--orb-dust',         // the crowd: inactive particles
  lit: '--orb-lit',           // particles that have noticed you (gold)
  core: '--orb-core',         // the sphere's body
  glow: '--orb-glow',         // the sphere's halo / pulse rings
  ghost: '--orb-ghost',       // the twin who stopped (finale only)
};

let ctx = null;
function rgbOf(color) {
  if (!ctx) {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    ctx = c.getContext('2d', { willReadFrequently: true });
  }
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = '#000';
  ctx.fillStyle = color;           // invalid colours leave black
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

/** Resolve every scene token on `el` (the section) → { bg: [r,g,b], dust: [...], ... } */
export function readSceneColors(el) {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
  el.appendChild(probe);
  const out = {};
  for (const [k, v] of Object.entries(SCENE_TOKENS)) {
    probe.style.color = `var(${v})`;
    out[k] = rgbOf(getComputedStyle(probe).color);
  }
  probe.remove();
  return out;
}
