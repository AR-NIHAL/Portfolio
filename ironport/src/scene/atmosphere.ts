import { curve } from './timeline'
import type { Composition, plateLayout } from './timeline'

/** Seeded dust makes a reverse scroll retrace the same path. */
export function randomSource(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
}

export function atmosphere(canvas: HTMLCanvasElement) {
  const random = randomSource(61538)
  const motes = Array.from({ length: 250 }, () => ({
    x: random(), y: random(), z: random(), speed: random() + 0.1, phase: random() * 6.28,
    bright: random() > 0.83, size: 0.45 + 1.4 * random() ** 3,
  }))
  const ctx = canvas.getContext('2d', { alpha: true })
  let w = 0, h = 0

  function resize(width: number, height: number) {
    w = width
    h = height
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, 1980 / Math.max(w, h))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    ctx?.setTransform(scale, 0, 0, scale, 0, 0)
  }

  function draw(shot: Composition, plates: ReturnType<typeof plateLayout>, time: number, mx: number, my: number) {
    if (!ctx) return
    const { progress: p, front, side, wide, reveal, portrait } = shot
    ctx.clearRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
    const count = portrait ? 115 : 185
    const pull = curve(2.27, 2.9, p)
    for (let i = 0; i < count; i++) {
      const m = motes[i]
      const z = 0.18 + m.z * m.z
      const t = time * m.speed
      const s = Math.sin(m.phase + 0.43 * t + p * 1.5)
      const x = (((m.x + 2 + 0.031 * s + 0.003 * t - 0.18 * p * z - pull * 0.29 * z) % 1) * w)
        + mx * (19 + m.z * 23)
      const y = ((m.y + 5 - z * (0.016 * t + 0.201 * p + pull * 0.23)) % 1 + 1) % 1 * h + my * 18 * z
      const alpha = (0.235 + 0.18 * Math.sin(m.phase + t + 0.88 * p)) * (m.bright ? 1.68 : 0.79)
      const radius = m.size * z * (1 + 0.88 * wide + 0.72 * reveal)
      if (reveal > 0.25 && x > w * 0.56) continue
      ctx.globalAlpha = alpha * (1 - 0.22 * reveal)
      ctx.fillStyle = reveal > 0.5 ? (m.bright ? '#a66c1f' : '#4d2520')
        : m.bright ? '#ffdba1' : i % 4 ? '#ed8439' : '#cedde9'
      ctx.beginPath()
      ctx.ellipse(x, y, radius * 0.73, radius * (1.08 + wide), m.phase + time, 0, Math.PI * 2)
      ctx.fill()
      if (m.bright && m.z > 0.64) {
        ctx.globalAlpha *= 0.2
        ctx.beginPath()
        ctx.arc(x, y, radius * 2.7, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // The glint travels on the photographed visor. It never distorts the portrait.
    if (front > 0 || (side > 0 && p < 1.53)) {
      const isFront = front > side
      const plate = isFront ? plates.front : plates.profile
      const slide = Math.sin(time * 0.24 + 0.4 + p * 4)
      const x = plate.x + plate.h * (isFront ? 0.751 + slide * 0.108 : 0.548)
      const y = plate.y + plate.h * (isFront ? 0.377 - 0.012 * slide ** 2 : 0.316)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.translate(x, y)
      const color = isFront ? '255,110,18' : '45,183,255'
      const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      flare.addColorStop(0, 'rgba(255,251,227,0.86)')
      flare.addColorStop(0.11, 'rgba(' + color + ',0.43)')
      flare.addColorStop(0.42, 'rgba(' + color + ',0.16)')
      flare.addColorStop(1, 'rgba(' + color + ',0)')
      ctx.fillStyle = flare
      ctx.globalAlpha = Math.max(front, side) * (0.45 + 0.23 * Math.sin(time * 1.5 + p))
      const r = 0.062 * plate.h
      ctx.scale(r, r * 0.68)
      ctx.fillRect(-1, -1, 2, 2)
      ctx.scale(3.6, 0.043)
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }
  return { draw, resize }
}
