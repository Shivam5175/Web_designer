# VELOCITY — Immersive 3D Web Studio (Concept Build)

A futuristic, car-themed **3D digital showroom** built to showcase web-development
services. A single, coherent metaphor — *your services are a high-performance car,
the client is the driver* — executed as a real, running React Three Fiber scene.

This repo is the **hero scene**: a procedural supercar on a glowing turntable in a
dark studio, with PBR car paint, studio-streak reflections, a mirror floor, bloom,
and a HUD overlay.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (defaults to http://localhost:5173). Drag to orbit
the car; it auto-rotates on the turntable.

## Deploy

**GitHub Pages (automatic).** A workflow at `.github/workflows/deploy.yml` builds
and deploys on every push to `main`. One-time setup: repo **Settings → Pages →
Build and deployment → Source: GitHub Actions**. The site then publishes to
`https://shivam5175.github.io/Web_designer/`.

**Vercel / Netlify.** Import the repo — Vite is auto-detected (build `npm run build`,
output `dist`). No config needed; the app serves from the root there.

The Vite `base` switches automatically: `/Web_designer/` when the Pages workflow
sets `DEPLOY_TARGET=gh-pages`, `/` everywhere else.

## Tech stack

| Layer            | Choice                                   |
| ---------------- | ---------------------------------------- |
| 3D engine        | **Three.js** via **React Three Fiber**   |
| Helpers          | **@react-three/drei**                    |
| Post-processing  | **@react-three/postprocessing** (Bloom)  |
| Build tool       | **Vite**                                 |
| UI               | **React 18** + CSS                       |

> For production / SEO this would move onto **Next.js**; the 3D code (`/src/components`)
> ports across unchanged.

## Features

- **Scroll-driven camera choreography** — six "stations" the camera glides between
  (hero → engine → cockpit → aero → track-record → ignition), with mouse parallax.
- **Real glTF model** — Khronos' CC0 "ToyCar" (PBR clearcoat paint) loads via
  `useGLTF`, is auto-fitted to the showroom, and is switchable with the procedural
  concept car from the configurator.
- **Live configurator** — swap paint, wheels, accent colour, gloss/matte finish and
  the car model in real time. A `zustand` store shares state across the DOM↔WebGL boundary.
- **Spec-sheet portfolio** — animated Lighthouse ring gauges + telemetry.
- **Ignition contact** — "Start Engine" flares the headlights (bloom) and lunges the
  car forward while gliding you to a working contact form.
- **Cinematic feel** — bloom + chromatic aberration + film grain, animated studio
  lighting with drifting reflections (`scene.environmentRotation`), counter-rotating
  tech turntable rings, scroll-reactive speed streaks, and floating dust.
- **Premium HUD** — scroll-progress rail, corner brackets, metallic display type,
  full-page grain and a trailing custom cursor.
- **Performance pass** — `PerformanceMonitor` drops resolution on weak GPUs; `Preload`.
- **Low-power fallback** — phones / weak GPUs get a cheap gloss floor instead of the
  mirror, 1K shadows and capped DPR (detected synchronously in `store.js`).

## What's in here

```
src/
  App.jsx                      Canvas + ScrollControls + perf monitor wiring
  store.js                     shared zustand store (config + ignition)
  components/
    Experience.jsx             scene: lighting, camera, fog
    ShowroomEnvironment.jsx    lightformer studio + mirror floor + turntable
    SportsCar.jsx              the procedural supercar (config-driven paint/lights)
    Rig.jsx                    scroll-driven cinematic camera path
    Effects.jsx                bloom + vignette
    ScrollContent.jsx          the scrolling service panels + gauges + contact form
    Configurator.jsx           the live customisation dock
    Overlay.jsx                fixed chrome (brand, nav, status)
    LoadingScreen.jsx          branded progress screen
  styles.css                   all HUD / panel / configurator styling
```

## Future (production hardening)

- Ship a **Draco/Meshopt-compressed** hero car (a bespoke supercar GLB) instead of
  the demo ToyCar; isolate its paint material so the configurator recolours it.
- Move onto **Next.js** for SSR / SEO (the `/src/components` 3D code ports as-is).
- Wire the contact form to a real backend / email service.

## Credits

- **ToyCar** — © Khronos Group, **CC0 1.0 (public domain)**, from
  [glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets).
  Stored at `public/models/ToyCar.glb`.

## Screenshots

`scripts/shoot.mjs` drives a headed Chromium (real GPU) through every station and
the configurator, saving frames to `shots/`. Run `node scripts/shoot.mjs` with the
dev server up.
