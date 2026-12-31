import {
  Forge, band, bronze, carbon, crop, dome, gasket, graphite,
  loft, plane, ruby, steel, wine, wrap,
} from './forge.ts'

const pi = Math.PI
const hips = loft([
  [879, 40, 50], [919, 125, 89], [979, 171, 112], [1034, 173, 104],
  [1123, 150, 93], [1180, 149, 94],
], 0.45)

function harness(f: Forge) {
  band(f, carbon, hips, 879, 1180, 0, 24, 7)
  band(f, gasket, hips, 1051, 1142, 9, 24, 3)
  for (let i = 0; i < 3; i++) band(f, graphite, hips, 1144 + 12 * i, 1151 + 12 * i, 5, 21, 1)
  f.panel(graphite, wrap(hips, -0.49, 0.49, 1054, 1144, 24), 10, 4, 5, 24)
  const buckle = f.at(0, 1098, 129, -0.139)
  buckle.panel(steel, plane(103, 62, 9, 17), 5, 3, 4.7, 17)
  buckle.panel(gasket, plane(76, 35, 12, 10), 4, 2, 2.5, 6)
  buckle.panel(bronze, plane(53, 22, 14), 3, 2, 2.2, 5)
  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    half.at(49, 1099, 138).bolt(5, graphite)
    const lower = wrap(hips, 0.012, v => 0.51 + v * 0.173,
      u => 896 + 62 * u, u => 1044 + u * 9, 14)
    half.panel(graphite, lower, 6, 5, 4.3, 16)
    half.panel(wine, crop(lower, 0.056, 0.912, 0.638, 0.978, 4.8), 6, 3, 2.8, 9)
    const hip = wrap(hips, v => 0.64 + 0.15 * v, 2.79,
      u => 994 + Math.sin(pi * u) * 19, 1074, 14)
    half.panel(wine, hip, 12, 4, 5, 19)
    for (let i = 0; i < 4; i++) {
      const a = 0.501 + 0.648 * i
      const pack = wrap(hips, a, a + 0.605, 1051, 1133, i === 0 ? 18 : 23)
      half.panel(graphite, pack, 5, 3, 4.6, 20)
      half.panel(i === 1 ? wine : carbon, crop(pack, 0.057, 0.921, 0.067, 0.77, 6), 4, 2, 3.6, 8)
      half.panel(steel, crop(pack, 0.346, 0.64, 0.467, 0.914, 11), 2, 2, 2.6, 12)
    }
    half.panel(steel, wrap(hips, 3.044, pi, 1052, 1137, 19), 2, 3, 3, 18)
  }
}

const thigh = loft([
  [504, 48, 59, 15, 41], [570, 65, 65, 28, 41], [654, 71, 78, 31, 34],
  [772, 88, 95, 25, 20], [883, 89, 103, 12, 8], [956, 89, 103, 1, 0],
  [1034, 70, 76, -2, -8], [1065, 25, 29, 0, -11],
], 0.2)

function femur(f: Forge) {
  band(f, carbon, thigh, 504, 1060, 0, 19, 10)
  const cuisse = wrap(thigh, v => -0.76 + 0.368 * v, v => 1.93 + 0.349 * v,
    u => 643 - 33 * Math.sin(u * pi) + 72 * u, u => 914 + 84 * Math.sin(u * pi), 11)
  f.panel(graphite, cuisse, 13, 8, 6, 17)
  f.panel(wine, crop(cuisse, 0.257, 0.95, 0.136, 0.947, 5.3), 10, 6, 4, 9)
  f.panel(ruby, crop(cuisse, 0.278, 0.633, 0.198, 0.909, 8.6), 6, 5, 3, 6.4)
  const rail = crop(cuisse, 0.664, 0.804, 0.227, 0.881, 12.2)
  f.panel(graphite, rail, 4, 5, 3.1, 8)
  f.panel(steel, crop(rail, 0.292, 0.66, 0.161, 0.839, 2.8), 2, 4, 1.7, 5)
  f.mount(rail, 0.5, 0.086, 1).bolt(6, bronze)
  f.mount(rail, 0.5, 0.914, 1).bolt(6, bronze)
  const bandolier = wrap(thigh, 1.37, 4.02, u => 718 - 22 * u, u => 774 - 22 * u, 14)
  f.panel(graphite, bandolier, 13, 2, 4.4, 18)
  f.panel(bronze, crop(bandolier, 0.144, 0.263, 0.106, 0.913, 5), 3, 2, 2.8, 9)
  f.panel(carbon, wrap(thigh, 2.485, 3.887, 782, 958, 8), 9, 4, 5, 13)
  for (let i = 0; i < 5; i++) {
    band(f, gasket, thigh, 548 + i * 13, 556 + i * 13, 4, 14, 1)
  }
}

const shin = loft([
  [52, 58, 68, -5, 97], [132, 53, 63, -11, 92], [206, 48, 55, -18, 87],
  [309, 62, 69, -17, 73], [403, 74, 84, -12, 62], [468, 67, 76, 9, 52],
  [533, 56, 61, 26, 44], [587, 45, 53, 26, 41],
], 0.22)

