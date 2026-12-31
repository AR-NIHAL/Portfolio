import { useEffect, useRef } from 'react'
import { Ripples } from './ripples'

// A 4 × 4 ordered dither lets a six-level palette carry smooth gradients.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const palette = Uint8Array.from({ length: 640 }, (_, i) => Math.min(255, Math.floor(i / 51) * 51))
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const bell = (x: number) => Math.exp(-x * x)
const gridLine = (x: number) => clamp(1.2 - Math.abs(x - Math.round(x)) * 45)

// Lookup tables for the narrow electron beam, its bloom and the trailing trace.
const bloom = Float32Array.from(
  { length: 2048 },
  (_, i) => 91 * Math.exp(-i / 100) + 48 * Math.exp(-i / 270) + 123 * bell(i / 13),
)
const trace = Float32Array.from(bloom, (_, i) => bell(i / 17))

function createFrame(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const image = ctx.createImageData(w, h)
  const pixels = image.data
  const base = new Uint8Array(pixels.length)
  const step = h / 8
  const baseline = h * 0.62
  const start = w * 0.35

  // Cache the blue vignette, fine grid and individual RGB screen dots on resize.
  for (let y = 0; y < h; y++) {
    const v = y / h
    for (let x = 0; x < w; x++) {
      const u = x / w
      const level = clamp((u - 0.2) / 0.7)
      const light = level * level * (3 - 2 * level) * (1 - 0.5 * v * v * v)
      const grid = Math.max(gridLine((x - w * 0.66) / step), gridLine(y / step))
      const edge = grid * 21 * clamp((u - 0.48) * 4)
      const dot = (y % 4) * 4 + (x % 4)
      const i = (y * w + x) * 4
      base[i] = 11 + 16 * light * light + edge + bayer[dot] * 3.2
      base[i + 1] = 23 + 48 * light * (0.24 + 0.76 * u) + edge + bayer[dot ^ 2] * 3.2
      base[i + 2] = 60 + 92 * light + edge + bayer[dot ^ 8] * 3.2
      pixels[i] = palette[base[i]]
      pixels[i + 1] = palette[base[i + 1]]
      pixels[i + 2] = palette[base[i + 2]]
      pixels[i + 3] = 255
    }
  }

  const still = pixels.slice()
  const field = new Uint8Array(base)
  const displacement = new Float32Array(w)
  const dy = 4096 / h
  const idle = new Float32Array(w)
  const echoes = new Float32Array(w)
  const maxBend = Math.min(0.09 * h, 0.115 * w)

  // Sample the cached grid through a soft radial lens. Keep the phosphor dots
  // fixed to the display and bend only the light passing through them.
  function lens(input: Ripples) {
    const cx = input.x * w,
      cy = input.y * h
    const r = Math.min(h * 0.34, w * 0.29)
    const left = Math.max(0, Math.floor(cx - r)),
      right = Math.min(w, Math.ceil(cx + r))
    const top = Math.max(0, Math.floor(cy - r)),
      bottom = Math.min(h, Math.ceil(cy + r))
    for (let y = top; y < bottom; y++) {
      const vy = (y - cy) / r
      for (let x = left; x < right; x++) {
        const vx = (x - cx) / r
        const reach = 1 - vx * vx - vy * vy
        if (reach <= 0) continue
        const glow = reach * reach * input.strength
        const warp = 1 - 0.24 * glow
        const sx = cx + (x - cx) * warp,
          sy = cy + (y - cy) * warp
        const before = Math.max(gridLine((x - w * 0.66) / step), gridLine(y / step))
        const after = Math.max(gridLine((sx - w * 0.66) / step), gridLine(sy / step))
        const grid = (after - before) * 21 * clamp((x / w - 0.48) * 4) + 12 * after * glow
        const i = (y * w + x) * 4
        field[i] = Math.max(0, base[i] + grid + 3 * glow)
        field[i + 1] = Math.max(0, base[i + 1] + grid + 16 * glow)
        field[i + 2] = Math.max(0, base[i + 2] + grid + 19 * glow)
        pixels[i] = palette[field[i]]
        pixels[i + 1] = palette[field[i + 1]]
        pixels[i + 2] = palette[field[i + 2]]
      }
    }
  }

  return (seconds: number, input: Ripples, now: number, flat: boolean) => {
    const intro = flat ? 0 : clamp((seconds - 0.18) / 1.05)
    const phase = (seconds * Math.PI) / 9
    input.sample(displacement, now, w / h)
    pixels.set(still)
    const reactive = input.active
    const colors = input.strength ? field : base
    if (input.strength) {
      field.set(base)
      lens(input)
    }

    // Rasterize only the illuminated strip. Keep the rest of the wallpaper
    // identical between frames unless the pointer is bending the grid.
    const left = reactive ? 0 : Math.floor(start)
    for (let x = left; x < w; x++) {
      const d = x / w - 0.88
      const envelope = Math.min(h, w * 1.12) * Math.exp(-((d / 0.132) ** 2)) * intro * intro * (3 - 2 * intro)
      const a = d * 27 - phase
      const wave = (p: number) =>
        envelope * (0.065 * Math.cos(p) + 0.014 * Math.cos(2 * p) + 0.01 * Math.cos(3 * p))
      const bend = maxBend * Math.tanh(displacement[x] / 0.09)
      idle[x] = baseline + wave(a) + bend
      echoes[x] = baseline + wave(a + 0.66) + bend * 0.82
    }
    const top = Math.floor(h * 0.3),
      bottom = Math.min(h, Math.ceil(h * 0.94))
    for (let x = left; x < w; x++) {
      const center = idle[x],
        echo = echoes[x]
      const response = clamp(Math.abs(displacement[x]) * 25)
      const strength = Math.max(clamp((x - start) / (w * 0.1)), response * 0.92)
      if (!strength) continue
      const separation = Math.min(1, Math.abs(center - echo) / (h * 0.025))
      const first = Math.max(top, Math.floor(Math.min(center, echo) - h * 0.155))
      const end = Math.min(bottom, Math.ceil(Math.max(center, echo) + h * 0.155))
      for (let y = first; y < end; y++) {
        const i = (y * w + x) * 4
        const dist = (Math.abs(y - center) * dy) | 0
        const ghost = (Math.abs(y - echo) * dy) | 0
        const halo =
          strength * (bloom[dist] + 69 * separation * trace[ghost] + response * bloom[dist >> 2] * 0.13)
        pixels[i] = palette[colors[i] + ((halo * 0.4) | 0)]
        pixels[i + 1] = palette[colors[i + 1] + (halo | 0)]
        pixels[i + 2] = palette[colors[i + 2] + ((halo * 0.2) | 0)]
      }
    }
    ctx.putImageData(image, 0, 0)
  }
}

