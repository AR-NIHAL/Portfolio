import {
  AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute,
  Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Vector3,
} from 'three'
import { wornPaint } from './paint.ts'

// Dimensions are in millimetres. The completed rig converts them to metres once.
export type Point = [number, number, number]
export type Surface = (u: number, v: number, height: number) => Point
export type Profile = [y: number, halfWidth: number, halfDepth: number, z?: number, x?: number][]
export type Paint = { slot: keyof Finishes, color: number }

export const ruby: Paint = { slot: 'enamel', color: 0x941821 }
export const wine: Paint = { slot: 'enamel', color: 0x5d1018 }
export const steel: Paint = { slot: 'metal', color: 0x615c5a }
export const graphite: Paint = { slot: 'metal', color: 0x343239 }
export const bronze: Paint = { slot: 'metal', color: 0xbe8543 }
export const gold: Paint = { slot: 'metal', color: 0xf2c180 }
export const carbon: Paint = { slot: 'cloth', color: 0x1a1a20 }
export const gasket: Paint = { slot: 'cloth', color: 0x0a0a0e }
export const glass: Paint = { slot: 'visor', color: 0x17151c }
export const optic: Paint = { slot: 'filament', color: 0xffedc6 }
export const glow: Paint = { slot: 'bloom', color: 0xff751b }

export const tau = Math.PI * 2
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function ease(t: number) {
  const s = clamp(t)
  return s * s * (3 - 2 * s)
}

export function makeFinishes() {
  const paint = wornPaint()
  function painted(metalness: number, roughness: number, bumpScale: number) {
    return new MeshStandardMaterial({
      vertexColors: true, metalness, roughness, roughnessMap: paint,
      metalnessMap: paint, bumpMap: paint, bumpScale,
    })
  }
  function finish(metalness: number, roughness: number) {
    return new MeshStandardMaterial({ vertexColors: true, metalness, roughness })
  }
  return {
    enamel: painted(0.79, 0.367, 0.103),
    metal: painted(0.93, 0.505, 0.138),
    cloth: finish(0.14, 0.73),
    visor: finish(0.72, 0.095),
    filament: new MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    bloom: new MeshBasicMaterial({
      vertexColors: true, transparent: true, toneMapped: false,
      blending: AdditiveBlending, depthWrite: false,
    }),
  }
}
type Finishes = ReturnType<typeof makeFinishes>

type Batch = { positions: number[], indices: number[], colors: number[], uv: number[] }
type Batches = Map<keyof Finishes, Batch>
type Tint = (u: number, v: number) => number
const plain = () => 1

/** All parts attached to a bone share one indexed buffer per material. */
export class Forge {
  private batches: Batches
  private matrix: Matrix4

  constructor(batches: Batches = new Map(), matrix = new Matrix4()) {
    this.batches = batches
    this.matrix = matrix
  }

  private sub(matrix: Matrix4) {
    return new Forge(this.batches, this.matrix.clone().multiply(matrix))
  }

  mirror(side: number) {
    return side < 0 ? this.sub(new Matrix4().makeScale(-1, 1, 1)) : this
  }

  at(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
    const frame = new Matrix4().makeTranslation(x, y, z)
    if (ry) frame.multiply(new Matrix4().makeRotationY(ry))
    if (rz) frame.multiply(new Matrix4().makeRotationZ(rz))
    if (rx) frame.multiply(new Matrix4().makeRotationX(rx))
    return this.sub(frame)
  }

  /** Orient a fitting so its local Z axis follows the skin's outward normal. */
  mount(surface: Surface, u: number, v: number, lift = 0) {
    const point = (a: number, b: number) => new Vector3(...surface(clamp(a), clamp(b), lift))
    const x = point(u + 0.002, v).sub(point(u - 0.002, v)).normalize()
    const y = point(u, v + 0.002).sub(point(u, v - 0.002)).normalize()
    const z = new Vector3().crossVectors(x, y).normalize()
    y.crossVectors(z, x)
    return this.sub(new Matrix4().makeBasis(x, y, z).setPosition(point(u, v)))
  }

