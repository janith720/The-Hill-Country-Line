import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three'
import { sampleAt, TRACK_U } from '@/lib/track'
import type { FrameCtx, WorldPart } from './world'

/**
 * A small flock of birds crossing near the Nine Arch Bridge (PROMPT.md §7, life used sparingly): five V shapes
 * gliding on a slow loop over the ravine with a gentle wing beat. One instanced mesh; matrices are rewritten in place
 * each frame (no allocation) only while the camera is near.
 */

const COUNT = 5
const NEAR = 220

export function createBirds(): WorldPart {
  const g = new BufferGeometry()
  // Two wing triangles meeting at the body line (local -z forward).
  g.setAttribute(
    'position',
    new Float32BufferAttribute([0, 0, -0.18, -0.55, 0.2, 0.12, 0, 0, 0.12, 0, 0, -0.18, 0, 0, 0.12, 0.55, 0.2, 0.12], 3),
  )
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const material = new MeshLambertMaterial({ color: new Color('#2d2f30'), side: DoubleSide, flatShading: true })
  const mesh = new InstancedMesh(g, material, COUNT)
  mesh.name = 'birds'
  mesh.frustumCulled = false
  const centre = sampleAt(TRACK_U.bridgeMid, new Vector3())
  const m = new Matrix4()
  const q = new Quaternion()
  const p = new Vector3()
  const s = new Vector3()
  const Y = new Vector3(0, 1, 0)
  const OFF = [
    [0, 0, 0],
    [-1.4, 0.3, 1.5],
    [1.5, -0.2, 1.7],
    [-2.6, 0.5, 3.1],
    [2.4, 0.1, 3.3],
  ] as const

  function update(ctx: FrameCtx) {
    const c = ctx.camera.position
    const dist = Math.hypot(c.x - centre.x, c.z - centre.z)
    mesh.visible = dist < NEAR
    if (!mesh.visible) return
    // A wide slow ellipse over the ravine, crossing the line of the bridge.
    const w = ctx.calm ? 0.02 : 0.06
    const a = ctx.t * w
    const R = 26
    const cx = centre.x + Math.cos(a) * R
    const cz = centre.z + Math.sin(a) * R * 0.55
    const cy = centre.y + 7 + Math.sin(a * 2.3) * 1.5
    const heading = Math.atan2(-Math.sin(a), Math.cos(a) * 0.55) + Math.PI
    q.setFromAxisAngle(Y, heading)
    for (let i = 0; i < COUNT; i++) {
      const o = OFF[i]!
      p.set(o[0], o[1], o[2]).applyQuaternion(q)
      p.x += cx
      p.y += cy
      p.z += cz
      const beat = ctx.calm ? 0.6 : Math.sin(ctx.t * 5.5 + i * 1.3)
      s.set(1.6, beat * 1.6, 1.6)
      m.compose(p, q, s)
      mesh.setMatrixAt(i, m)
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  return {
    object: mesh,
    update,
    dispose() {
      g.dispose()
      material.dispose()
      mesh.dispose()
    },
  }
}
