import {
  Forge, type Surface, band, bronze, carbon, clamp, crop, ease, gasket, glass,
  glow, gold, graphite, loft, mix, optic, plane, ruby, steel, tau, wine, wrap,
} from './forge.ts'

const pi = Math.PI
const span = 1.145
const shell = loft([
  [-145, 20, 42, 63], [-139, 56, 92, 33], [-115, 85, 113, 20],
  [-85, 103, 125, 9], [-43, 115, 133, 4], [-8, 121, 137, 0],
  [29, 121, 134, -4], [54, 115, 126, -6], [83, 101, 112, -9],
  [104, 85, 95, -10], [122, 62, 68, -10], [133, 40, 44, -10],
  [139, 22, 22, -10], [142, 0.3, 0.3, -10],
], 0.16)

// The brow pinches in the middle. The bottom gasket follows the nose bridge.
const top = (t: number) => 23 + 11 * ease((t - 0.2) / 0.15) + 14 * t ** 1.5
const bottom = (t: number) => -63 - 15 * ease((t - 0.095) / 0.13)
  + 64 * clamp((t - 0.275) / 0.725) ** 1.35
const horizon = (t: number) => -12 + 19 * t * t + 11 * t ** 5

function faceplate(f: Forge) {
  // All luminous layers sample the exact same optic as the glass.
  function lens(u: number, y: number, h: number) {
    const t = Math.abs(2 * u - 1)
    const v = clamp((y - bottom(t)) / (top(t) - bottom(t)))
    return shell(span * (2 * u - 1), y, 6.5 + h + 4 * Math.sin(pi * v) * (1 - t * t))
  }
  const face: Surface = (u, v, h) => {
    const t = Math.abs(2 * u - 1)
    return lens(u, mix(bottom(t), top(t), v), h)
  }
  const seal = wrap(shell, -span - 0.04, span + 0.04,
    u => bottom(Math.abs(2 * u - 1)) - 10,
    u => top(Math.abs(2 * u - 1)) + 8, 5.6)
  f.panel(graphite, seal, 56, 6, 2.5, 7)
  f.panel(gasket, face, 56, 9, 1.2, 3.4)
  f.skin(glass, crop(face, 0.008, 0.992, 0.018, 0.982, 0.8), 54, 15)

  const light = (halfWidth: number, lift: number): Surface => (u, v, h) => {
    const a = mix(0.017, 0.983, u)
    const t = Math.abs(2 * a - 1)
    return lens(a, horizon(t) + halfWidth * (2 * v - 1) * (1 - 0.65 * t ** 6), h + lift)
  }
  f.skin(glow, light(15.4, 1.45), 46, 16, (u, v) =>
    Math.exp(-Math.abs(2 * v - 1) * 6) * ease(Math.min(u, 1 - u) * 16))
  f.skin(glow, light(3.3, 1.6), 46, 4, (_, v) => 1 - Math.abs(2 * v - 1))
  f.skin(optic, light(1.02, 1.8), 46, 2)
  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    // Narrow internal reflections echo the copper contacts in the chin lock.
    for (let i = 0; i < 3; i++) {
      const offset = 0.032 * i
      half.skin(glow, (u, v, h) => face(0.742 + offset + 0.062 * v + 0.012 * u,
        0.085 + i * 0.041 + v * 0.28, h + 1.3), 1, 5,
      (_, v) => (0.055 + i * 0.023) * Math.sin(v * pi))
    }
  }
}

function crown(f: Forge) {
  function segment(start: (v: number) => number, end: (v: number) => number, pad: number): Surface {
    return (u, v, h) => {
      const a = mix(start(v), end(v), u)
      const base = mix(start(0), end(0), u)
      const y = mix(top(Math.abs(base / span)) + 1, 142, v)
      const point = shell(a, y, (pad + h) * (1 - v ** 3))
      point[1] += (pad + h) * 0.28 * v
      return point
    }
  }
  const cut = (v: number) => 0.247 + 0.395 * v + 0.24 * v ** 2
  const outer = (v: number) => 1.18 + 0.28 * v
  f.panel(ruby, segment(v => -cut(v), cut, 11), 18, 16, 3.8, 11.5)
  // Lift the tab along the local normal so it follows the turning crown.
  const crest: Surface = (u, v, h) => {
    const a = (u * 2 - 1) * (0.134 + 0.20 * v)
    const point = shell(a, mix(81, 131, v), 11.3 - 6.1 * v + h)
    point[1] += 2.4 + 1.25 * v + h * v
    return point
  }
  f.panel(gasket, crest, 8, 9, 1.6, 6)
  f.panel(wine, crop(crest, 0.05, 0.95, 0.032, 1, 1.8), 8, 9, 1.1, 3.4)
  f.panel(bronze, crop(crest, -0.16, 1.16, 0.52, 0.635, 3.5), 6, 2, 0.9, 4.2)
  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    const sideCap = segment(v => cut(v) + 0.017, outer, 8.2)
    half.panel(ruby, sideCap, 16, 13, 2.1, 9)
    const back = wrap(shell, v => outer(v) + 0.015, pi - 0.01, 48, 142, v => 7 * (1 - v ** 3))
    half.panel(wine, back, 18, 13, 2.7, 8.2)

    const latch = half.mount(crest, 0.98, 0.605, 4.1)
    latch.panel(bronze, plane(10, 15, 2.5, 1), 2, 2, 1.4, 4)
    latch.at(0, -2, 2.6).bolt(3, gold)
    const vent: Surface = (u, v, h) => sideCap(
      0.048 + u * (0.23 + 0.13 * v), 0.119 + v * 0.187 + 0.067 * u, h + 1.1)
    half.panel(wine, vent, 6, 4, 1.1, 4)
    half.skin(gasket, crop(vent, 0.05, 0.955, 0.07, 0.93, 0.3), 5, 3)
    for (let index = 0; index < 6; index++) {
      const v = 0.108 + index * 0.139
      half.skin(steel, crop(vent, 0.088, 0.91, v, v + 0.048, 0.63), 5, 1)
    }
    const temple = half.mount(sideCap, 0.75, 0.55, 0.4)
    temple.panel(bronze, plane(14, 24, 2.2), 2, 3, 2, 6)
    temple.panel(steel, plane(9, 21, 4.1), 2, 2, 1.2, 2.4)
    temple.at(0, 6, 4.2).bolt(2.7)
    temple.at(0, -6, 4.2).bolt(2.7)
  }
}

