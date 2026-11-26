import { createContext, useCallback, useContext, useLayoutEffect, useState } from 'react';

// Palette + light/dark theme. The initial values are applied to <html> by the inline script in index.html
// before first paint (so there is no flash); this provider reads the same sources and keeps <html> in sync.
const KEY = 'pv-palette', TKEY = 'pv-theme';
const root = document.documentElement;

function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

function initialPalette() {
  const q = new URLSearchParams(location.search);
  return q.get('palette')
    || (root.hasAttribute('data-pv-fixed') ? root.getAttribute('data-palette') : load(KEY))
    || root.getAttribute('data-palette');
}
// The site is always light (the Light/Dark switch was removed from the nav).
function initialTheme() {
  return 'light';
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [palette, setPaletteState] = useState(initialPalette);
  const [theme, setThemeState] = useState(initialTheme);

  useLayoutEffect(() => { root.setAttribute('data-palette', palette); }, [palette]);
  useLayoutEffect(() => {
    if (theme) root.setAttribute('data-theme', theme); else root.removeAttribute('data-theme');
  }, [theme]);

  const choosePalette = useCallback((n) => { setPaletteState(n); store(KEY, n); }, []);
  // Pressing the active theme again clears it (back to the system setting).
  const toggleTheme = useCallback((t) => {
    setThemeState((cur) => { const next = cur === t ? '' : t; store(TKEY, next); return next; });
  }, []);

  return (
    <ThemeContext.Provider value={{ palette, theme, choosePalette, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() { return useContext(ThemeContext); }
