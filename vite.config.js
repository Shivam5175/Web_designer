import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the app from /<repo>/, so its assets need that base path.
// Vercel / Netlify (and local dev) serve from the root. The Pages workflow sets
// DEPLOY_TARGET=gh-pages; everything else falls back to '/'.
const base = process.env.DEPLOY_TARGET === 'gh-pages' ? '/Web_designer/' : '/'

// https://vitejs.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
  server: { open: true },
})