function headset(f: Forge) {
  const drum = f.at(119, -3, -10, 0, pi / 2)
  drum.wheel(gasket, [[50, -16], [51, 2], [47, 6], [0.1, 6]], 36)
  drum.wheel(bronze, [[47, 3], [47, 7], [45, 9], [40, 9]], 40)
  drum.wheel(graphite, [[42, 6], [42, 12], [40, 14], [32, 14]], 36)
  drum.wheel(steel, [[34, 12], [34, 15], [32, 17], [27, 17]], 36)
  drum.wheel(wine, [[29, 14], [28, 19], [24, 21], [0.1, 21]], 36)
  drum.wheel(bronze, [[18, 20], [18, 22], [16, 23], [11, 23]], 30)
  drum.wheel(graphite, [[13, 21], [12, 24], [10, 25], [0.1, 25]], 22)
  drum.at(0, 0, 25).bolt(5.4)
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12
    const plate = drum.at(36.6 * Math.cos(a), 36.6 * Math.sin(a), 14.5, 0, 0, a)
    if (i % 3 === 0) plate.bolt(2.9, bronze)
    else plate.skin(gasket, plane(3.5, 8.3), 1, 1)
  }

  const jaw = wrap(shell, 0.43, 1.32,
    u => -123 + u * 59, u => bottom((0.43 + 0.89 * u) / span) - 10, 11)
  f.panel(wine, jaw, 13, 5, 2.8, 12)
  f.panel(ruby, crop(jaw, 0.005, 0.98, 0.46, 0.99, 3.7), 13, 3, 2, 5.5)
  const pin = f.mount(jaw, 0.77, 0.32, 2)
  pin.wheel(gasket, [[17, -6], [17, 3], [14, 6], [0.1, 6]])
  pin.wheel(steel, [[14, 5], [14, 7], [12, 8], [9, 8]])
  pin.at(0, 0, 7).bolt(7.5, graphite)

  const hinge = f.mount(jaw, 0.13, 0.57, 4)
  hinge.panel(bronze, plane(17, 24, 3.5, 0, -7), 2, 3, 1.9, 7)
  hinge.at(0, -1, 3.5).bolt(5, steel)

  const rear = wrap(shell, 1.23, pi - 0.012, u => -70 - u * 17, 45, 6)
  f.panel(ruby, rear, 15, 8, 3, 7.5)
  f.panel(graphite, crop(rear, 0.42, 0.99, 0.41, 0.68, 3.2), 8, 2, 1.6, 6)
  for (let i = 0; i < 6; i++) {
    const u = 0.51 + i * 0.078
    f.skin(gasket, crop(rear, u, u + 0.044, 0.46, 0.63, 4.2), 2, 2)
  }
  f.panel(wine, wrap(shell, 1.31, pi - 0.02, -117, u => -73 - u * 17, 5), 12, 4, 2, 7)
}

function respirator(f: Forge) {
  const mask = wrap(shell, v => -0.56 + 0.135 * v, v => 0.56 - 0.135 * v,
    u => -142 + 20 * Math.abs(u * 2 - 1), u => bottom(Math.abs(u * 2 - 1) * 0.375) - 11, 10)
  f.panel(steel, mask, 22, 6, 2.2, 13)
  const port = wrap(shell, v => -0.158 + 0.033 * v, v => 0.158 - 0.033 * v, -135, -91, 13)
  f.panel(graphite, port, 7, 5, 1.7, 5.2)
  f.skin(gasket, crop(port, 0.075, 0.925, 0.05, 0.95, 1), 6, 3)
  for (let i = 0; i < 7; i++) {
    const v = 0.089 + i * 0.121
    f.skin(steel, crop(port, 0.104, 0.896, v, v + 0.033, 1.52), 5, 1)
  }
  f.panel(graphite, crop(port, 0.417, 0.583, 0.064, 0.936, 2.6), 2, 4, 0.62, 3.4)
  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    const inlet = wrap(shell, v => 0.247 - v * 0.039, v => 0.478 - v * 0.025,
      u => -129 + 11 * u, u => -112 + 17 * u, 14.7)
    half.panel(graphite, inlet, 5, 3, 1.25, 6)
    half.skin(gasket, crop(inlet, 0.1, 0.91, 0.13, 0.86, 0.72), 4, 2)
    for (let i = 0; i < 4; i++) {
      const u = 0.17 + 0.18 * i
      half.skin(steel, crop(inlet, u, u + 0.067, 0.16, 0.82, 1.2), 1, 2)
    }
    half.mount(mask, 0.612, 0.83, 1).bolt(1.8)
  }
}

export function makeHelmet(f: Forge) {
  band(f, carbon, shell, -145, 142, 0, 48, 18)
  crown(f)
  faceplate(f)
  respirator(f)
  headset(f)
  headset(f.mirror(-1))
}
