import { Suspense } from 'react'
import { Sparkles, SoftShadows, ContactShadows } from '@react-three/drei'
import { ShowroomEnvironment } from './ShowroomEnvironment.jsx'
import { SportsCar } from './SportsCar.jsx'
import { CarModel } from './CarModel.jsx'
import { SpeedStreaks } from './SpeedStreaks.jsx'
import { Effects } from './Effects.jsx'
import { Rig } from './Rig.jsx'
import { useConfig } from '../store.js'

/**
 * The whole 3D scene: dark foggy showroom, studio lighting + reflective floor,
 * the hero car on a glowing turntable, and the cinematic camera.
 */
export function Experience() {
  const accent = useConfig((s) => s.accent)
  const lowPower = useConfig((s) => s.quality) === 'low'
  const useReal = useConfig((s) => s.model) === 'toycar'
  return (
    <>
      {/* Deep space-black background with matching fog for depth falloff */}
      <color attach="background" args={['#05060a']} />
      <fog attach="fog" args={['#05060a', 14, 34]} />

      {/* Physically-soft (PCSS) shadow penumbra on capable GPUs */}
      {!lowPower && <SoftShadows size={26} samples={12} focus={0.9} />}

      {/* Soft fill so shadows never go fully black */}
      <ambientLight intensity={0.25} />

      {/* Key spotlight — the showroom spot pooling light onto the car */}
      <spotLight
        position={[5, 12, 4]}
        angle={0.5}
        penumbra={1}
        intensity={900}
        distance={40}
        color="#ffffff"
        castShadow
        shadow-mapSize={lowPower ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0001}
      />

      {/* Cool + warm rim accents for that "two-tone studio" car-paint sheen */}
      <pointLight position={[-7, 3, -3]} intensity={120} color={accent} />
      <pointLight position={[7, 2, 5]} intensity={90} color="#ff7a3c" />

      <ShowroomEnvironment />

      {/* Floating dust in the spotlight — adds depth and a premium, cinematic air */}
      {!lowPower && (
        <Sparkles
          count={50}
          scale={[16, 7, 16]}
          position={[0, 2.4, 0]}
          size={2.2}
          speed={0.25}
          opacity={0.5}
          color="#bfe9ff"
        />
      )}

      {/* The hero car — real glTF model or the procedural concept car */}
      {useReal ? (
        <Suspense fallback={<SportsCar />}>
          <CarModel />
        </Suspense>
      ) : (
        <SportsCar />
      )}

      {/* Soft AO-like contact shadow grounding the car (premium "floating" cure) */}
      <ContactShadows
        position={[0, 0.02, 0]}
        scale={9}
        far={2.2}
        blur={2.6}
        opacity={0.55}
        resolution={1024}
        color="#000000"
      />

      {/* Light streaks that rush past when scrolling — a sense of speed */}
      <SpeedStreaks />

      {/* Scroll-driven cinematic camera path through the service stations */}
      <Rig />

      <Effects />
    </>
  )
}
