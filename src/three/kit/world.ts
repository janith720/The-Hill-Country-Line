import type { Object3D, PerspectiveCamera } from 'three'
import type { ThemeValues } from '@/lib/themes'

/**
 * The world kit's plumbing: each part (land, bridge, plants, weather...) is built once, mounted as one Object3D and
 * updated by one frame callback with a shared context. Parts never allocate in `update` and free everything in
 * `dispose`.
 */
export type FrameCtx = {
  /** Seconds since start. */
  t: number
  dt: number
  camera: PerspectiveCamera
  trainU: number
  /** The eased live theme (day or night blend). */
  theme: ThemeValues
  /** Night blend 0..1. */
  night: number
  low: boolean
  calm: boolean
  /** This frame snaps (first frame, deep link): build whatever is needed now. */
  snap: boolean
}

export type WorldPart = {
  object: Object3D
  update?: (ctx: FrameCtx) => void
  dispose: () => void
}

/** Distance from point to an axis-aligned box (xz plus y), for streaming. */
export function distToBox(
  px: number,
  py: number,
  pz: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): number {
  const dx = px < x0 ? x0 - px : px > x1 ? px - x1 : 0
  const dy = py < y0 ? y0 - py : py > y1 ? py - y1 : 0
  const dz = pz < z0 ? z0 - pz : pz > z1 ? pz - z1 : 0
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}