  skin(paint: Paint, surface: Surface, cols = 12, rows = 6, tint: Tint = plain, poles?: 'base' | 'both') {
    let batch = this.batches.get(paint.slot)
    if (!batch) {
      batch = { positions: [], indices: [], colors: [], uv: [] }
      this.batches.set(paint.slot, batch)
    }
    const { positions, colors, indices, uv } = batch
    const base = positions.length / 3
    const pos = new Vector3()
    const color = new Color(paint.color)
    const flip = this.matrix.determinant() < 0
    const textured = paint.slot === 'enamel' || paint.slot === 'metal'
    const center = new Vector3()
    if (textured) center.set(...surface(0.5, 0.5, 0))
    const spanU = textured ? center.distanceTo(pos.set(...surface(0, 0.5, 0))) / 110 : 0
    const spanV = textured ? center.distanceTo(pos.set(...surface(0.5, 0, 0))) / 110 : 0
    const offset = base % 241 / 241
    let previous = base
    for (let j = 0; j <= rows; j++) {
      const row = positions.length / 3
      // At a pole a single vertex caps the grid with a triangle fan.
      const pole = (j === 0 && poles !== undefined) || (j === rows && poles === 'both')
      for (let i = 0; i <= (pole ? 0 : cols); i++) {
        const u = i / cols
        const v = j / rows
        const gain = tint(u, v)
        const [x, y, z] = surface(u, v, 0)
        pos.set(x, y, z).applyMatrix4(this.matrix)
        positions.push(pos.x, pos.y, pos.z)
        if (textured) uv.push(offset + u * spanU, offset + v * spanV)
        colors.push(color.r * gain, color.g * gain, color.b * gain)
      }
      if (j > 0) {
        for (let i = 0; i < cols; i++) {
          const upper = pole ? row : row + i
          const lower = row - previous === 1 ? previous : previous + i + 1
          if (lower !== previous) {
            if (flip) indices.push(lower - 1, upper, lower)
            else indices.push(lower - 1, lower, upper)
          }
          if (!pole) {
            if (flip) indices.push(upper, upper + 1, lower)
            else indices.push(upper, lower, upper + 1)
          }
        }
      }
      previous = row
    }
  }

  /** A curved plate with an independent chamfer and a dark, recessed side wall. */
  panel(paint: Paint, surface: Surface, cols = 8, rows = 4, bevel = 2.2, depth = 8) {
    const size = (a: Point, b: Point) => new Vector3(...a).distanceTo(new Vector3(...b))
    const padU = Math.min(0.22, bevel / size(surface(0, 0.5, 0), surface(1, 0.5, 0)))
    const padV = Math.min(0.22, bevel / size(surface(0.5, 0, 0), surface(0.5, 1, 0)))
    const top = crop(surface, padU, 1 - padU, padV, 1 - padV)
    this.skin(paint, top, cols, rows)
    const rim = (n: number, along: (t: number) => [number, number]) => {
      const chamfer: Surface = (u, v, h) => {
        const [a, b] = along(u)
        return surface(mix(a, mix(padU, 1 - padU, a), v),
          mix(b, mix(padV, 1 - padV, b), v), (v - 1) * bevel + h)
      }
      this.skin(paint, chamfer, n, 1, (_, v) => mix(0.74, 1.25, v))
      // Flecks of bare alloy where the enamel has worn off a raised lip.
      if (paint.slot === 'enamel' && n >= 4 && bevel > 1.7) {
        const length = size(chamfer(0, 0.5, 0), chamfer(1, 0.5, 0))
        const count = Math.floor(length / 42)
        for (let k = 0; k < count; k++) {
          const fraction = Math.abs(Math.sin(length * 6.29 + k * 11.839))
          const start = (k + 0.077 + fraction * 0.807) / count
          this.skin({ slot: 'metal', color: 0xad9c86 }, (u, v) => {
            const half = (0.12 + 0.167 * fraction) * (0.17 + Math.sin(Math.PI * u))
            return chamfer(start + (2.7 + fraction * 1.8) * u / length, 0.628 + (2 * v - 1) * half, 0.17)
          }, 3, 1)
        }
      }
      if (depth > bevel) {
        this.skin(paint, (u, v) => {
          const [a, b] = along(u)
          return surface(a, b, mix(-depth, -bevel, v))
        }, n, 1, (_, v) => mix(0.12, 0.58, v))
      }
    }
    rim(cols, t => [t, 0])
    rim(rows, t => [1, t])
    rim(cols, t => [1 - t, 1])
    rim(rows, t => [0, 1 - t])
  }

