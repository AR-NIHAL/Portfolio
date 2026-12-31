import {
  Forge, type Surface, band, bronze, carbon, crop, dome, gasket, gold,
  graphite, loft, mix, plane, ruby, steel, wine, wrap,
} from './forge.ts'

const pi = Math.PI

// Model the right side; the other arm mirrors the geometry, not the bone scale.
const shoulder = loft([
  [-238, 58, 64], [-163, 68, 74], [-95, 80, 81], [-55, 88, 91], [0, 94, 100],
  [38, 90, 95], [71, 77, 82], [90, 58, 63], [101, 36, 39], [107, 4, 5],
], 0.17)

function pauldron(f: Forge) {
  band(f, carbon, shoulder, -204, 107, -6, 22, 12)
  const pad: Surface = (u, v, h) => {
    const sweep = Math.sin(u * pi)
    const angle = mix(-0.296 - 0.392 * v, pi + 0.244 + 0.478 * v, u)
    const y = mix(17 - 77 * sweep, 106, v)
    const point = shoulder(angle, y, (14.7 + h) * (1 - v ** 2))
    point[1] += (9 + h) * v
    return point
  }
  f.panel(wine, crop(pad, 0, 1, 0.002, 0.161), 21, 2, 3.3, 19)
  for (let i = 0; i < 3; i++) {
    const a = [0, 0.351, 0.655, 1]
    f.panel(ruby, crop(pad, a[i] + 0.003, a[i + 1] - 0.003, 0.168, 1), 9, 9, 3.7, 17)
  }
  // A reinforced swivel covers the junction of the three moving shells.
  dome(f.at(0, 92, 0), wine, 47, 21, 49, 16)
  const swivel = f.at(0, 112, 0, -pi / 2)
  swivel.wheel(graphite, [[24, -7], [22, 1], [18, 4], [0.1, 4]], 18)
  swivel.at(0, 0, 4).bolt(9, bronze)
  const outer = wrap(shoulder, v => 0.404 - v * 0.19, pi - 0.244,
    u => -54 - 70 * Math.sin(pi * u), u => 12 - 61 * Math.sin(pi * u), 10)
  f.panel(wine, outer, 14, 5, 4.9, 15)
  f.panel(ruby, crop(outer, 0.07, 0.87, 0.216, 0.831, 3.8), 12, 3, 2.8, 5)
  const catchPlate = f.at(10, -4, 92, 0, 0.32, 0.55)
  catchPlate.panel(graphite, plane(24, 57, 4), 2, 3, 3.4, 12)
  catchPlate.panel(bronze, plane(13, 42, 8), 2, 3, 2.1, 8)
  catchPlate.at(0, -14, 8.4).bolt(3.8, gold)
}

const upper = loft([
  [-374, 23, 37, 1], [-330, 55, 58, 1], [-279, 53, 57], [-214, 63, 72, 4],
  [-154, 66, 78, 4], [-97, 67, 72, 2], [-29, 61, 63],
], 0.21)

export function makeUpperArm(f: Forge) {
  band(f, carbon, upper, -370, -30, -2, 18, 10)
  pauldron(f)
  for (let i = 0; i < 5; i++) {
    band(f, gasket, upper, -323 + 11.6 * i, -315 + 11.6 * i, 2, 15, 1)
  }
  for (let i = 0; i < 5; i++) {
    const a = -0.72 + 0.239 * i
    f.panel(gasket, wrap(shoulder, v => a - v * 0.472, v => a - v * 0.472 + 0.191,
      -179, 46, -2), 2, 7, 2.2, 7)
  }
  const strap = wrap(upper, -1.08, 1.094, u => -227 + 46 * u, u => -183 + 48 * u, 6)
  f.panel(wine, strap, 11, 3, 2.9, 10)
  const shield = wrap(upper, v => 0.912 - v * 0.658, v => 2.47 + v * 0.405,
    u => -279 + Math.abs(u - 0.5) * 117, u => -92 + 42 * u - 24 * Math.sin(u * pi), 12)
  f.panel(graphite, shield, 12, 5, 5, 16)
  f.panel(wine, crop(shield, 0.184, 0.798, 0.116, 0.645, 4.8), 7, 3, 3.2, 8)
  f.panel(steel, crop(shield, 0.112, 0.182, 0.131, 0.939, 5.6), 2, 4, 1.7, 7)
  f.panel(steel, crop(shield, 0.80, 0.875, 0.138, 0.932, 5.6), 2, 4, 1.7, 7)
  const lock = f.mount(shield, 0.471, 0.778, 2)
  lock.panel(bronze, plane(31, 16, 3), 3, 2, 2, 7)
  for (const sign of [-1, 1]) lock.at(sign * 8, 0, 3).bolt(3.3)
  f.panel(carbon, wrap(upper, 2.29, 4.224, -261, -99, 4), 9, 4, 4, 11)
  f.panel(graphite, wrap(upper, 2.68, 3.541, -252, -106, 9), 6, 5, 2.9, 9)
}

const forearm = loft([
  [-312, 32, 34], [-282, 39, 43], [-234, 45, 48], [-167, 55, 61],
  [-95, 67, 72, -3], [-49, 62, 67], [0, 56, 60], [39, 43, 45],
], 0.24)

