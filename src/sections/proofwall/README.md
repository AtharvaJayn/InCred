# Proof Wall — a 16:9 wall of real result screenshots

Particles stream in from the four corners and settle into the screenshots; a spotlight follows the cursor; filter chips
(All · Analytics · Posts · Inbound · Testimonials) dissolve and rebuild the wall; clicking opens a full-screen viewer and
closing it shatters the image back into its slot. Light/dark switch for this section only. Phones get a lighter version.

## Use it
```jsx
import ProofWall from '../sections/proofwall/ProofWall.jsx';   // path from src/views/
<ProofWall />
```
Its stylesheet is loaded from `src/styles/index.css`:
`@import "../sections/proofwall/proofwall.css" layer(site);`
Images live in `public/proof/thumb/` (wall) and `public/proof/full/` (viewer). Needs `three` and `lucide-react`
(both already in package.json). Keep a normal section between this and ORBIT · 180.
Test versions with `?pw=full`, `?pw=lite` or `?pw=static` in the address.

## The screenshots
75 images, already blurred (names, profile photos, emails, phone numbers), listed in `manifest.json` with category,
priority (1–3; phones show 1–2), the hero (p01, the 470,899-impressions chart) and alt text.
To add one: blur it, export a thumb (~260 px tall) and a full image (≤1600 px) as WebP, add an entry to manifest.json.

## Files
- `ProofWall.jsx` — the section (pinned stage, filters, counter, CTA, theme, spotlight). `Viewer.jsx` — full-screen viewer.
- `engine.js`, `particles.js` — the three.js particle build/dissolve/shatter (separate lazy chunk). `layout.js` — 16:9 packing.
- `data.js` + `manifest.json` — the screenshots. `tiers.js` — full / lite / static. `colors.js` — CSS colours → particles.
- `proofwall.css` — all styles, prefix `.pw`.
