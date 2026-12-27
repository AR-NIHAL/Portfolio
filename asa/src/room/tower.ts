import * as T from 'three'
import type { StudioKit } from './studio'

type V = [number, number, number]
const half = Math.PI / 2
const black = '#101519', steel = '#29333b', nickel = '#586772'
const amber = '!#ff9d38', gold = '!#ffdc98', cyan = '!#58e8ff'
const underlit = '!#117490', charcoal = '!#060c13'

// A smoked panel with a warm reflection from the desk and a pair of cool
// diagonal reflections from the window. Both panes share the same texture.
function glass() {
  const pane = document.createElement('canvas')
  pane.width = pane.height = 256
  const c = pane.getContext('2d')!
  const g = c.createLinearGradient(0, 0, 256, 132)
  for (const [p, col] of [
    [0, '#77c0dc32'], [.25, '#18263318'], [.26, '#9dcde32e'],
    [.4, '#97d7f309'], [.42, '#b6e9ff1e'], [.44, '#12243110'],
    [.7, '#08111c25'], [1, '#ff9a531b'],
  ] as const) g.addColorStop(p, col)
  c.fillStyle = g
  c.fillRect(0, 0, 256, 256)
  c.strokeStyle = '#b2ecff51'
  c.lineWidth = 2
  c.strokeRect(1, 1, 254, 254)
  const map = new T.CanvasTexture(pane)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

// Loft seven twisted, swept blades into a single draw per spinning assembly.
// Colour varies along the chord and towards the edge nearest the light ring.
function impeller(cool: boolean) {
  const positions: number[] = [], colours: number[] = [], uv: number[] = [], indices: number[] = []
  const base = new T.Color(cool ? '#0a1c29' : '#25181a')
  const edge = new T.Color(cool ? '#56ddf9' : '#ffad51')
  const rows = 9, cols = 6
  for (let blade = 0; blade < 7; blade++) {
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      const t = i / rows, u = j / cols
      const r = .165 + t * (.66 - .09 * u ** 4)
      const a = blade * Math.PI * 2 / 7 + .74 * t * t - u * (.72 - .24 * t)
      positions.push(Math.cos(a) * r, Math.sin(a) * r, .094 * (u - .48) + .026 * Math.sin(u * Math.PI))
      const tint = base.clone().lerp(edge, .024 + .36 * t ** 3 + .25 * u ** 4 + (j === 0 ? .45 : 0))
      colours.push(tint.r, tint.g, tint.b)
      uv.push(t, u)
      const k = positions.length / 3 - 1
      if (i && j) indices.push(k - cols - 2, k - 1, k, k, k - cols - 1, k - cols - 2)
    }
  }
  const shape = new T.BufferGeometry()
  shape.setIndex(indices)
  shape.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  shape.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  shape.computeVertexNormals()
  return shape
}