export default function Wallpaper({ booting, paused }: { booting: boolean; paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const flat = useRef(booting)
  const resetMotion = useRef<(() => void) | null>(null)

  // Start the wave at the desktop handoff without rebuilding the pixel cache.
  useEffect(() => {
    flat.current = booting
    resetMotion.current?.()
  }, [booting])

  useEffect(() => {
    const node = canvas.current
    const ctx = node?.getContext('2d', { alpha: false })
    if (!node || !ctx || paused) return
    const surface = node.parentElement!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const input = new Ripples()
    let epoch = performance.now()
    let draw: ReturnType<typeof createFrame> | undefined
    let frame = 0,
      last = -Infinity
    let width = 1,
      height = 1

    function refresh(now: number) {
      if (document.hidden || !draw) return
      const animate = !flat.current && !reduced.matches
      // Respond at display cadence while the user interacts. Save idle CPU
      // and don't compete with the startup scene or screensaver.
      const elapsed = now - epoch
      const fps = input.active || elapsed < 1400 ? 60 : 30
      if (now - last >= 1000 / fps - 1) {
        draw(reduced.matches ? 3 : elapsed / 1000, input, now, flat.current)
        last = now
      }
      if (animate) frame = requestAnimationFrame(refresh)
    }
    function restart() {
      cancelAnimationFrame(frame)
      last = -Infinity
      input.reset()
      refresh(performance.now())
    }
    resetMotion.current = () => {
      epoch = performance.now()
      restart()
    }
    function move(e: PointerEvent) {
      if (flat.current || reduced.matches || !e.isPrimary) return
      input.move(
        clamp(e.clientX / width),
        clamp(e.clientY / height),
        performance.now(),
        e.type === 'pointerdown',
      )
    }
    function release(e: PointerEvent) {
      if (e.type !== 'pointerup' || e.pointerType !== 'mouse') input.leave(performance.now())
    }
    const resize = new ResizeObserver(() => {
      width = Math.max(1, node.clientWidth)
      height = Math.max(1, node.clientHeight)
      const size = Math.max(2, width / 1024, height / 768)
      node.width = Math.max(1, Math.round(width / size))
      node.height = Math.max(1, Math.round(height / size))
      draw = createFrame(ctx, node.width, node.height)
      restart()
    })
    resize.observe(node)
    const options = { capture: true, passive: true }
    surface.addEventListener('pointermove', move, options)
    surface.addEventListener('pointerdown', move, options)
    surface.addEventListener('pointerleave', release)
    surface.addEventListener('pointercancel', release, options)
    surface.addEventListener('pointerup', release, options)
    reduced.addEventListener('change', restart)
    document.addEventListener('visibilitychange', restart)
    return () => {
      resetMotion.current = null
      resize.disconnect()
      cancelAnimationFrame(frame)
      surface.removeEventListener('pointermove', move, true)
      surface.removeEventListener('pointerdown', move, true)
      surface.removeEventListener('pointerleave', release)
      surface.removeEventListener('pointercancel', release, true)
      surface.removeEventListener('pointerup', release, true)
      reduced.removeEventListener('change', restart)
      document.removeEventListener('visibilitychange', restart)
    }
  }, [paused])

  return (
    <canvas
      ref={canvas}
      className="wallpaper"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        imageRendering: 'pixelated',
        background: 'linear-gradient(110deg, #09153b 25%, #174293)',
      }}
    />
  )
}
