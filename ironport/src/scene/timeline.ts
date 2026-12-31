/** Native scroll is measured in chapters. Head anchors are fractions of the viewport. */
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export function curve(a: number, b: number, n: number) {
  const t = clamp((n - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function chapterVisibility(p: number, chapter: number) {
  if (chapter === 3) return curve(2.605, 2.862, p)
  return 1 - curve(0.19, 0.52, Math.abs(p - chapter))
}

export interface Composition {
  front: number
  side: number
  wide: number
  reveal: number
  pilot: number
  progress: number
  x: number
  y: number
  height: number
  yaw: number
  pitch: number
  focus: number
  portrait: boolean
}

export function compositionAt(position: number, portrait: boolean, gpu: boolean): Composition {
  const p = clamp(position, 0, 3)
  const orbit = curve(0.09, 0.93, p)
  const out = curve(1.09, 1.88, p)
  const into = curve(2.107, 2.596, p)
  const home = portrait ? 0.55 : 0.564
  const about = portrait ? 0.62 : 0.696
  const work = portrait ? 0.5 : 0.349
  const contact = portrait ? 0.5 : 0.343
  const x = mix(mix(mix(home, about, orbit), work, out), contact, into)
  const start = portrait ? 0.291 : 0.358
  const profile = portrait ? 0.249 : 0.298
  const y = mix(mix(mix(start, profile, orbit), portrait ? 0.312 : 0.494, out), portrait ? 0.322 : 0.334, into)
  const front = 1 - curve(gpu ? 0.09 : 0.24, gpu ? 0.326 : 0.58, p)
  const side = gpu ? curve(0.702, 0.913, p) * (1 - curve(1.105, 1.309, p))
    : curve(0.35, 0.715, p) * (1 - curve(2.3, 2.69, p))
  const reveal = curve(2.467, 2.691, p)
  const wide = curve(1.34, 1.837, p) * (1 - curve(2.326, 2.67, p))
  const pilot = gpu && front < 1 && side < 1 ? 1 - curve(2.825, 2.96, p) : 0
  const height = mix(mix(mix(portrait ? 0.855 : 0.591, portrait ? 1.12 : 0.765, orbit),
    portrait ? 5.04 : 3.05, out), portrait ? 0.759 : 0.603, into)
  const focus = mix(mix(1.856, 1.04, out), 1.848, into)
  const pitch = -0.028 - out * 0.115 + into * 0.04
  const yaw = mix(mix(mix(0.032, 1.015, orbit), -0.31, out), -0.657, into)
  return { front, side, wide, reveal, pilot, x, y, height, focus, pitch, yaw, portrait, progress: p }
}

export function plateLayout(view: Composition, width: number, height: number, dx: number, dy: number) {
  const { progress: p, x, y, portrait: narrow } = view
  const vx = width * x + dx
  const vy = height * y + dy
  const front = (narrow ? 0.986 : 1.426) * height * (1 - 0.113 * curve(0, 0.48, p))
  const profile = (narrow ? 0.58 : 0.837) * height * (1 - 0.235 * curve(1.05, 1.42, p))
  const side = (narrow ? 1.32 : 1.876) * height * (1 - (narrow ? 0.667 : 0.634) * curve(1.067, 1.825, p))
  const end = (narrow ? 0.82 : Math.min(1.042, Math.max(0.94, width / height * 0.784))) * height * (1 + 0.028 * (1 - curve(2.55, 3, p)))
  return {
    front: { h: front, x: vx - front * 0.75, y: vy - front * 0.355 },
    profile: { h: profile, x: vx - profile * 0.781, y: vy - profile * 0.276 - height * 0.13 * curve(1.079, 1.55, p) },
    side: { h: side, x: vx - side * 0.741, y: vy - side * 0.139 - height * (narrow ? 0.16 : 0.247) * curve(1.065, 1.83, p) },
    reveal: { h: end, x: vx - end * 0.75, y: height * (narrow ? 0.079 : 0.044) + dy },
  }
}