export function addTower({ box, cyl, put, haze, shadow, tube, room, fans }: StudioKit) {
  const pane = glass()
  const rotors = [impeller(false), impeller(true)]
  const blades = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const alloy = new T.MeshPhongMaterial({ color: '#19242c', specular: '#568390', shininess: 48 })
  const front: V = [0, 0, 0], side: V = [0, half, 0]
  const forward: V = [half, 0, 0], across: V = [0, 0, -half]

  function fan(x: number, y: number, z: number, r: number, cool = false) {
    const point = (d: number): V => [x + (cool ? d : 0), y, z + (cool ? 0 : d)]
    const rot = cool ? side : front, axis = cool ? across : forward
    const led = cool ? cyan : amber
    cyl(...point(-.031), r, .045, black, axis)
    cyl(...point(-.005), r * .92, .014, charcoal, axis)
    const rotor = new T.Group()
    rotor.position.set(...point(.022))
    rotor.rotation.y = rot[1]
    rotor.scale.setScalar(r)
    put(rotors[Number(cool)], blades, 0, 0, 0, front, rotor)
    room.add(rotor)
    fans.push(rotor)

    // Offset the diffusers slightly to show their depth from the oblique camera.
    const rim = (radius: number, width: number, depth: number, color: string) =>
      put(new T.TorusGeometry(radius * r, width * r, 5, 44), color, ...point(depth), rot)
    rim(.935, .06, .011, steel)
    rim(.896, .044, .023, led)
    rim(.876, .024, .036, cool ? '!#c5fbff' : gold)
    rim(.991, .018, .033, cool ? underlit : '!#df6f1e')
    cyl(...point(.033), r * .22, .04, alloy, axis)
    rim(.204, .021, .054, led)
    cyl(...point(.056), r * .128, .01, black, axis)
    haze(...point(.063), r * 3.5, r * 3.5, cool ? '#00beff' : '#ff7015', .19, rot)
  }

  const x = 2.974
  shadow(x, 1.719, -1.48, 2.5, 2.59)
  haze(x, 1.723, -.595, 1.58, .73, '#ff6a0c', .36, [-half, 0, 0])
  for (const foot of [2.55, 3.425]) for (const z of [-2.16, -.8]) {
    box(foot, 1.751, z, .15, .082, .235, black, .019)
  }

  // Powder-coated frame, removable roof grille and recessed power switch.
  box(2.81, 2.728, -1.55, .775, 1.87, 1.64, black, .02)
  for (const y of [1.819, 3.659]) box(2.995, y, -1.49, 1.151, .084, 1.79, alloy, .018)
  box(x, 3.704, -1.624, .948, .012, 1.291, charcoal)
  for (let i = 0; i < 20; i++) box(x - .435 + .046 * i, 3.714, -1.624, .019, .009, 1.252, steel)
  for (const z of [-1.97, -1.352]) box(x, 3.721, z, .92, .006, .03, black)
  cyl(3.349, 3.709, -.805, .063, .018, amber)
  cyl(3.349, 3.719, -.805, .047, .01, black)
  for (const a of [2.68, 2.866]) box(a, 3.704, -.805, .128, .014, .052, charcoal)

  // The front intakes sit behind a continuous removable glass panel.
  box(x, 2.737, -.744, 1.082, 1.78, .091, charcoal, .022)
  for (const y of [2.145, 2.731, 3.317]) fan(x, y, -.649, .278)
  put(new T.PlaneGeometry(.842, 1.807), pane, x, 2.735, -.567, front).renderOrder = 2
  for (const s of [-1, 1]) {
    box(x + s * .48, 2.735, -.666, .122, 1.804, .196, alloy, .017)
    box(x + s * .415, 2.735, -.565, .014, 1.793, .014, amber)
    for (let i = 0; i < 26; i++) {
      box(x + s * .48, 1.978 + i * .06, -.565, .081, .031, .009, charcoal, 0, [0, 0, s * .4])
    }
    for (const y of [1.891, 3.568]) cyl(x + s * .477, y, -.563, .024, .014, nickel, forward, .022, 8)
  }

  // Motherboard, CPU cooler and individual light guides on the memory.
  box(3.217, 2.923, -1.581, .062, 1.344, 1.41, '#1b252f')
  for (let i = 0; i < 8; i++) box(3.289, 3.506, -1.52 - i * .092, .082, .149, .047, nickel)
  fan(3.427, 3.151, -1.945, .323, true)
  for (const z of [-1.478, -1.343, -1.208]) {
    box(3.37, 3.107, z, .228, .642, .086, steel, .013)
    box(3.491, 3.125, z, .022, .59, .054, cyan, .01)
    box(3.506, 2.859, z, .015, .087, .048, underlit)
  }
  haze(3.531, 3.143, -1.466, 1.5, 1.27, '#00cfff', .26, side)

  // Power supply cover, GPU cooling fins, slashed light bar and cable looms.
  box(3.368, 2.039, -1.551, .302, .355, 1.467, black, .019)
  box(3.525, 2.197, -1.576, .014, .021, 1.34, underlit)
  for (let i = 0; i < 13; i++) {
    box(3.523, 2.025, -2.133 + i * .058, .012, .177, .024, steel, 0, [-.36, 0, 0])
  }
  box(3.372, 2.524, -1.611, .308, .276, 1.352, alloy, .018)
  for (let i = 0; i < 29; i++) box(3.53, 2.488, -2.215 + i * .043, .014, .111, .023, charcoal)
  box(3.539, 2.608, -1.868, .019, .031, .675, cyan)
  tube([3.539, 2.608, -1.53], [3.539, 2.553, -1.447], .0155, cyan)
  box(3.539, 2.553, -1.234, .019, .031, .431, cyan)
  for (let i = 0; i < 3; i++) {
    const z = -.991 - i * .046
    const wire = new T.CatmullRomCurve3([
      new T.Vector3(3.402, 2.626, z), new T.Vector3(3.503, 2.698, z + .084),
      new T.Vector3(3.537, 2.432, z + .147), new T.Vector3(3.432, 2.226, z - .046),
    ])
    put(new T.TubeGeometry(wire, 12, .018, 6), i === 1 ? underlit : steel, 0, 0, 0)
  }
  for (const z of [-2.324, -.782]) {
    box(3.499, 2.725, z, .138, 1.783, .101, alloy, .009)
    for (const y of [1.93, 3.526]) {
      cyl(3.577, y, z, .035, .023, nickel, across, .032, 10)
      cyl(3.59, y, z, .018, .012, charcoal, across, .018, 6)
    }
  }
  put(new T.PlaneGeometry(1.523, 1.792), pane, 3.564, 2.737, -1.55, side).renderOrder = 2
}