function knee(f: Forge) {
  dome(f.at(41, 543, 23), gasket, 67, 75, 75)
  const kneecap = loft([[471, 36, 53, 42, 49], [532, 69, 74, 42, 42],
    [581, 62, 63, 44, 41], [627, 34, 43, 48, 37]], 0.361)
  const plate = wrap(kneecap, -1.212, 1.212, u => 504 - 32 * Math.sin(u * pi),
    u => 587 + 39 * Math.sin(u * pi), 8)
  f.panel(graphite, plate, 11, 6, 5, 22)
  f.panel(wine, crop(plate, 0.16, 0.84, 0.137, 0.923, 7), 8, 5, 4.4, 10)
  f.panel(ruby, crop(plate, 0.195, 0.805, 0.392, 0.875, 11), 7, 3, 3, 6)
  for (const side of [-1, 1]) {
    const pivot = f.at(42 + 62 * side, 543, 22, 0, side * pi / 2)
    pivot.wheel(steel, [[31, -8], [30, 4], [26, 7], [0.1, 7]], 18)
    pivot.wheel(graphite, [[24, 6], [20, 9], [0.1, 9]], 16)
    pivot.at(0, 0, 9).bolt(9, bronze)
  }
}

function greave(f: Forge) {
  band(f, carbon, shin, 54, 582, 0, 17, 9)
  const front = wrap(shin, v => -0.996 - 0.391 * v, v => 1.236 + 0.244 * v, 146,
    u => 424 + 69 * Math.sin(u * pi), 10)
  f.panel(graphite, front, 12, 8, 4.4, 15)
  f.panel(wine, crop(front, 0.094, 0.871, 0.082, 0.941, 6.2), 10, 6, 4, 9)
  f.panel(ruby, crop(front, 0.397, 0.866, 0.164, 0.925, 10), 6, 5, 3, 7.7)
  f.panel(steel, crop(front, 0.308, 0.367, 0.198, 0.858, 10), 2, 5, 2, 6)
  const calf = wrap(shin, 1.488, 4.873, u => 145 + 51 * Math.sin(u * pi),
    u => 435 + 26 * Math.sin(u * pi), 7)
  f.panel(graphite, calf, 14, 6, 4, 10)
  f.panel(wine, crop(calf, 0.053, 0.386, 0.183, 0.9, 6), 6, 4, 3.1, 11)
  for (let i = 0; i < 4; i++) {
    const v = 0.352 + 0.136 * i
    f.panel(carbon, crop(calf, 0.411, 0.67, v, v + 0.105, 4.9), 5, 2, 2.7, 8)
  }
  f.mount(calf, 0.224, 0.796, 6.5).bolt(7, bronze)
}

function boot(f: Forge) {
  const last = loft([
    [0, 59, 139, 62], [9, 71, 149, 62], [33, 72, 151, 62],
    [64, 68, 142, 62], [79, 64, 119, 44], [101, 57, 82, 9],
    [133, 54, 69, -4], [163, 55, 62, -7],
  ], 0.572)
  band(f, gasket, last, 0, 160, 0, 20, 11)
  f.skin(gasket, (u, v) => {
    const [x, , z] = last((u - 0.5) * Math.PI * 2, 0, 0)
    return [x * v, 0, z * v]
  }, 22, 1, undefined, 'base')
  band(f, graphite, last, 23, 34, 2.4, 20, 1)
  const toe = wrap(last, -0.996, 0.996, 36, u => 68 + 9 * Math.sin(u * pi), 5)
  f.panel(graphite, toe, 11, 4, 3, 11)
  f.panel(wine, wrap(last, -0.793, 0.793, 78, 103, 8), 11, 4, 2.5, 14)
  f.panel(steel, wrap(last, -1.274, 1.274, 106, 127, 6.3), 10, 2, 1.9, 8)
  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    const shaft = wrap(last, 1.057, pi - 0.016, 38, u => 118 + 36 * u, 9)
    half.panel(graphite, shaft, 9, 5, 3.8, 14)
    half.panel(wine, crop(shaft, 0.294, 0.967, 0.346, 0.921, 5.3), 6, 3, 3.6, 8)
    half.mount(shaft, 0.331, 0.689, 7).bolt(8.3, steel)
    for (let i = 0; i < 8; i++) {
      const a = i * pi / 8
      half.panel(carbon, wrap(last, a + 0.027, a + 0.352, 1, 21, 3), 3, 1, 1.8, 6)
    }
  }
}

export function makeLowerBody(f: Forge) {
  harness(f)
  for (const side of [-1, 1]) {
    const hip = f.mirror(side).at(105, 0, side < 0 ? 49 : -36, 0, side < 0 ? 0.124 : 0.296)
    // Splay each leg from the hip, keeping the soles level on the ground.
    const tilt = side < 0 ? 0.072 : 0.042
    const leg = hip.at(tilt * 1000, 0, 0, 0, 0, tilt)
    femur(leg)
    knee(leg)
    greave(leg)
    boot(hip.at(96 + 890 * tilt, 0, -4))
  }
}
