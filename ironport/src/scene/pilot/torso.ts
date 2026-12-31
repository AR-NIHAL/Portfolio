import {
  Forge, type Surface, band, bronze, carbon, crop, dome, ease, gasket, gold,
  graphite, loft, mix, plane, ruby, steel, wine, wrap,
} from './forge.ts'

const pi = Math.PI
const torso = loft([
  [1000, 158, 100], [1100, 144, 95], [1180, 146, 97], [1280, 159, 106],
  [1380, 173, 113], [1484, 193, 126], [1550, 194, 125], [1595, 182, 117],
  [1638, 150, 97], [1678, 115, 89], [1700, 98, 80],
], 0.29)

function collar(f: Forge) {
  const seal = loft([[1600, 104, 88], [1680, 90, 80], [1730, 87, 80], [1780, 93, 82]], 0.13)
  band(f, gasket, seal, 1600, 1780)
  for (let i = 0; i < 13; i++) {
    const y = 1622 + i * 11
    f.skin(carbon, wrap(seal, -pi, pi, y, y + 10, v => Math.sin(v * pi) * 4.8 + 1), 24, 3)
  }
  const rim = loft([[1590, 143, 126, -1], [1640, 139, 125, -3],
    [1718, 127, 109, -12], [1740, 119, 106, -13]], 0.25)
  const plate = wrap(rim, -0.71, 0.71, 1597, u => 1637 + 35 * ease((Math.abs(2 * u - 1) - 0.15) / 0.35), 6)
  f.panel(graphite, plate, 24, 4, 3.8, 19)
  f.panel(wine, wrap(torso, v => -0.067 - 0.073 * v, v => 0.067 + 0.073 * v, 1559, 1624,
    v => 30 + v * 6), 6, 4, 3, 23)

  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    const housing = wrap(rim, v => 0.59 + 0.021 * v, pi - 0.018,
      u => 1609 - 18 * Math.sin(u * pi), u => 1684 + 49 * ease(u * 2.4), 9)
    half.panel(ruby, housing, 22, 6, 5.5, 20)
    half.skin(gasket, (u, v, h) => housing(u, 1 - v * 0.82, h - 16), 22, 5)
    half.panel(steel, crop(housing, 0.005, 0.995, 0.042, 0.231, 3.2), 22, 2, 1.5, 7)
    const clasp = wrap(rim, v => 0.153 + v * 0.108, 0.564,
      u => 1617 + u * 14, u => 1655 + 10 * u, 11)
    half.panel(steel, clasp, 5, 3, 3.2, 8)
    half.panel(bronze, crop(clasp, 0.1, 0.94, 0.4, 0.86, 2.8), 5, 2, 1.6, 4)
    half.mount(clasp, 0.19, 0.61, 3.2).bolt(2.7, gold)
    // Curved seal running up the side of the stacked flexible neck rings.
    for (let k = 0; k < 2; k++) {
      const seam = wrap(seal, v => 0.31 + 0.68 * v + 0.13 * k,
        v => 0.436 + 0.68 * v + 0.13 * k, 1623, 1763, 8)
      half.panel(carbon, seam, 3, 8, 2.4, 8)
    }
  }
}

function pectoral(f: Forge) {
  const lower = (u: number) => 1455 - 29 * ease((u - 0.22) / 0.205) + 56 * ease((u - 0.5) / 0.66)
  const upper = (u: number) => 1556 + 64 * ease((u - 0.04) / 0.65) - 22 * ease((u - 0.73) / 0.27)
  const shell: Surface = (u, v, h) => {
    const angle = mix(0.009, mix(1.08, 1.18, v), u)
    const y = mix(lower(u), upper(u), v)
    const ridge = v < 0.38 ? -6 + 31 * v : 5.78 - 11 * (v - 0.38)
    const facet = u < 0.4 ? 6 - 5 * u : 4 - 18 * (u - 0.4)
    return torso(angle, y, 17 + ridge + facet + h)
  }
  f.panel(gasket, crop(shell, -0.004, 1.016, -0.081, 1.052, -6), 17, 7, 3.2, 20)
  f.panel(wine, crop(shell, 0, 1, 0, 0.376), 14, 3, 3.2, 17)
  f.panel(ruby, crop(shell, 0, 1, 0.379, 1), 14, 4, 3.1, 17)
  // An overhanging lip along the top and an oblique brace below the breastplate.
  const yoke = wrap(torso, v => 0.079 + v * 0.075, v => 1.08 - v * 0.06,
    u => upper(0.066 + 0.86 * u) + 6, u => 1621 + 39 * ease(u * 1.3),
    v => 30 - v * 9)
  f.panel(wine, yoke, 14, 4, 4, 21)
  f.panel(ruby, crop(yoke, 0.032, 0.96, 0.23, 0.955, 3), 13, 3, 2.5, 6)
  f.panel(graphite, wrap(torso, 0.57, 1.49, u => 1390 + u * 61, u => 1416 + u * 77, 14),
    12, 3, 3, 17)
  const clasp = f.at(190, 1591, 101, -0.191, 0.382, 0.509)
  clasp.panel(graphite, plane(26, 87, 6), 2, 4, 3.8, 15)
  clasp.panel(bronze, plane(15, 70, 10), 2, 3, 2.1, 7)
  clasp.at(0, -24, 10.2).bolt(4)
  clasp.at(0, 24, 10.2).bolt(4)
  dome(f.at(196, 1558, -7), carbon, 72, 92, 93, 18)
  const bridge: Surface = (u, v, h) => {
    const inset = 0.426 - 0.364 * u
    const theta = mix(inset, pi - inset, v)
    return [123 + u * 110, 1558 + (125 - 32 * u + h) * Math.sin(theta),
      (100 - 7 * u + h) * Math.cos(theta)]
  }
  f.panel(graphite, bridge, 5, 15, 4, 24)
  for (let i = 0; i < 6; i++) {
    const u = 0.08 + i * 0.154
    f.panel(i === 1 ? steel : carbon, crop(bridge, u, u + 0.118, 0.04, 0.96, 4.6), 2, 14, 2.9, 7)
  }
}

