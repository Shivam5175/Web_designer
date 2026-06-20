import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll } from '@react-three/drei'
import * as THREE from 'three'
import { useConfig } from '../store.js'

/**
 * Light streaks that stretch and glow in proportion to how fast you're scrolling —
 * the car never moves, but the world rushes past, selling a sense of speed during
 * the journey. They sit dormant (invisible) when the page is still.
 */
export function SpeedStreaks() {
  const scroll = useScroll()
  const accent = useConfig((s) => s.accent)
  const group = useRef()
  const lastOffset = useRef(0)
  const vel = useRef(0)

  const streaks = useMemo(
    () =>
      Array.from({ length: 44 }, () => ({
        x: (Math.random() - 0.5) * 34,
        y: Math.random() * 7 + 0.4,
        z: (Math.random() - 0.5) * 34,
      })),
    [],
  )

  useFrame((_, delta) => {
    const dt = delta || 0.016
    const raw = Math.abs(scroll.offset - lastOffset.current) / dt
    lastOffset.current = scroll.offset
    // smooth the velocity so streaks ramp in/out rather than flicker
    vel.current += (Math.min(1, raw * 1.8) - vel.current) * 0.2

    const g = group.current
    if (!g) return
    const v = vel.current
    g.visible = v > 0.015
    for (const child of g.children) {
      child.scale.x = 1 + v * 34
      child.material.opacity = v * 0.85
    }
  })

  return (
    <group ref={group}>
      {streaks.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, s.z]}>
          <boxGeometry args={[1, 0.025, 0.025]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? accent : '#ffffff'}
            transparent
            opacity={0}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}
