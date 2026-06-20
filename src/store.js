import { create } from 'zustand'

/** Curated showroom options for the live configurator. */
export const PAINTS = [
  { name: 'Racing Red', value: '#c1121f' },
  { name: 'Midnight Blue', value: '#16306e' },
  { name: 'Phantom Black', value: '#0c0e12' },
  { name: 'Pearl White', value: '#e8ecf2' },
  { name: 'Solar Orange', value: '#ff5a1f' },
  { name: 'Electric Violet', value: '#7a2bff' },
]

export const RIMS = [
  { name: 'Silver', value: '#d6d9dd' },
  { name: 'Gunmetal', value: '#3a3d44' },
  { name: 'Gold', value: '#d9a441' },
]

export const ACCENTS = [
  { name: 'Cyan', value: '#37e0ff' },
  { name: 'Magenta', value: '#ff2bd0' },
  { name: 'Lime', value: '#b6ff3c' },
  { name: 'Amber', value: '#ffb43c' },
]

/**
 * Cheap, synchronous capability check so the scene can drop its most expensive
 * features (mirror floor, 2K shadows, high DPR) on phones / weak GPUs. A studio
 * selling performance must never ship a janky showroom.
 */
const isLowPower = (() => {
  if (typeof window === 'undefined') return false
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const small = window.innerWidth < 768
  const fewCores = (navigator.hardwareConcurrency || 8) <= 4
  const lowMem = (navigator.deviceMemory || 8) <= 4
  return Boolean(coarse || small || fewCores || lowMem)
})()

/**
 * One small store shared by the DOM UI (Configurator, nav, forms) and the 3D
 * scene (car, lights, turntable). zustand crosses the React-renderer boundary
 * cleanly, so a swatch click in HTML repaints the car in WebGL instantly.
 */
export const useConfig = create((set, get) => ({
  quality: isLowPower ? 'low' : 'high',
  paint: PAINTS[0].value,
  rim: RIMS[0].value,
  accent: ACCENTS[0].value,
  finish: 'gloss', // 'gloss' | 'matte'
  model: 'concept', // 'concept' (custom procedural hypercar) | 'toycar' (real glTF)
  panelOpen: false,
  revUntil: 0, // timestamp until which the "ignition" flare is active
  scrollEl: null, // drei ScrollControls' scroll container (set from inside the Canvas)
  activeNav: 'showroom', // which nav item the current scroll position maps to

  setPaint: (paint) => set({ paint }),
  setRim: (rim) => set({ rim }),
  setAccent: (accent) => set({ accent }),
  setFinish: (finish) => set({ finish }),
  setModel: (model) => set({ model }),
  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setPanel: (panelOpen) => set({ panelOpen }),
  ignite: () => set({ revUntil: performance.now() + 1300 }),

  setScrollEl: (scrollEl) => set({ scrollEl }),
  setActiveNav: (activeNav) => set({ activeNav }),
  // Smooth-scroll the experience to a fraction (0–1) of the journey. This is how
  // the fixed nav (which lives outside the Canvas) drives the scroll-bound camera.
  scrollToFraction: (f) => {
    const el = get().scrollEl
    if (!el) return
    el.scrollTo({ top: f * (el.scrollHeight - el.clientHeight), behavior: 'smooth' })
  },
}))
