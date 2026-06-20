import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useConfig } from '../store.js'

/** Physically-based car paint, driven by the configurator (colour + finish). */
function Paint(props) {
  const paint = useConfig((s) => s.paint)
  const matte = useConfig((s) => s.finish) === 'matte'
  return (
    <meshPhysicalMaterial
      color={paint}
      metalness={matte ? 0.4 : 0.85}
      roughness={matte ? 0.6 : 0.18}
      // clearcoat = the lacquer layer over metallic basecoat (real car paint)
      clearcoat={matte ? 0.15 : 1}
      clearcoatRoughness={matte ? 0.5 : 0.04}
      // iridescence gives the subtle metallic-flake colour shift in the highlights
      iridescence={matte ? 0 : 0.22}
      iridescenceIOR={1.3}
      // sheen adds the soft fresnel glow around the body edges
      sheen={matte ? 0 : 0.4}
      sheenRoughness={0.5}
      sheenColor="#ffffff"
      specularIntensity={1}
      envMapIntensity={matte ? 0.8 : 2.0}
      {...props}
    />
  )
}

/** Dark carbon-fibre look for the aggressive aero appendages. */
function Carbon(props) {
  return <meshStandardMaterial color="#0c0d10" roughness={0.42} metalness={0.55} {...props} />
}