function ribs(f: Forge) {
  for (let i = 0; i < 5; i++) {
    const y = 1395 - 50 * i
    const width = 0.632 - i * 0.041
    const notch = (u: number) => ease((u - 0.37) * 1.75)
    const pad = wrap(torso, 0.012, v => width + 0.055 * v,
      u => y - notch(u) * 30, u => y + 48 - notch(u) * 30, v => 12 + 9 * v)
    f.panel(i === 0 ? wine : graphite, pad, 9, 4, 4.6, 22)
    const inset = wrap(torso, v => 0.74 - 0.04 * i + v * 0.05, 1.43,
      u => y - 37 + 56 * u, u => y + 7 + 56 * u, v => 10 + 5 * v)
    f.panel(i % 2 === 0 ? carbon : gasket, inset, 8, 2, 3.1, 12)
    f.panel(i === 0 ? wine : graphite, crop(inset, 0.04, 0.91, 0.3, 0.85, 4.3), 7, 2, 2.3, 7)
    if (i % 2 === 0) {
      const buckle = f.mount(inset, 0.5, 0.64, 5).at(0, 0, 0, 0, 0, -0.84)
      buckle.panel(steel, plane(21, 61, 4), 2, 3, 3.6, 14)
      buckle.panel(bronze, plane(14, 54, 8), 2, 3, 2.4, 5)
      buckle.at(0, -17, 9).bolt(3.8, gold)
      buckle.at(0, 17, 9).bolt(3.8, gold)
    }
  }
  const flank = wrap(torso, 1.36, 2.04, 1125, u => 1416 + 38 * u, 5)
  f.panel(carbon, flank, 7, 6, 4, 8)
  for (let i = 0; i < 8; i++) {
    const v = 0.038 + 0.115 * i
    f.panel(i > 5 ? wine : graphite, crop(flank, 0.06, 0.944, v, v + 0.099, 5.3), 5, 2, 2.9, 8)
  }
}

function back(f: Forge) {
  const scapula = wrap(torso, v => 1.81 + 0.064 * v, 2.896,
    u => 1433 - 52 * u, u => 1595 + 63 * u, v => 20 + 19 * Math.sin(pi * v))
  f.panel(wine, scapula, 13, 9, 6, 36)
  f.panel(ruby, crop(scapula, 0.085, 0.894, 0.61, 0.963, 4.6), 10, 4, 3.8, 12)
  const vent = crop(scapula, 0.273, 0.833, 0.148, 0.548, 3.3)
  f.panel(graphite, vent, 6, 4, 3, 8)
  for (let i = 0; i < 6; i++) {
    const v = 0.083 + i * 0.135
    f.panel(steel, crop(vent, 0.074, 0.914, v, v + 0.085, 2.4), 6, 1, 1.3, 3.7)
  }

  const kidney = wrap(torso, 1.976, 2.865, u => 1166 - u * 27, u => 1414 - u * 50, 13)
  f.panel(graphite, kidney, 8, 5, 4, 17)
  const rail = crop(kidney, 0.35, 0.69, 0.055, 0.951, 6)
  f.panel(steel, rail, 3, 6, 3.4, 8)
  f.panel(gasket, crop(rail, 0.317, 0.682, 0.11, 0.908, 1.5), 2, 5, 1, 2)
  for (const v of [0.054, 0.95]) f.mount(rail, 0.5, v, 2.3).bolt(6.1, bronze)
  const spine = wrap(torso, 2.898, pi, 1161, 1662, 35)
  f.panel(carbon, spine, 4, 10, 5.1, 42)
  for (let i = 0; i < 10; i++) {
    const v = i * 0.1
    f.panel(i >= 8 ? wine : graphite, crop(spine, 0.038, 0.91, v + 0.01, v + 0.089, 7), 4, 2, 3.8, 9)
  }
}

export function makeTorso(f: Forge) {
  band(f, carbon, torso, 1020, 1642, 0, 32, 12)
  collar(f)
  for (const side of [-1, 1]) {
    const half = f.mirror(side)
    pectoral(half)
    ribs(half)
    back(half)
  }
}
