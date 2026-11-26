// Turns the section's CSS colour tokens into [r, g, b] (0..1, sRGB) for the particles. The site's colours are oklch()
// relative colours, which WebGL can't read, so each token is painted into a 1×1 canvas and read back. Because it
// reads the live tokens, the light/dark switch and the palette switcher (?palette=...) recolour the particles too.
export const PARTICLE_TOKENS = {
  glow: '--pw-glow',     // colour of a particle in flight (gold on dark, navy-gold on light)
  spark: '--pw-spark',   // the brightest highlight in flight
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
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

export function readParticleColors(el) {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
  el.appendChild(probe);
  const out = {};
  for (const [k, v] of Object.entries(PARTICLE_TOKENS)) {
    probe.style.color = `var(${v})`;
    out[k] = rgbOf(getComputedStyle(probe).color);
  }
  probe.remove();
  return out;
}