/** One wheel: fat dark tire, configurable rim, glowing accent brake disc. */
function Wheel({ position }) {
  const rim = useConfig((s) => s.rim)
  const accent = useConfig((s) => s.accent)
  const side = Math.sign(position[2]) || 1
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.46, 0.46, 0.42, 48]} />
        <meshStandardMaterial color="#0a0a0c" roughness={0.85} metalness={0.1} />
      </mesh>
      <group position={[0, side * 0.2, 0]}>
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.08, 10]} />
          <meshStandardMaterial color={rim} roughness={0.2} metalness={1} />
        </mesh>
        <mesh position={[0, side * 0.01, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.09, 10]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * A custom, aggressive hypercar sculpted from primitives — inspired by track
 * weapons like the Apollo IE: low and wide, pointed splitter nose, dive-plane
 * canards, a low canopy + shark fin, side intake pods, a finned diffuser, and a
 * big swan-neck rear wing. Paint / rims / accent follow the configurator, and the
 * headlights flare with a forward lunge on "ignition". The car faces +X.
 */
export function SportsCar() {
  const float = useRef()
  const headlights = useRef([])
  const accent = useConfig((s) => s.accent)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const revUntil = useConfig.getState().revUntil
    const rev = Math.max(0, Math.min(1, (revUntil - performance.now()) / 1300))

    if (float.current) {
      float.current.position.y = Math.sin(t * 0.7) * 0.035
      float.current.position.x = rev * 0.14
      float.current.rotation.z = Math.sin(t * 0.5) * 0.006
      float.current.rotation.y = -rev * 0.012
    }
    headlights.current.forEach((m) => {
      if (m) m.emissiveIntensity = 4 + rev * 22
    })
  })

  return (
    <group ref={float}>
      {/* ---------- BODY ---------- */}
      {/* low, wide central tub */}
      <RoundedBox args={[4.3, 0.4, 1.95]} radius={0.14} smoothness={4} position={[0, 0.5, 0]} castShadow>
        <Paint />
      </RoundedBox>
      {/* pointed nose */}
      <RoundedBox args={[1.3, 0.26, 1.55]} radius={0.1} smoothness={4} position={[2.0, 0.44, 0]} castShadow>
        <Paint />
      </RoundedBox>
      <RoundedBox args={[0.7, 0.2, 0.5]} radius={0.08} smoothness={4} position={[2.55, 0.46, 0]} castShadow>
        <Paint />
      </RoundedBox>
      {/* muscular rear engine deck */}
      <RoundedBox args={[1.45, 0.42, 1.95]} radius={0.14} smoothness={4} position={[-1.5, 0.56, 0]} castShadow>
        <Paint />
      </RoundedBox>

      {/* low glass canopy */}
      <RoundedBox args={[1.7, 0.34, 1.22]} radius={0.26} smoothness={5} position={[-0.05, 0.8, 0]} castShadow>
        <meshStandardMaterial color="#05080c" roughness={0.05} metalness={0.75} envMapIntensity={1.8} />
      </RoundedBox>
      {/* shark fin */}
      <RoundedBox args={[1.5, 0.34, 0.05]} radius={0.02} smoothness={3} position={[-1.15, 0.86, 0]} castShadow>
        <Paint />
      </RoundedBox>
      {/* hood accent spine */}
      <RoundedBox args={[1.8, 0.04, 0.06]} radius={0.02} smoothness={2} position={[1.0, 0.72, 0]}>
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} toneMapped={false} />
      </RoundedBox>

      {/* ---------- AERO ---------- */}
      {/* front splitter */}
      <mesh position={[2.4, 0.24, 0]} castShadow>
        <boxGeometry args={[0.75, 0.05, 2.0]} />
        <Carbon />
      </mesh>
      {/* dive-plane canards */}
      {[0.95, -0.95].map((z) => (
        <mesh key={`cn${z}`} position={[2.05, 0.46, z]} rotation={[0, 0, 0.14 * Math.sign(z)]} castShadow>
          <boxGeometry args={[0.5, 0.03, 0.34]} />
          <Carbon />
        </mesh>
      ))}
      {/* side intake pods */}
      {[0.93, -0.93].map((z) => (
        <mesh key={`pod${z}`} position={[-0.1, 0.54, z]} castShadow>
          <boxGeometry args={[1.5, 0.34, 0.2]} />
          <Carbon />
        </mesh>
      ))}
      {/* rear diffuser base + fins */}
      <mesh position={[-2.2, 0.26, 0]} castShadow>
        <boxGeometry args={[0.5, 0.16, 1.9]} />
        <Carbon />
      </mesh>
      {[-0.7, -0.35, 0, 0.35, 0.7].map((z) => (
        <mesh key={`fin${z}`} position={[-2.2, 0.32, z]} castShadow>
          <boxGeometry args={[0.46, 0.2, 0.04]} />
          <meshStandardMaterial color="#15171c" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}

      {/* ---------- SWAN-NECK REAR WING (signature) ---------- */}
      {/* uprights, gooseneck-mounted */}
      {[0.55, -0.55].map((z) => (
        <mesh key={`up${z}`} position={[-2.1, 1.08, z]} rotation={[0, 0, 0.32]} castShadow>
          <boxGeometry args={[0.07, 0.72, 0.13]} />
          <Carbon />
        </mesh>
      ))}
      {/* wing blade */}
      <RoundedBox args={[0.62, 0.06, 2.25]} radius={0.03} smoothness={3} position={[-2.28, 1.46, 0]} castShadow>
        <Paint />
      </RoundedBox>
      {/* wing endplates */}
      {[1.06, -1.06].map((z) => (
        <mesh key={`ep${z}`} position={[-2.28, 1.34, z]} castShadow>
          <boxGeometry args={[0.55, 0.32, 0.05]} />
          <Carbon />
        </mesh>
      ))}

      {/* ---------- LIGHTS (drive the bloom) ---------- */}
      <mesh position={[2.35, 0.52, 0.56]}>
        <boxGeometry args={[0.06, 0.08, 0.34]} />
        <meshStandardMaterial
          ref={(el) => (headlights.current[0] = el)}
          color="#eaffff"
          emissive="#dffaff"
          emissiveIntensity={4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[2.35, 0.52, -0.56]}>
        <boxGeometry args={[0.06, 0.08, 0.34]} />
        <meshStandardMaterial
          ref={(el) => (headlights.current[1] = el)}
          color="#eaffff"
          emissive="#dffaff"
          emissiveIntensity={4}
          toneMapped={false}
        />
      </mesh>
      {/* full-width taillight bar */}
      <mesh position={[-2.32, 0.62, 0]}>
        <boxGeometry args={[0.05, 0.1, 1.6]} />
        <meshStandardMaterial color="#ff2233" emissive="#ff2233" emissiveIntensity={3} toneMapped={false} />
      </mesh>

      {/* ---------- DETAIL ---------- */}
      {/* side mirrors on slim stalks */}
      {[0.85, -0.85].map((z) => (
        <mesh key={`mir${z}`} position={[0.75, 0.86, z]} rotation={[0, 0, -0.2]} castShadow>
          <boxGeometry args={[0.16, 0.1, 0.07]} />
          <Carbon />
        </mesh>
      ))}
      {/* glowing accent side blades along the sills */}
      {[0.97, -0.97].map((z) => (
        <mesh key={`blade${z}`} position={[0.1, 0.42, z]}>
          <boxGeometry args={[2.6, 0.03, 0.04]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      ))}
      {/* quad exhaust tips */}
      {[0.28, 0.12, -0.12, -0.28].map((z) => (
        <mesh key={`ex${z}`} position={[-2.34, 0.36, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.16, 16]} />
          <meshStandardMaterial color="#1a1c22" metalness={1} roughness={0.3} />
        </mesh>
      ))}

      {/* under-glow cast into the reflective floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]}>
        <planeGeometry args={[3.8, 1.6]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.1}
          toneMapped={false}
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* ---------- WHEELS ---------- */}
      <Wheel position={[1.5, 0.46, 1.0]} />
      <Wheel position={[1.5, 0.46, -1.0]} />
      <Wheel position={[-1.5, 0.46, 1.0]} />
      <Wheel position={[-1.5, 0.46, -1.0]} />
    </group>
  )
}
