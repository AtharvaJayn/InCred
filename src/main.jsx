import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App';
import { ThemeProvider } from './theme';
import { initAnalytics } from './lib/analytics';

initAnalytics();

// No <StrictMode>: its dev-only double effect run would make GSAP's pin measure twice. All effects still clean up.
createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
);
