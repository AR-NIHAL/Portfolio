import { DataTexture, LinearFilter, Sprite, SpriteMaterial, type Scene } from 'three'
import { randomSource } from './atmosphere'
import { curve, mix, type Composition } from './timeline'

/** A small tile of softly folded turbulence. Generate once, then let the GPU
 * interpolate it as translucent, depth-tested layers move past the camera. */
function mistTexture() {
  const random = randomSource(44117)
  const grid = Float32Array.from({ length: 4096 }, () => random())
  const at = (x: number, y: number) => grid[(x & 63) + (y & 63) * 64]
  function noise(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y)
    const a = curve(0, 1, x - i), b = curve(0, 1, y - j)
    return mix(mix(at(i,j), at(i+1,j), a), mix(at(i,j+1), at(i+1,j+1), a), b)
  }
  const w = 192, h = 128
  const pixels = new Uint8Array(w * h * 4)
  pixels.fill(255)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w - 0.5, v = j / h - 0.5
    const x = u * 6 + 1.7 * noise(u * 3, v * 2)
    const y = v * 4 + 1.3 * noise(3 + u * 4, v * 5)
    const cloud = noise(x,y) * 0.51 + noise(2*x,2*y) * 0.28 +
      noise(4*x,4*y) * 0.14 + noise(8*x,8*y) * 0.07
    const edge = 1 - curve(0.01, 0.247, u*u + v*v)
    pixels[(j*w+i)*4+3] = 255 * edge * curve(0.22, 0.83, cloud)
  }
  const map = new DataTexture(pixels, w, h)
  map.minFilter = map.magFilter = LinearFilter
  map.needsUpdate = true
  return map
}

export function makeMist(scene: Scene) {
  const map = mistTexture()
  const layers = [0xb28866, 0x617b96, 0x91b4cc, 0xc0dae0, 0x627680].map(color => {
    const sprite = new Sprite(new SpriteMaterial({ color, map, depthWrite: false, toneMapped: false }))
    scene.add(sprite)
    return sprite
  })

  function update(view: Composition, time: number, orbit: number) {
    const { progress: p, wide } = view
    const sin = Math.sin(orbit), cos = Math.cos(orbit)
    const drift = Math.sin(time * 0.31 + p * 1.8)
    const orbitFog = (1 - wide) * (1 - curve(1.52, 1.8, p))
    const ground = wide * curve(1.47, 1.9, p) * (1 - curve(2.12, 2.32, p))
    function place(i: number, x: number, y: number, depth: number, w: number, h: number, opacity: number, angle: number) {
      const layer = layers[i]
      layer.visible = opacity > 0.005
      if (!layer.visible) return
      layer.position.set(x*cos + depth*sin, y, depth*cos - x*sin)
      layer.scale.set(w,h,1)
      layer.material.rotation = angle
      layer.material.opacity = opacity
    }
    // A soft backlight keeps the silhouette visible between the two dark portraits.
    place(0, 0.245 + drift * 0.046, 1.87 + drift * 0.036, -0.31, 0.84, 0.32, orbitFog * 0.2, 1.05 - p * 0.27)
    place(1, -0.19 + drift * 0.04, 1.74, -0.26, 0.97, 0.36, orbitFog * 0.165, -0.54)
    // The high bank passes behind the knees. Two nearer layers cross the boots.
    place(2, -0.38 - drift * 0.18, 0.46, -0.33, 2.74, 0.78, ground * 0.49, -0.09)
    place(3, 0.18 + drift * 0.19, 0.18, 0.37, 1.98, 0.425, ground * 0.47, 0.068)
    place(4, -0.13 - drift * 0.14, 0.038, 0.53, 1.47, 0.23, ground * 0.63, -0.047)
  }
  return { update, dispose() {
    for (const layer of layers) { layer.removeFromParent(); layer.material.dispose() }
    map.dispose()
  } }
}
