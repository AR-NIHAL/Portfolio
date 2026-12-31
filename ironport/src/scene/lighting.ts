import { CompressedCubeTexture, DataUtils, HalfFloatType, LinearSRGBColorSpace } from 'three'
import { unzlibSync } from 'fflate'
import encoded from './studio.b64?raw'

// A single HDR cube, with all six prefiltered roughness levels. Data is
// monochrome and stored in logarithmic form to preserve the bright highlights.
// See scripts/bake.mjs for the matching encoder and face order.
function readFaces() {
  const raw = atob(encoded)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  const light = unzlibSync(bytes)
  const lut = Uint16Array.from({ length: 256 }, (_, i) => DataUtils.toHalfFloat(2 ** (i * 14 / 255 - 6) - 1 / 64))
  type Level = { width: number, height: number, data: Uint16Array }
  const faces = Array.from({ length: 6 }, () => ({ width: 256, height: 256, mipmaps: [] as Level[] }))
  let pixel = 0
  for (let size = 256; size >= 8; size >>= 1) {
    for (const face of faces) {
      const data = new Uint16Array(size * size * 4)
      for (let i = 0; i < data.length; i += 4) {
        data[i] = data[i + 1] = data[i + 2] = lut[light[pixel++]]
        data[i + 3] = 0x3c00 // Half precision 1.0
      }
      face.mipmaps.push({ width: size, height: size, data })
    }
  }
  if (pixel !== light.length) throw new Error('Invalid studio lighting file')
  return faces
}

let shared: ReturnType<typeof readFaces> | undefined
export function studioLighting() {
  shared ??= readFaces()
  // CompressedCubeTexture accepts precomputed levels including level zero.
  // Its default RGBA format allows a direct upload without a GPU-specific codec.
  const texture = new CompressedCubeTexture(shared, undefined, HalfFloatType)
  texture.isPMREMTexture = true
  texture.colorSpace = LinearSRGBColorSpace
  texture.needsUpdate = true
  return texture
}
