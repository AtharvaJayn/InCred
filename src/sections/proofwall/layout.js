// Packs screenshots into the wall: justified rows (equal row height, widths by aspect ratio, small gaps) that fill
// the box exactly. Wide walls (16:9) keep a larger hero tile in the centre spanning the middle rows; tall walls (phones)
// show the strongest screenshots plus a final "+N more" tile.
// Also holds the build timing shared by the particles (vertex shader) and the tiles (CSS opacity), so both agree.

// ---------- build timing (all in units of build progress P, 0..1) ----------
export const DUR = 0.3;        // one particle's flight
export const JIT = 0.1;        // random start spread inside a tile
export const REVEAL = 0.08;    // tile image fades in over this window as its particles land
export const HERO_DELAY = 0.52; // the hero goes last
const WAVE = 0.48;             // outer tiles start at 0, the centre at WAVE

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** How visible a tile's real image is at build progress P (same formula as the shader's particle fade-out). */
export function revealAt(delay, P, jit = JIT, dur = DUR) {
  const land = delay + jit + dur;
  return smooth((P - (land - 0.03)) / (0.03 + REVEAL));
}

const MIN_ASPECT = 1 / 1.4;    // taller screenshots are cropped from the top
const aspectOf = (it) => Math.max(MIN_ASPECT, it.w / it.h);

// Spread `items` over `segs` (each { x, y, w, h }) in order, proportional to capacity, then justify each segment.
function fill(items, segs, gap) {
  const cap = segs.map((s) => s.w / s.h);
  const capTotal = cap.reduce((a, b) => a + b, 0);
  const demand = items.map(aspectOf);
  const demTotal = demand.reduce((a, b) => a + b, 0) || 1;
  const groups = segs.map(() => []);
  let acc = 0, seg = 0, segEnd = (cap[0] / capTotal) * demTotal;
  items.forEach((it, i) => {
    const mid = acc + demand[i] / 2;
    while (seg < segs.length - 1 && mid > segEnd) { seg++; segEnd += (cap[seg] / capTotal) * demTotal; }
    groups[seg].push(i);
    acc += demand[i];
  });
  const tiles = [];
  let cost = 0, empty = 0;
  segs.forEach((s, j) => {
    const idx = groups[j];
    if (!idx.length) { empty++; return; }
    const natural = idx.reduce((a, i) => a + demand[i] * s.h, 0);
    const avail = s.w - gap * (idx.length - 1);
    let k = avail / natural;
    cost += Math.abs(Math.log(k)) * idx.length;
    let x = s.x;
    if (k > 1.5) { k = 1.15; x = s.x + (avail - natural * k) / 2; }     // too few to fill: centre them, don't stretch
    idx.forEach((i) => {
      const w = demand[i] * s.h * k;
      tiles.push({ item: items[i], x, y: s.y, w, h: s.h });
      x += w + gap;
    });
  });
  return { tiles, cost: cost / Math.max(1, items.length) + empty * 2 };
}

function rowsFor(R, W, H, gap, hero) {
  const rowH = (H - gap * (R - 1)) / R;
  const segs = [];
  let heroRect = null, k0 = -1, span = 0;
  if (hero && R >= 3) {
    span = Math.max(2, Math.min(R - 1, Math.round(R * 0.42)));   // the hero is ~40% of the wall's height
    k0 = Math.floor((R - span) / 2);
    const hh = rowH * span + gap * (span - 1);
    const hw = Math.min(aspectOf(hero) * hh, W * 0.36);
    heroRect = { x: (W - hw) / 2, y: k0 * (rowH + gap), w: hw, h: hh };
  }
  for (let r = 0; r < R; r++) {
    const y = r * (rowH + gap);
    if (heroRect && r >= k0 && r < k0 + span) {
      const side = (W - heroRect.w) / 2 - gap;
      segs.push({ x: 0, y, w: side, h: rowH }, { x: heroRect.x + heroRect.w + gap, y, w: side, h: rowH });
    } else segs.push({ x: 0, y, w: W, h: rowH });
  }
  return { segs, heroRect };
}

function withTiming(tiles, W, H) {
  const cx = W / 2, cy = H / 2, max = Math.hypot(cx, cy) || 1;
  return tiles.map((t, i) => {
    const d = Math.hypot(t.x + t.w / 2 - cx, t.y + t.h / 2 - cy) / max;
    return { ...t, id: t.more ? '__more' : t.item.id, index: i, delay: t.hero ? HERO_DELAY : WAVE * (1 - d) * (0.92 + 0.08 * ((i * 37) % 10) / 10) };
  });
}

/** items: already filtered and ordered. Returns { tiles, hidden } (hidden = items behind the "+N more" tile). */
export function layoutWall(items, W, H, { mode = 'wide', gap = 6 } = {}) {
  if (!items.length || W < 40 || H < 40) return { tiles: [], hidden: [] };
  if (mode === 'tall') return layoutTall(items, W, H, gap);
  const hero = items.find((it) => it.hero) || null;
  const rest = items.filter((it) => it !== hero);
  let best = null;
  const maxR = Math.max(1, Math.min(14, Math.ceil(Math.sqrt(items.length * 1.2))));
  for (let R = 1; R <= maxR + 2; R++) {
    const { segs, heroRect } = rowsFor(R, W, H, gap, hero && rest.length >= 4 ? hero : null);
    if (segs[0].h < 34) break;
    const pool = heroRect ? rest : items;
    const res = fill(pool, segs, gap);
    if (heroRect) res.tiles.push({ item: hero, ...heroRect, hero: true });
    if (!best || res.cost < best.cost) best = res;
  }
  return { tiles: withTiming(best.tiles, W, H), hidden: [] };
}

// Phones: the strongest screenshots (priority 1–2 first), rows of a readable height, the hero as a wide band in the
// middle, and a "+N more" tile at the end that opens the viewer on the rest.
function layoutTall(items, W, H, gap) {
  const hero = items.find((it) => it.hero) || null;
  const ranked = items.filter((it) => it !== hero).sort((a, b) => a.priority - b.priority);
  const rowH = Math.max(64, Math.min(104, H / 8));
  const heroRows = hero ? 2 : 0;
  const R = Math.max(2, Math.floor((H + gap) / (rowH + gap)));
  const h = (H - gap * (R - 1)) / R;
  const capRows = R - heroRows;
  const capacity = (capRows * (W - gap * 2)) / h - 1.5;      // leave room for the "+N more" tile
  const shown = [];
  let used = 0;
  for (const it of ranked) {
    const a = aspectOf(it);
    if (used + a > capacity) break;
    shown.push(it); used += a;
  }
  const hidden = ranked.slice(shown.length);
  const more = hidden.length ? { more: true, w: 1.5, h: 1, priority: 9, id: '__more' } : null;
  const pool = more ? [...shown, more] : shown;
  const heroRow = hero ? Math.max(0, Math.floor((R - 2) / 2)) : -1;
  const segs = [];
  let heroRect = null;
  for (let r = 0; r < R; r++) {
    const y = r * (h + gap);
    if (r === heroRow) { heroRect = { x: 0, y, w: W, h: h * 2 + gap }; continue; }
    if (r === heroRow + 1) continue;
    segs.push({ x: 0, y, w: W, h });
  }
  const res = fill(pool, segs, gap);
  const tiles = res.tiles.map((t) => (t.item.more ? { ...t, more: true, item: null } : t));
  if (heroRect) tiles.push({ item: hero, ...heroRect, hero: true });
  return { tiles: withTiming(tiles, W, H), hidden: hero ? hidden : hidden };
}
