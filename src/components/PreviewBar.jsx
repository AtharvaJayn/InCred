import { Fragment } from 'react';
import { useTheme } from '../theme';

// Preview-only palette/theme switcher. Hidden, exactly as in the original page.
const PALETTES = [
  { id: 'brand', name: 'Site colours (colors.css)', sw: 'linear-gradient(135deg, var(--brand) 0 50%, var(--brand-2) 50% 100%)', ring: 'var(--bg)' },
  { id: 'green', name: 'Deep green (spec)', sw: 'linear-gradient(135deg, #0f5c4a 0 50%, #0f5c4a 50% 100%)', ring: '#f8f8f5' },
  { id: 'coral', name: 'Coral & mint', sw: 'linear-gradient(135deg, #b83c24 0 50%, #2fb38a 50% 100%)', ring: '#fffaf6' },
  { id: 'berry', name: 'Berry & marigold', sw: 'linear-gradient(135deg, #b0245e 0 50%, #ffb020 50% 100%)', ring: '#fffafc' },
  { id: 'cobalt', name: 'Cobalt & tangerine', sw: 'linear-gradient(135deg, #2450d8 0 50%, #ff8a3d 50% 100%)', ring: '#f8faff' },
  { id: 'lagoon', name: 'Lagoon & pink', sw: 'linear-gradient(135deg, #0a716c 0 50%, #ff5d8f 50% 100%)', ring: '#f7fcfb' },
  { id: 'oxford', name: 'Oxford green & brass', sw: 'linear-gradient(135deg, #14453d 0 50%, #c9a227 50% 100%)', ring: '#f7faf8' },
  { id: 'burgundy', name: 'Burgundy & champagne', sw: 'linear-gradient(135deg, #5b1a2e 0 50%, #d8b26e 50% 100%)', ring: '#fcf8f9' },
  { id: 'harbour', name: 'Harbour teal & copper', sw: 'linear-gradient(135deg, #1f4e5f 0 50%, #d07a3e 50% 100%)', ring: '#f6fafb' },
  { id: 'graphite', name: 'Graphite & saffron', sw: 'linear-gradient(135deg, #2b2f36 0 50%, #e0a526 50% 100%)', ring: '#f8f8f9' },
];

export default function PreviewBar() {
  const { palette, theme, choosePalette, toggleTheme } = useTheme();
  return (
    <div className="pv-bar" hidden role="group" aria-label="Preview palette and theme">
      <span className="pv-bar__label">Palette</span>
      {PALETTES.map((p) => (
        <Fragment key={p.id}>
          {" "}
          <button type="button" className="pv-btn" data-pv-palette={p.id} aria-pressed={String(palette === p.id)} title={p.name} onClick={() => choosePalette(p.id)}>
            <span className="pv-sw" style={{ background: p.sw, boxShadow: `0 0 0 2px ${p.ring} inset` }} />
            <span className="pv-name">{p.name}</span>
          </button>
        </Fragment>
      ))}
      {" "}
      <span className="pv-sep" aria-hidden="true" />
      {" "}
      <button type="button" className="pv-btn pv-theme" data-pv-theme="light" aria-pressed={String(theme === 'light')} onClick={() => toggleTheme('light')}>Light</button>
      {" "}
      <button type="button" className="pv-btn pv-theme" data-pv-theme="dark" aria-pressed={String(theme === 'dark')} onClick={() => toggleTheme('dark')}>Dark</button>
    </div>
  );
}
