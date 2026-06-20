import { useMemo } from 'react'
import { Vector2 } from 'three'
import {
  EffectComposer,
  Bloom,
  Vignette,
  ChromaticAberration,
  Noise,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

/**
 * Cinematic post stack — the difference between "tech demo" and "film still".
 *  - Bloom: glow on headlights / accents / turntable.
 *  - Chromatic aberration: subtle lens fringing at the edges (premium realism).
 *  - Noise: a touch of film grain so flats never look like dead plastic.
 *  - Vignette: pulls the eye to the car.
 */
export function Effects() {
  const caOffset = useMemo(() => new Vector2(0.0007, 0.0009), [])
  return (
    <EffectComposer disableNormalPass multisampling={4}>
      <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.5} luminanceSmoothing={0.25} />
      <ChromaticAberration offset={caOffset} radialModulation modulationOffset={0.35} />
      <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.16} />
      <Vignette offset={0.22} darkness={0.92} eskil={false} />
    </EffectComposer>
  )
}
