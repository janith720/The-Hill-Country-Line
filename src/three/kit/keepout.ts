/**
 * Circles on the ground (x, z, radius) that plants and houses keep out of: station yards, houses, figures and the
 * sightlines of the authored camera shots. A coarse hash grid keeps the lookups cheap.
 */
const CELL = 16

export class KeepOut {
  private cells = new Map<number, number[]>()

  private key(cx: number, cz: number) {
    return (cx + 4096) * 8192 + (cz + 4096)
  }

  add(x: number, z: number, r: number) {
    const x0 = Math.floor((x - r) / CELL)
    const x1 = Math.floor((x + r) / CELL)
    const z0 = Math.floor((z - r) / CELL)
    const z1 = Math.floor((z + r) / CELL)
    for (let cz = z0; cz <= z1; cz++) {
      for (let cx = x0; cx <= x1; cx++) {
        const k = this.key(cx, cz)
        let list = this.cells.get(k)
        if (!list) this.cells.set(k, (list = []))
        list.push(x, z, r)
      }
    }
  }

  /** True if (x, z), grown by `pad`, is outside every circle. */
  clear(x: number, z: number, pad = 0): boolean {
    const list = this.cells.get(this.key(Math.floor(x / CELL), Math.floor(z / CELL)))
    if (!list) return true
    for (let i = 0; i < list.length; i += 3) {
      const dx = list[i]! - x
      const dz = list[i + 1]! - z
      const r = list[i + 2]! + pad
      if (dx * dx + dz * dz < r * r) return false
    }
    return true
  }
}
