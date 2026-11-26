import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Tailwind is used only by the case-studies pages (src/views/cases/cases.css).
export default defineConfig({
  // Relative asset URLs: the built dist/ works from any host or sub-folder (hash routing needs no server rewrites).
  base: './',
  plugins: [react(), tailwindcss()],
})
