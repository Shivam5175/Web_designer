import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei'
import { useConfig } from '../store.js'

/**
 * The studio lighting + floor.
 *
 * The environment map is built from `<Lightformer>` panels (no CDN needed) — they
 * create the long streaked reflections that slide across the car paint. The whole
 * scene's environment slowly rotates (`scene.environmentRotation`) so those
 * highlights drift across the bodywork continuously: the single strongest "this is
 * a premium render" cue, and it costs almost nothing.
 */
export function ShowroomEnvironment() {
  const accent = useConfig((s) => s.accent)
  const lowPower = useConfig((s) => s.quality) === 'low'
  const ringA = useRef()
  const ringB = useRef()

  useFrame((state, delta) => {
    if (ringA.current) ringA.current.rotation.z += delta * 0.12
    if (ringB.current) ringB.current.rotation.z -= delta * 0.2
    // Drift the reflections across the paint (guarded for older three versions).
    const envRot = state.scene.environmentRotation
    if (envRot) envRot.y += delta * 0.05
  })

  return (
    <>
      <Environment resolution={lowPower ? 256 : 768} frames={1}>
        {/* big soft key */}
        <Lightformer intensity={2.2} position={[0, 6, -4]} scale={[12, 6, 1]} color="#ffffff" />
        {/* cool + warm flanks */}
        <Lightformer intensity={3.2} rotation-y={Math.PI / 2} position={[-6, 2.5, 1]} scale={[10, 3, 1]} color={accent} />
        <Lightformer intensity={2.6} rotation-y={-Math.PI / 2} position={[6, 1.5, 2]} scale={[10, 3, 1]} color="#ff7a3c" />
        {/* overhead raking streak */}
        <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 7, 0]} scale={[3, 14, 1]} color="#ffffff" />
        {/* sharp tube highlights — these read as the bright streaks on the paint */}
        <Lightformer form="ring" intensity={5} rotation-y={Math.PI / 4} position={[-3, 4, -3]} scale={[2, 2, 1]} color="#ffffff" />
        <Lightformer intensity={3} rotation-x={-Math.PI / 3} position={[2, 5, 2]} scale={[0.5, 8, 1]} color="#cfeaff" />
        <Lightformer intensity={3} rotation-x={-Math.PI / 3} position={[-2, 5, 3]} scale={[0.5, 8, 1]} color="#ffffff" />
      </Environment>

      {/* Showroom floor — full mirror on capable GPUs, cheap gloss on weak ones */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        {lowPower ? (
          <meshStandardMaterial color="#0a0c12" roughness={0.4} metalness={0.6} envMapIntensity={0.6} />
        ) : (
          <MeshReflectorMaterial
            resolution={1024}
            mirror={0.6}
            mixBlur={7}
            mixStrength={1.25}
            blur={[400, 120]}
            roughness={0.8}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.25}
            color="#080a10"
            metalness={0.6}
          />
        )}
      </mesh>

      {/* Glowing turntable rings — counter-rotating for a "tech showroom" feel */}
      <group ref={ringA} rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
        <mesh>
          <ringGeometry args={[3.0, 3.16, 96]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
        {/* tick dashes */}
        {Array.from({ length: 48 }).map((_, i) => {
          const a = (i / 48) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 3.32, Math.sin(a) * 3.32, 0]} rotation={[0, 0, a]}>
              <planeGeometry args={[0.16, 0.03]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
      <mesh ref={ringB} rotation-x={-Math.PI / 2} position={[0, 0.011, 0]}>
        <ringGeometry args={[3.55, 3.6, 128]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} toneMapped={false} transparent opacity={0.5} />
      </mesh>
    </>
  )
}
