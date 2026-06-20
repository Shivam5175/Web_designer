import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import * as THREE from 'three'
import { useConfig } from '../store.js'

/**
 * The cinematic camera path. As the user scrolls, the camera glides between
 * these "stations", each framing a different part of the car (= a service).
 * Subtle mouse parallax keeps every frame alive.
 *
 * The car faces +X: nose at +X, tail at -X, cabin around x≈-0.25.
 */
const STATIONS = [
  { pos: [7, 2.6, 8.5], target: [0, 0.75, 0] },       // 0 — Hero, 3/4 front-right
  { pos: [5.2, 1.3, 4.8], target: [1.8, 0.55, 0.2] }, // 1 — Engineering, the nose/engine
  { pos: [0.5, 1.7, 6.2], target: [-0.3, 1.0, 0] },   // 2 — Experience, the cockpit
  { pos: [-5.5, 1.0, 5.0], target: [-1.9, 0.7, 0] },  // 3 — Performance, the rear aero
  { pos: [6.5, 2.0, 7.8], target: [0.4, 0.8, 0] },    // 4 — Track record, pulled-back glamour
  { pos: [8.5, 3.4, 10.5], target: [0, 0.9, 0] },     // 5 — Ignition, wide pull-back
]

// Pre-build vectors once so the render loop allocates nothing.
const POS = STATIONS.map((s) => new THREE.Vector3(...s.pos))
const TGT = STATIONS.map((s) => new THREE.Vector3(...s.target))

// Cinematic intro: camera sweeps in low-and-wide while the car powers on, then
// hands control to the scroll. Plays once on load.
const INTRO_POS = new THREE.Vector3(12, 1.05, 2.5)
const INTRO_TGT = new THREE.Vector3(0, 0.6, 0)
const INTRO_SECONDS = 2.8

const tmpPos = new THREE.Vector3()
const tmpTgt = new THREE.Vector3()
const curTgt = new THREE.Vector3(0, 0.75, 0)

// Smoothstep — eases the blend between stations so motion feels weighted.
const smooth = (t) => t * t * (3 - 2 * t)

export function Rig() {
  const scroll = useScroll()
  const parallax = useRef({ x: 0, y: 0 })
  const start = useRef(null)
  const activeNav = useRef('showroom')

  // Flare the headlights as the car is revealed.
  useEffect(() => {
    useConfig.getState().ignite()
  }, [])

  useFrame((state) => {
    if (start.current === null) start.current = state.clock.elapsedTime
    const intro = THREE.MathUtils.clamp(
      (state.clock.elapsedTime - start.current) / INTRO_SECONDS,
      0,
      1,
    )
    const ei = 1 - Math.pow(1 - intro, 3) // easeOutCubic — fast in, soft landing

    const last = POS.length - 1
    const p = scroll.offset * last
    const i = Math.min(Math.floor(p), last - 1)
    const f = smooth(p - i)

    // Light up the matching nav item — first station = Showroom, last = Contact,
    // everything in between = Services. Only writes to the store on a change.
    const nav = p < 0.5 ? 'showroom' : p >= last - 0.5 ? 'contact' : 'services'
    if (nav !== activeNav.current) {
      activeNav.current = nav
      useConfig.getState().setActiveNav(nav)
    }

    tmpPos.copy(POS[i]).lerp(POS[i + 1], f)
    tmpTgt.copy(TGT[i]).lerp(TGT[i + 1], f)

    // Blend in from the intro pose for the opening seconds, then it's pure scroll.
    if (ei < 1) {
      tmpPos.lerp(INTRO_POS, 1 - ei)
      tmpTgt.lerp(INTRO_TGT, 1 - ei)
    }

    // ease mouse toward target for a gentle parallax drift (faded in after intro)
    parallax.current.x += (state.pointer.x - parallax.current.x) * 0.04
    parallax.current.y += (state.pointer.y - parallax.current.y) * 0.04

    state.camera.position.copy(tmpPos)
    state.camera.position.x += parallax.current.x * 0.7 * ei
    state.camera.position.y += parallax.current.y * 0.4 * ei

    // ease the look-at target so direction changes glide rather than snap
    curTgt.lerp(tmpTgt, ei < 1 ? 0.25 : 0.1)
    state.camera.lookAt(curTgt)

    // expose journey progress to the DOM (CSS var) for the progress rail —
    // written directly, no React re-render.
    document.documentElement.style.setProperty('--scroll', scroll.offset.toFixed(4))
  })

  return null
}
