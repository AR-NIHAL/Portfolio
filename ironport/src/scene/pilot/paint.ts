import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'

/** A repeatable 22 cm square sample of worn paint. R = relief, G = roughness,
 * B = metallic coverage. Mipmaps keep the grain from flickering at a distance. */
export function wornPaint() {
  const size = 512
  const data = new Uint8ClampedArray(size * size * 4)
  let seed = 26544
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let i = 0; i < data.length; i += 4) {
    const grain = random() - 0.5
    data[i] = 136 + 79 * grain
    data[i + 1] = 161 + grain * 69 + (random() - 0.5) * 23
    data[i + 2] = 222 + 45 * grain
    data[i + 3] = 255
  }
  // Several broad, softly mottled polishing passes.
  for (const step of [4, 12, 32]) {
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const delta = (random() - 0.5) * 30
        for (let i = -step; i <= step; i++) {
          for (let j = -step; j <= step; j++) {
            const index = ((x + i) & (size - 1)) + ((y + j) & (size - 1)) * size
            data[index * 4 + 1] += delta * (1 - Math.abs(i / step)) * (1 - Math.abs(j / step))
          }
        }
      }
    }
  }

  // Most scratches are tiny. A small number of them run across a whole panel.
  for (let i = 0; i < 600; i++) {
    const stroke = 2 + 115 * random() ** 11
    const angle = Math.PI * 2 * random()
    const startX = random() * size
    const startY = random() * size
    const strength = 0.15 + random() * 0.85
    for (let d = 0; d < stroke; d++) {
      const x = Math.floor(startX + Math.cos(angle) * d) & (size - 1)
      const y = Math.floor(startY + Math.sin(angle) * d) & (size - 1)
      const p = (y * size + x) * 4
      const wear = Math.sin(Math.PI * d / stroke) * strength * (0.6 + random() * 0.6)
      data[p] -= 150 * wear
      data[p + 1] += 122 * wear
      data[p + 2] -= 180 * wear
    }
  }
  const texture = new DataTexture(new Uint8Array(data.buffer), size, size)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}
