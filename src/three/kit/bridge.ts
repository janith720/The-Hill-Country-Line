import { DoubleSide, Mesh, MeshLambertMaterial, Vector3, type BufferGeometry } from 'three'
import { createTrackFrame, frameAt } from '@/lib/track'
import { merge, TriBuilder } from './geom'
import { BRIDGE, L, terrainHeight } from './terrain'
import type { WorldPart } from './world'

/**
 * The Nine Arch Bridge (PROMPT.md §7): nine semicircular arches on tapered piers, following the track's curve from
 * bridge-in to bridge-out (about 31 units). Deck about 2.5 units wide with low parapets; blocky stone and brick.
 * Piers run from the springing line down into the ravine floor (sampled from the land, so they never float).
 */

export const BRIDGE_DECK_HALF = 1.3
/** Deck top below the rail head (the ballast sits on it). */
export const DECK_DROP = 0.47
const ABUT = 1.6
const PIER = 0.9
const ARCHES = 9
const CROWN_DROP = 0.6 // deck top to the crown of each arch
const PARAPET_H = 0.42
const PARAPET_T = 0.16

const STONE = '#8e8376'
const STONE_LIGHT = '#a59a8a'
const BRICK = '#8f5b47'
const SOFFIT = '#6d5446'

export function bridgeLayout(length = (BRIDGE.u1 - BRIDGE.u0) * L) {
  const span = (length - 2 * ABUT - (ARCHES - 1) * PIER) / ARCHES
  const r = span / 2
  const centres = Array.from({ length: ARCHES }, (_, k) => ABUT + r + k * (span + PIER))
  const piers = Array.from({ length: ARCHES - 1 }, (_, k) => ABUT + (k + 1) * span + k * PIER + PIER / 2)
  return { length, span, r, centres, piers }
}

/**
 * Where the bridge stands: `P(s, x, y)` places a point at arc length s along the deck (0..length), x to the right of
 * the line and y above the rail head (level cross-section, world up); `ground(s)` is the height of the land below the
 * centre line at s, relative to the rail head there.
 */
export type BridgePlacement = {
  length: number
  P: (s: number, x: number, y: number, out: Vector3) => Vector3
  ground: (s: number) => number
}

/**
 * The bridge in three parts, each flat-shaded with vertex colours: the tapered piers; the arches (spandrel walls,
 * soffits, brick rings and the solid abutments); and the deck with its parapets. The ride merges them into one mesh;
 * /how-it-was-built assembles them one after another.
 */
