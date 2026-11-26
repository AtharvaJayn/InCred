# ORBIT · 180 — the "first 180 days" section in 3D

Everything for this section lives in this folder.

## Use it
```jsx
import Orbit180 from '../sections/home/orbit180/Orbit180';
// ...
<Orbit180 />            // id defaults to "first-180"; pass id="..." if that id is already taken
```
Its stylesheet is loaded from `src/styles/index.css`:
`@import "../sections/home/orbit180/orbit-180.css" layer(site);`

Needs the `three` package (already in package.json). Run `npm install` once after pulling this in.
It has its own page, `#180-days` (nav: "180 days"). Add `?orbit=full|lite|static` to force a version.

## Files
- `Orbit180.jsx` — the section: pinned scroll stage, light/dark switch (this section only), loads the 3D lazily.
- `timeline.js` — turns scroll into day 0–180 + finale; the notifications, acts and "two futures" copy.
  All numbers come from `src/lib/first180Data.js`.
- `scene.js`, `scene-shaders.js` — the Three.js scene (sphere, particles, rings, ghost twin). Separate chunk.
- `Overlay.jsx`, `overlay-motion.js` — the HTML layer: day counter, profile card, glass notifications, phase panel, finale.
- `device.js` — picks full / lite / static per device. `colors.js` — feeds the CSS colour tokens to the 3D scene.
- `orbit-180.css` — all styles, prefix `.orb`.

`overlay-motion.js` used to be `overlay.js`; Windows treats that name and `Overlay.jsx` as the same file, which broke `npm run build`, so it was renamed.
