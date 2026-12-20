'use client'

import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

/**
 * Post-processing for the high tier only (PROMPT.md §7): light bloom that catches the lamps, windows and headlamp,
 * a soft vignette and a little noise that also dithers the sky. Lazy-loaded, so the low tier never downloads it.
 */
export default function Post() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={0.6} luminanceThreshold={0.82} luminanceSmoothing={0.25} mipmapBlur />
      <Vignette offset={0.32} darkness={0.42} />
      <Noise blendFunction={BlendFunction.OVERLAY} opacity={0.055} />
    </EffectComposer>
  )
}
