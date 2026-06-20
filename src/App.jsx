import { Suspense, useState, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ScrollControls, Scroll, PerformanceMonitor, Preload } from '@react-three/drei'
import { Experience } from './components/Experience.jsx'
import { ScrollContent } from './components/ScrollContent.jsx'
import { Overlay } from './components/Overlay.jsx'
import { Configurator } from './components/Configurator.jsx'
import { LoadingScreen } from './components/LoadingScreen.jsx'
import { useConfig } from './store.js'

/**
 * VELOCITY — the digital showroom.
 *
 * ScrollControls owns the scroll. The 3D camera (Rig) and the HTML panels
 * (ScrollContent, via <Scroll html>) read the same scroll offset, so copy and
 * camera move together through six service "stations".
 *
 * PerformanceMonitor watches the frame rate and drops the resolution on weaker
 * GPUs so the experience never stutters — important for a studio selling speed.
 */
/** A soft trailing ring that follows the pointer — a small premium flourish. */
function Cursor() {
  const ref = useRef()
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    const el = ref.current
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let cx = x
    let cy = y
    const onMove = (e) => {
      x = e.clientX
      y = e.clientY
    }
    let raf
    const loop = () => {
      cx += (x - cx) * 0.18
      cy += (y - cy) * 0.18
      if (el) el.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', onMove)
    loop()
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])
  return <div ref={ref} className="cursor" aria-hidden="true" />
}

export default function App() {
  const lowPower = useConfig((s) => s.quality) === 'low'
  const [dpr, setDpr] = useState(lowPower ? 1 : 1.5)

  return (
    <div className="app">
      <Canvas
        shadows
        dpr={dpr}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        camera={{ position: [7, 2.6, 8.5], fov: 38, near: 0.1, far: 100 }}
      >
        <PerformanceMonitor
          onIncline={() => setDpr(lowPower ? 1.25 : 1.75)}
          onDecline={() => setDpr(1)}
        />

        <Suspense fallback={null}>
          <ScrollControls pages={6} damping={0.28}>
            <Experience />
            <Scroll html>
              <ScrollContent />
            </Scroll>
          </ScrollControls>
          <Preload all />
        </Suspense>
      </Canvas>

      <Overlay />
      <Configurator />
      <LoadingScreen />
      <div className="grain" aria-hidden="true" />
      <Cursor />
    </div>
  )
}
