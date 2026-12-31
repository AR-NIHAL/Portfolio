import { WebGLRenderer, PMREMGenerator, DataUtils } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/**
 * Bake monochrome HDR studio illumination. Caching this once saves visitors a
 * 256 sample GGX convolution on every page load and every model inspection.
 */
export function generate() {
  const renderer = new WebGLRenderer()
  const gl = renderer.getContext()
  const generator = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const cube = generator.fromScene(room, 0.03)
  const brightness = []
  let max = 0
  let min = 1e6
  const levels = cube.texture.mipmaps.map(mip => mip.width)
  for (const [level, size] of levels.entries()) {
    for (let face = 0; face < 6; face++) {
      // WebGL render targets and cube files use opposite X conventions.
      renderer.setRenderTarget(cube, face < 2 ? 1 - face : face, level)
      const type = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE)
      if (type !== gl.HALF_FLOAT && type !== gl.FLOAT) throw Error('Expected HDR color buffer')
      const data = type === gl.FLOAT ? new Float32Array(size * size * 4) : new Uint16Array(size * size * 4)
      gl.readPixels(0, 0, size, size, gl.RGBA, type, data)
      if (gl.getError()) throw Error('Unable to read reflection pixels')
      for (let y = 0; y < size; y++) for (let x = size - 1; x >= 0; x--) {
        const i = 4 * (y * size + x)
        if (data[i] !== data[i + 1] || data[i] !== data[i + 2]) throw Error('Expected monochrome light')
        const v = type === gl.FLOAT ? data[i] : DataUtils.fromHalfFloat(data[i])
        max = Math.max(v, max)
        min = Math.min(v, min)
        brightness.push(v)
      }
    }
  }
  renderer.setRenderTarget(null)
  cube.dispose()
  generator.dispose()
  room.dispose()
  renderer.dispose()
  return { brightness, levels, min, max }
}