function elbow(f: Forge) {
  dome(f.at(0, 1, -4), gasket, 56, 59, 58)
  const pivot = f.at(55, 2, -8, 0, pi / 2)
  pivot.wheel(steel, [[33, -12], [33, 1], [27, 6], [0.1, 6]], 20)
  pivot.wheel(graphite, [[24, 4], [21, 9], [0.1, 9]], 20)
  pivot.at(0, 0, 9).bolt(11, bronze)
  f.panel(graphite, wrap(forearm, 1.89, 4.36, -57, u => 13 + 25 * Math.sin(u * pi), 9),
    12, 4, 4.6, 14)
  f.panel(wine, wrap(forearm, 2.47, 3.8, -41, u => 21 + 7 * Math.sin(u * pi), 11.7),
    8, 4, 3.7, 5)
}

function gauntlet(f: Forge) {
  band(f, carbon, forearm, -312, 12, 0, 18, 8)
  const cuff = wrap(forearm, -1.24, 3.36,
    u => -260 + Math.sin(u * pi) * 23, u => -113 + 72 * Math.sin(u * pi), 7)
  f.panel(graphite, cuff, 20, 5, 3.7, 12)
  f.panel(wine, crop(cuff, 0.064, 0.431, 0.033, 0.942, 4.7), 9, 4, 3.4, 8)
  const crest = wrap(forearm, v => 0.35 - v * 0.316, v => 2.421 + v * 0.224,
    u => -228 - Math.sin(pi * u) * 22, u => -93 + 43 * Math.sin(pi * u), v => 15 + v * 8)
  f.panel(ruby, crest, 12, 6, 4.3, 14)
  const flap = wrap(forearm, v => 0.463 - v * 0.227, 2.512,
    u => -154 - 14 * Math.sin(pi * u), u => -82 + 43 * Math.sin(pi * u), v => 25 + v * 4)
  f.panel(wine, flap, 12, 4, 3.8, 11)
  f.panel(ruby, crop(flap, 0.034, 0.944, 0.12, 0.83, 2.4), 12, 3, 2.1, 4)
  const spine = f.mount(crest, 0.53, 0.225, 1)
  spine.panel(graphite, plane(37, 57, 4.7, 10), 3, 3, 3.3, 12)
  for (let i = -1; i <= 1; i++) {
    spine.at(0, i * 12, 5.3).panel(i === 1 ? bronze : gasket, plane(21, 6.5), 2, 1, 0.7, 1)
  }
  band(f, graphite, forearm, -284, -258, 4.8, 16, 2)
  band(f, bronze, forearm, -271, -267, 6.7, 16, 1)
  f.panel(graphite, wrap(forearm, 2.601, 4.74, -243, -66, 10), 9, 6, 3.5, 13)
  for (let i = 0; i < 4; i++) {
    const y = -202 + i * 27
    f.panel(steel, wrap(forearm, 3.057, 4.108, y, y + 17, 14), 6, 1, 2.2, 6)
  }
}

const finger = loft([
  [-40, 4, 5], [-34, 10, 11], [-9, 10.8, 11.4], [0, 9, 9.4], [5, 2, 3],
], 0.17)

function digit(mount: Forge) {
  band(mount, carbon, finger, -39, 5, 0, 8, 4)
  mount.panel(graphite, wrap(finger, 0.484, 2.64, -29, -4, 2.4), 4, 2, 1.6, 4)
}

function glove(f: Forge) {
  const palm = loft([[-102, 12, 36], [-85, 27, 49], [-40, 28, 48], [7, 32, 37]], 0.54)
  band(f, gasket, palm, -99, 7, 0, 13, 5)
  for (let i = 0; i < 4; i++) {
    const offset = [5, 0, 4, 12][i]
    const knuckle = f.at(8, -86 + offset, 35 - 23 * i, 0, 0, -0.22)
    digit(knuckle)
    const middle = knuckle.at(0, -31, 0, 0, 0, -0.71)
    digit(middle)
    digit(middle.at(0, -30 + offset * 0.42, 0, 0, 0, -0.78))
    dome(f.at(24, -84 + offset, 34 - 22.7 * i), steel, 11, 13, 10, 8)
  }
  const thumb = f.at(-17, -29, 37, -0.6, 0, -0.26)
  dome(thumb.at(0, -19, 0), carbon, 15, 27, 16, 10)
  const hinge = thumb.at(0, -34, 0, 0.76, 0, -0.43)
  digit(hinge)
  digit(hinge.at(0, -30, 0, 0.91, 0, -0.339))
  const dorsal = wrap(palm, 0.471, 2.785, u => -73 + 11 * u, -10, 7.1)
  f.panel(wine, dorsal, 7, 4, 2.1, 9)
  f.panel(ruby, crop(dorsal, 0.08, 0.92, 0.14, 0.947, 3.6), 7, 3, 2.1, 5)
  f.mount(dorsal, 0.208, 0.717, 4).bolt(3)
  f.mount(dorsal, 0.79, 0.717, 4).bolt(3)
}

export function makeForearm(f: Forge) {
  elbow(f)
  gauntlet(f)
  glove(f.at(0, -286, 0, 0.024, -0.11, -0.044))
}
