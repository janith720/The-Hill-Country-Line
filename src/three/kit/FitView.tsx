'use client'

import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { Vector3 } from 'three'

/**
 * Places the camera at `target + dir * distance`, looking at the target, with the distance grown on narrow (portrait)
 * canvases so a model still fits across. Runs on mount and when the aspect changes, not every frame, so it never fights
 * the visitor's orbit.
 */
export function FitView({ target, dir, distance }: { target: Vector3; dir: readonly [number, number, number]; distance: number }) {
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height))
  useEffect(() => {
    const scale = aspect >= 1.2 ? 1 : aspect >= 0.9 ? 1.2 : 1.2 + (0.9 - aspect) * 1.4
    const d = new Vector3(...dir).normalize()
    camera.position.copy(target).addScaledVector(d, distance * scale)
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, aspect, target, dir, distance, invalidate])
  return null
}
