/**
 * Whether this browser can make a WebGL context, checked once per document (PROMPT.md §7 Loading and fallback). The
 * probe context is released at once, so it never counts as a second live context. Client only.
 */
let cached: boolean | null = null

export function hasWebGL(): boolean {
  if (cached !== null) return cached
  try {
    const canvas = document.createElement('canvas')
    const ctx = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null
    cached = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    cached = false
  }
  return cached
}