export function bridgeParts(place: BridgePlacement): { piers: BufferGeometry; arches: BufferGeometry; deck: BufferGeometry } {
  const { length, P, ground } = place
  const { r, centres, piers } = bridgeLayout(length)
  const archB = new TriBuilder()
  const deckB = new TriBuilder()
  const pierB = new TriBuilder()

  const deckTop = -DECK_DROP
  const crown = deckTop - CROWN_DROP
  const spring = crown - r
  /** Bottom of the superstructure at s: the arch intrados, the springing line over piers, solid at abutments. */
  const bottom = (s: number) => {
    if (s < ABUT || s > length - ABUT) return ground(s) - 1.2
    for (const c of centres) if (Math.abs(s - c) < r) return spring + Math.sqrt(r * r - (s - c) * (s - c))
    return spring - 0.05
  }

  // Sample positions: fine through arches (faceted semicircles), with every pier and abutment edge included.
  const ss: number[] = [0, ABUT, length - ABUT, length]
  for (const c of centres) for (let k = 0; k <= 8; k++) ss.push(c - r + (2 * r * k) / 8)
  for (const p of piers) ss.push(p - PIER / 2, p + PIER / 2)
  for (let s = 0; s < ABUT; s += 0.4) ss.push(s, length - s)
  ss.sort((a, b) => a - b)
  const S = ss.filter((s, i) => i === 0 || s - ss[i - 1]! > 1e-4)

  const a = new Vector3()
  const b = new Vector3()
  const c = new Vector3()
  const d = new Vector3()
  const W = BRIDGE_DECK_HALF
  for (let i = 0; i < S.length - 1; i++) {
    const s0 = S[i]!
    const s1 = S[i + 1]!
    const b0 = bottom(s0 + 1e-4)
    const b1 = bottom(s1 - 1e-4)
    const block = Math.floor(s0 / 1.1)
    const wall = archB.color(STONE, 0.12, block * 7 + 1).clone()
    // Side walls (spandrels), outward faces.
    archB.quad(P(s0, -W, b0, a), P(s1, -W, b1, b), P(s1, -W, deckTop, c), P(s0, -W, deckTop, d), wall)
    archB.quad(P(s1, W, b1, a), P(s0, W, b0, b), P(s0, W, deckTop, c), P(s1, W, deckTop, d), wall)
    // Underside (arch soffit), facing down.
    const inArch = centres.some((cc) => Math.abs((s0 + s1) / 2 - cc) < r)
    archB.color(inArch ? SOFFIT : STONE, 0.1, block)
    archB.quad(P(s0, -W, b0, a), P(s0, W, b0, b), P(s1, W, b1, c), P(s1, -W, b1, d))
    // Brick arch ring on each face, just above the intrados.
    if (inArch) {
      const ring = archB.color(BRICK, 0.15, i).clone()
      for (const x of [-W - 0.02, W + 0.02]) {
        const flip = x > 0
        const q0 = P(s0, x, b0, a)
        const q1 = P(s1, x, b1, b)
        const q2 = P(s1, x, b1 + 0.28, c)
        const q3 = P(s0, x, b0 + 0.28, d)
        if (flip) archB.quad(q1, q0, q3, q2, ring)
        else archB.quad(q0, q1, q2, q3, ring)
      }
    }
    // Deck top.
    deckB.color('#6f675c')
    deckB.quad(P(s0, -W, deckTop, a), P(s0, W, deckTop, b), P(s1, W, deckTop, c), P(s1, -W, deckTop, d))
    // Parapets: outer face, top, inner face.
    const pwall = deckB.color(STONE, 0.12, block * 7 + 1).clone()
    const cap = deckB.color(STONE_LIGHT, 0.08, block + 3).clone()
    for (const side of [-1, 1]) {
      const xo = side * W
      const xi = side * (W - PARAPET_T)
      const top = deckTop + PARAPET_H
      if (side < 0) {
        deckB.quad(P(s0, xo, deckTop, a), P(s1, xo, deckTop, b), P(s1, xo, top, c), P(s0, xo, top, d), pwall)
        deckB.quad(P(s1, xi, deckTop, a), P(s0, xi, deckTop, b), P(s0, xi, top, c), P(s1, xi, top, d), pwall)
      } else {
        deckB.quad(P(s1, xo, deckTop, a), P(s0, xo, deckTop, b), P(s0, xo, top, c), P(s1, xo, top, d), pwall)
        deckB.quad(P(s0, xi, deckTop, a), P(s1, xi, deckTop, b), P(s1, xi, top, c), P(s0, xi, top, d), pwall)
      }
      deckB.quad(P(s0, Math.min(xo, xi), top, a), P(s0, Math.max(xo, xi), top, b), P(s1, Math.max(xo, xi), top, c), P(s1, Math.min(xo, xi), top, d), cap)
    }
  }

  // Tapered piers from the springing line down into the ground, with a string course of brick near the top.
  for (const [k, sp] of piers.entries()) {
    const groundY = ground(sp) - 1.5
    const hgt = spring - groundY
    const topL = PIER / 2
    const topW = W
    const botL = topL + 0.07 * hgt
    const botW = topW + 0.09 * hgt
    const corners = (y: number, hl: number, hw: number) =>
      [
        P(sp - hl, -hw, y, new Vector3()),
        P(sp + hl, -hw, y, new Vector3()),
        P(sp + hl, hw, y, new Vector3()),
        P(sp - hl, hw, y, new Vector3()),
      ] as const
    const bands = Math.max(1, Math.round(hgt / 1.6))
    for (let bnd = 0; bnd < bands; bnd++) {
      const y0 = groundY + (hgt * bnd) / bands
      const y1 = groundY + (hgt * (bnd + 1)) / bands
      const t0 = bnd / bands
      const t1 = (bnd + 1) / bands
      const lo = corners(y0, botL + (topL - botL) * t0, botW + (topW - botW) * t0)
      const hi = corners(y1, botL + (topL - botL) * t1, botW + (topW - botW) * t1)
      const col = pierB.color(bnd === bands - 1 ? BRICK : STONE, 0.1, k * 31 + bnd).clone()
      for (let e = 0; e < 4; e++) {
        const n = (e + 1) % 4
        pierB.quad(lo[e]!, lo[n]!, hi[n]!, hi[e]!, col)
      }
    }
  }

  return { piers: pierB.build(), arches: archB.build(), deck: deckB.build() }
}

/** The ride's bridge: placed on the track from bridge-in to bridge-out, its piers sampled from the land. */
export function createBridge(): WorldPart {
  const { length } = bridgeLayout()
  const f = createTrackFrame()
  const at = (s: number) => frameAt(BRIDGE.u0 + s / L, f)
  const parts = bridgeParts({
    length,
    P(s, x, y, out) {
      at(s)
      // Level cross-section: horizontal right, world up.
      const rx = -f.tangent.z
      const rz = f.tangent.x
      const n = Math.hypot(rx, rz)
      return out.set(f.position.x + (rx / n) * x, f.position.y + y, f.position.z + (rz / n) * x)
    },
    ground(s) {
      at(s)
      return terrainHeight(f.position.x, f.position.z) - f.position.y
    },
  })
  const geometry = merge([parts.piers, parts.arches, parts.deck])
  const material = new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide })
  const mesh = new Mesh(geometry, material)
  mesh.name = 'nine-arch-bridge'
  return {
    object: mesh,
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
