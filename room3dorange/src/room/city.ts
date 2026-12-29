import * as THREE from 'three'

// The glass measures 4.8 × 4.46 room units. Keep the brightest skyline features
// between its mullions, at x = 400 and 800 in these drawing coordinates.
export function skyline(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  const width = canvas.width = 1200
  const height = canvas.height = 1115
  const ctx = canvas.getContext('2d', { alpha: false })!
  let seed = 211769
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const range = (min: number, max: number) => min + (max - min) * random()
  function box(x: number, y: number, w: number, h: number, paint: string | CanvasGradient) {
    ctx.fillStyle = paint
    ctx.fillRect(x, y, w, h)
  }
  function disc(x: number, y: number, r: number, paint: string | CanvasGradient) {
    ctx.fillStyle = paint
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  function glow(x: number, y: number, r: number, color: string, alpha: number) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, color)
    light.addColorStop(0.3, color + '65')
    light.addColorStop(1, color + '00')
    ctx.globalAlpha = alpha
    box(x - r, y - r, 2 * r, 2 * r, light)
    ctx.globalAlpha = 1
  }
  function lamp(x: number, y: number, r: number, color: string) {
    glow(x, y, r * 7, color, 0.32)
    disc(x, y, r, color)
  }

  const sky = ctx.createLinearGradient(0, 0, 0, 659)
  sky.addColorStop(0, '#040d19')
  sky.addColorStop(0.39, '#0c2941')
  sky.addColorStop(0.69, '#20516b')
  sky.addColorStop(0.9, '#427b8b')
  sky.addColorStop(1, '#608a91')
  box(0, 0, width, height, sky)
  const moonX = 585
  const moonY = 296
  glow(moonX, moonY, 370, '#6bc3ff', 0.32)
  glow(moonX, moonY, 136, '#82dafa', 0.52)

  // Stretch several octaves of value noise into thin banks of drifting cloud.
  // A small image keeps the work independent of display pixel density.
  const lattice = Float32Array.from({ length: 4096 }, () => random())
  function noise(x: number, y: number) {
    const u = Math.floor(x)
    const v = Math.floor(y)
    const fx = x - u
    const fy = y - v
    const a = fx * fx * (3 - 2 * fx)
    const b = fy * fy * (3 - 2 * fy)
    const row = (i: number) => lattice[(i * 64 + u) & 4095]! * (1 - a)
      + lattice[(i * 64 + u + 1) & 4095]! * a
    return row(v) * (1 - b) + row(v + 1) * b
  }
  const cloud = document.createElement('canvas')
  cloud.width = 300
  cloud.height = 161
  const cloudCtx = cloud.getContext('2d')!
  const haze = cloudCtx.createImageData(cloud.width, cloud.height)
  for (let j = 0; j < cloud.height; j++) {
    for (let i = 0; i < cloud.width; i++) {
      const x = i / 78
      const y = j / 17 + x * 0.37 + noise(x, j / 27) * 0.46
      const n = 0.47 * noise(x, y) + 0.28 * noise(x * 2, y * 2)
        + 0.16 * noise(x * 5, y * 4) + 0.09 * noise(x * 11, y * 9) - 0.5
      const pos = (j * cloud.width + i) * 4
      haze.data[pos] = n > 0 ? 111 : 5
      haze.data[pos + 1] = n > 0 ? 154 : 16
      haze.data[pos + 2] = n > 0 ? 179 : 27
      haze.data[pos + 3] = Math.abs(n) * (n > 0 ? 100 : 170)
    }
  }
  cloudCtx.putImageData(haze, 0, 0)
  ctx.drawImage(cloud, 0, 0, width, 644)

  // A blue earthlit rim with a curved terminator and a little surface detail.
  ctx.save()
  ctx.translate(moonX, moonY)
  ctx.rotate(-0.52)
  const radius = 45
  disc(0, 0, radius, '#315878')
  ctx.beginPath()
  ctx.arc(0, 0, radius, -Math.PI / 2, Math.PI / 2)
  ctx.ellipse(0, 0, radius * 0.44, radius, 0, Math.PI / 2, 1.5 * Math.PI)
  ctx.clip()
  const light = ctx.createLinearGradient(-22, 0, 40, 0)
  light.addColorStop(0, '#93c6df')
  light.addColorStop(0.32, '#d4f3ff')
  light.addColorStop(1, '#f1fdff')
  disc(0, 0, radius, light)
  for (let i = 0; i < 120; i++) {
    const x = range(-19, 36)
    const y = range(-39, 35)
    if (noise(x / 13, y / 17) > 0.42) disc(x, y, range(0.6, 6.3), '#3659780e')
  }
  ctx.restore()
  glow(moonX, moonY, 79, '#cceeff', 0.16)

  // Low contrast, distant concrete apartment blocks along the humid horizon.
  for (let x = -5; x < width;) {
    const w = range(9, 36)
    const y = 522 + 48 * noise(x / 125, 2) + range(-38, 36)
    box(x, y, w, 680 - y, random() < 0.5 ? '#2e596d' : '#345e70')
    box(x + 2, y - range(2, 10), w * 0.4, 11, '#315c6f')
    for (let i = 0; i < 18; i++) {
      box(x + range(1, w - 1), y + range(4, 95), range(0.8, 3.2), 1.5,
        random() < 0.58 ? '#ffcd9382' : '#9cecff7f')
    }
    x += w - 0.4
  }
  const mist = ctx.createLinearGradient(0, 480, 0, 635)
  mist.addColorStop(0, '#71c6d200')
  mist.addColorStop(1, '#71c6d277')
  box(0, 480, width, 155, mist)

  // Each depth band has its own aerial perspective and apparent floor height.
  function tower(x: number, roof: number, w: number, base: number, depth: 0 | 1 | 2, glass = false) {
    const floor = [6, 10, 16][depth]! * range(0.9, 1.15)
    const shade = ['#142f40', '#0b1c27', '#050e15'][depth]!
    const facade = ctx.createLinearGradient(0, roof, 0, base)
    facade.addColorStop(0, ['#284d5f', '#173649', '#102431'][depth]!)
    facade.addColorStop(1, shade)
    const side = w * range(0.18, 0.36)
    const face = x < moonX ? x + side : x
    const edge = x < moonX ? x : x + w - side
    const columns = Math.max(2, Math.round((w - side) / (floor * (glass ? 0.6 : 1.1))))
    const spacing = (w - side) / columns
    box(x, roof, w, base - roof, shade)
    box(face, roof, w - side, base - roof, facade)
    box(x, roof, w, 1, '#8bc4d352')
    for (let i = 0; i < columns; i++) {
      box(face + i * spacing, roof, spacing * 0.18, base - roof, '#07121d57')
    }
    for (let y = roof + floor * 0.52; y < base - floor; y += floor) {
      const occupied = glass && random() < 0.2
      const warm = random() < (glass ? 0.49 : 0.67)
      box(face, y - 1, w - side, 1, '#06152366')
      if (random() < 0.34) box(edge + 2, y, side * 0.35, floor * 0.49, '#85cfe259')
      for (let i = 0; i < columns; i++) {
        if (random() > (occupied ? 0.82 : 0.23)) continue
        const wx = face + i * spacing + 1
        const wy = y + range(0, 1)
        const tint = (random() < 0.8 ? warm : !warm) ? '#ffbc71' : '#8bd9ef'
        ctx.globalAlpha = range(0.17, 0.88)
        box(wx, wy, spacing * (glass ? 0.78 : 0.58), floor * range(0.26, 0.57), tint)
        ctx.globalAlpha = 1
        if (random() < 0.07) glow(wx, wy, floor * 1.6, tint, 0.28)
      }
    }

    // Mechanical penthouses, rooftop tanks and aviation beacons.
    box(x + w * 0.12, roof - floor * 0.63, w * 0.5, floor * 0.63, shade)
    if (glass) {
      box(x + w * 0.2, roof - floor * 1.45, w * 0.26, floor * 0.87, shade)
      box(face, roof + 2, w - side, 1.9, '#94ddf1c2')
      box(face + w - side - 2, roof + 2, 1.4, (base - roof) * 0.65, '#70bcd69a')
    } else {
      box(x + w * 0.71, roof - floor, floor * 0.9, floor, shade)
      box(x + w * 0.68, roof - floor, floor * 1.15, 1.8, '#162b39')
    }
    if (glass || random() < 0.19) {
      const tip = roof - floor * range(2.5, 5.4)
      const mast = x + w * 0.36
      box(mast, tip, 1.3, roof - tip, shade)
      box(mast - 2, tip + 8, 5, 1.2, shade)
      lamp(mast, tip, range(1, 1.8), '#ff8a58')
    }
  }

  box(0, 640, width, height - 640, '#0b1e29')
  for (let x = -30; x < width;) {
    const w = range(28, 68)
    tower(x, range(526, 606), w, 718, 0)
    x += w - 1
  }
  // Staggered commercial towers frame the lower-rise central district.
  tower(41, 459, 102, 740, 1)
  tower(191, 373, 87, 733, 1, true)
  tower(261, 438, 59, 723, 1)
  tower(419, 469, 65, 715, 1, true)
  tower(680, 491, 72, 726, 1)
  tower(824, 448, 108, 728, 1)
  tower(941, 387, 92, 750, 1, true)
  tower(1050, 471, 68, 714, 1)
  for (let x = -40; x < width;) {
    const w = range(40, 97)
    tower(x, range(569, 664), w, 794, 1)
    x += w - range(0, 7)
  }

  // The pools of light follow a road that widens toward the viewer.
  for (let i = 0; i < 290; i++) {
    const t = random()
    const x = 582 + Math.sin(t * 5) * t * 96 + range(-1, 1) * (25 + t * 88)
    const y = 697 + t * (height - 697)
    lamp(x, y, range(0.6, 1.5) + t * 2, random() < 0.74 ? '#ffad58' : '#9edff5')
  }
  for (let x = -50; x < width;) {
    const w = range(80, 144)
    const gap = Math.abs(x + w / 2 - 605)
    if (gap > 130) tower(x, range(744, 940) - gap * 0.29, w, height, 2)
    x += w - 6
  }

  const falloff = ctx.createLinearGradient(0, 645, 0, height)
  falloff.addColorStop(0, '#030c1200')
  falloff.addColorStop(1, '#030b12d9')
  box(0, 645, width, height - 645, falloff)
  glow(75, 855, 420, '#db7024', 0.13)
  glow(1140, 620, 315, '#4cbadc', 0.1)

  // Tiny refractions on the inside-facing glass. Keep them just out of focus.
  for (let i = 0; i < 224; i++) {
    const x = random() * width
    const y = random() * height
    const r = 0.45 + random() ** 4 * 3.1
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(0.14)
    ctx.scale(1, range(1, 1.7))
    if (r > 2.8) box(-0.45, -range(4, 18), 0.9, 8, '#c8f6ff12')
    disc(0, 0, r, '#010c1a4d')
    disc(0, r * 0.44, r * 0.67, '#a6deef36')
    disc(-r * 0.36, -r * 0.51, r * 0.25, '#ecffff75')
    ctx.restore()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