  /** Solid of revolution around the local +Z axis, from the back edge to its hub. */
  wheel(paint: Paint, sections: [radius: number, z: number][], count = 18) {
    this.skin(paint, (u, v) => {
      const [r, z] = sections[Math.round(v * (sections.length - 1))]
      return [r * Math.cos(u * tau), r * Math.sin(u * tau), z]
    }, count, sections.length - 1)
  }

  bolt(radius = 3.8, metal = steel) {
    const r = radius
    this.wheel(metal, [[r, -1.1], [r, 0.2], [r * 0.78, r * 0.28], [r * 0.4, r * 0.28]], 10)
    this.wheel(gasket, [[r * 0.56, r * 0.26], [0.01, r * 0.26]], 6)
  }

  build(name: string, materials: Finishes) {
    const group = new Group()
    group.name = name
    this.batches.forEach(({ positions, colors, indices, uv }, slot) => {
      const geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
      geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
      if (uv.length) geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      const mesh = new Mesh(geo, materials[slot])
      mesh.name = name + ' / ' + slot
      mesh.castShadow = slot !== 'bloom' && slot !== 'filament'
      mesh.receiveShadow = mesh.castShadow
      group.add(mesh)
    })
    this.batches.clear()
    return group
  }
}

export function crop(surface: Surface, u0: number, u1: number, v0 = 0, v1 = 1, pad = 0): Surface {
  return (u, v, h) => surface(mix(u0, u1, u), mix(v0, v1, v), h + pad)
}

/** A vertical loft, defined by a stack of horizontal elliptical cross sections.
 * Angles start at the front (+Z) and increase toward the right (+X).
 */
export function loft(profile: Profile, flatten = 0): Surface {
  return (angle, y, h) => {
    let i = 1
    while (i < profile.length - 1 && y > profile[i][0]) i++
    const [a, ax, az, af = 0, ac = 0] = profile[i - 1]
    const [b, bx, bz, bf = 0, bc = 0] = profile[i]
    const t = clamp((y - a) / (b - a))
    const x = Math.sin(angle)
    const z = Math.cos(angle)
    const shape = 1 + flatten * x * x * z * z
    return [
      mix(ac, bc, t) + (mix(ax, bx, t) * shape + h) * x,
      y,
      mix(af, bf, t) + (mix(az, bz, t) * shape + h) * z,
    ]
  }
}

type Limit = number | ((t: number) => number)
const read = (value: Limit, t: number) => typeof value === 'number' ? value : value(t)

export function wrap(
  loft: Surface, start: Limit, end: Limit, low: Limit, high: Limit, lift: Limit = 0,
): Surface {
  return (u, v, h) => loft(mix(read(start, v), read(end, v), u),
    mix(read(low, u), read(high, u), v), read(lift, v) + h)
}

export function band(forge: Forge, paint: Paint, surface: Surface,
  bottom: number, top: number, offset = 0, cols = 24, rows = 6) {
  forge.skin(paint, wrap(surface, -Math.PI, Math.PI, bottom, top, offset), cols, rows)
}

export function plane(width: number, height: number, z = 0, flare = 0, slope = 0): Surface {
  return (u, v, h) => [(u - 0.5) * (width + (v - 0.5) * flare), (v - 0.5) * height + slope * (u - 0.5), z + h]
}

export function dome(frame: Forge, paint: Paint, w: number, h: number, d: number, segments = 16) {
  frame.skin(paint, (u, v) => {
    const a = (u - 0.5) * tau
    const b = (v - 0.5) * Math.PI
    return [Math.sin(a) * w * Math.cos(b), Math.sin(b) * h, Math.cos(a) * d * Math.cos(b)]
  }, segments, segments / 2, plain, 'both')
}
