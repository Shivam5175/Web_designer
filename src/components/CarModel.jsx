import { useMemo, useRef, useLayoutEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useConfig } from '../store.js'

// BASE_URL respects the Vite `base` so the model resolves under a subpath
// (GitHub Pages) as well as at the root (Vercel / Netlify / dev).
const MODEL_URL = `${import.meta.env.BASE_URL}models/ToyCar.glb`

/**
 * A real, PBR glTF car — Khronos' CC0 "ToyCar" (clearcoat car paint, metallic
 * roughness textures). We auto-fit it to the showroom (scale to a target length,
 * centre it, sit it on the floor) so it slots into the same camera path as the
 * procedural car, and wire its body material to the configurator's paint + finish.
 */
export function CarModel() {
  const { scene } = useGLTF(MODEL_URL)
  const float = useRef()
  const bodyMat = useRef(null)
  const origRough = useRef(0.4)
  const matte = useConfig((s) => s.finish) === 'matte'

  // Clone + fit once. Cloning lets us own the body material without polluting
  // the cached glTF (so switching back and forth stays clean).
  const model = useMemo(() => {
    const root = scene.clone(true)
    // The Khronos asset displays the car on a draped cloth ("Fabric"). Strip it
    // so we fit to the car alone and it sits cleanly on the showroom floor.
    const remove = []
    root.traverse((o) => {
      if (o.isMesh) {
        if (o.material && o.material.name === 'Fabric') {
          remove.push(o)
          return
        }
        o.castShadow = true
        o.receiveShadow = true
        if (o.material && o.material.name === 'ToyCar') {
          o.material = o.material.clone()
          bodyMat.current = o.material
          origRough.current = o.material.roughness
        }
      }
    })
    remove.forEach((o) => o.parent && o.parent.remove(o))

    const box = new THREE.Box3().setFromObject(root)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const targetLength = 4.7
    const s = targetLength / Math.max(size.x, size.z)
    root.scale.setScalar(s)
    root.position.set(-center.x * s, -box.min.y * s, -center.z * s)
    return root
  }, [scene])

  // Drive the finish from the configurator while preserving the model's authored
  // two-tone paint (this asset's baseColour doesn't recolour cleanly, so we leave
  // it — paint/wheel swatches stay tuned to the concept car).
  useLayoutEffect(() => {
    const m = bodyMat.current
    if (!m) return
    m.roughness = matte ? 0.85 : origRough.current
    if ('clearcoat' in m) {
      m.clearcoat = matte ? 0.1 : 1
      m.clearcoatRoughness = matte ? 0.6 : 0.08
    }
    m.envMapIntensity = matte ? 0.7 : 1.4
    m.needsUpdate = true
  }, [matte])

  // Same gentle hover as the procedural car.
  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (float.current) {
      float.current.position.y = Math.sin(t * 0.7) * 0.035
      float.current.rotation.z = Math.sin(t * 0.5) * 0.006
    }
  })

  return (
    <group ref={float}>
      {/* orient the model so its nose faces +X, matching the camera stations */}
      <group rotation-y={-Math.PI / 2}>
        <primitive object={model} />
      </group>
    </group>
  )
}

useGLTF.preload(MODEL_URL)
