import { eccentricAnomaly } from './math'

const tau = Math.PI * 2

function disk(ctx: CanvasRenderingContext2D, radius: number, color: string | CanvasGradient) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, tau)
  ctx.fill()
}

function halo(ctx: CanvasRenderingContext2D, radius: number, colors: string[]) {
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
  disk(ctx, radius, gradient)
}

// Render the field and the solar surface only when the orbit or canvas size changes.
export function drawOrbitField(canvas: HTMLCanvasElement, eccentricity: number, inclination: number) {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (!width || !height) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const field = document.createElement('canvas')
  field.width = canvas.width = Math.round(width * dpr)
  field.height = canvas.height = Math.round(height * dpr)
  const bg = field.getContext('2d')
  const ctx = canvas.getContext('2d')
  if (!bg || !ctx) return

  // Fit the inclined, rotated ellipse without clipping when the instrument narrows.
  const rotation = -Math.max(0.15, 0.85 - 0.28 * width / height)
  const c = Math.cos(rotation)
  const s = Math.sin(rotation)
  const tilt = Math.cos(inclination * Math.PI / 180)
  const ratio = Math.sqrt(1 - eccentricity ** 2) * tilt
  const rx = Math.min((width / 2 - 25) / Math.hypot(c, ratio * s), (height / 2 - 21) / Math.hypot(s, ratio * c))
  const ry = rx * ratio
  const focus = -rx * eccentricity
  const au = rx + focus
  const radius = Math.max(7, Math.min(30, au * 0.37, ry * 0.57))

  // Use a stable seed so stars and flares stay put when playback is paused.
  let seed = 818
  const random = () => ((seed = Math.imul(seed, 16807) >>> 0) / 4294967296)
  bg.scale(dpr, dpr)
  bg.fillStyle = '#090b10'
  bg.fillRect(0, 0, width, height)
  for (let i = 0; i < width * height / 310; i++) {
    const x = random() * width
    const y = random() * height
    const bright = random() ** 4
    bg.fillStyle = `rgba(223,233,255,${0.12 + bright * 0.72})`
    bg.fillRect(x, y, 0.55 + bright, 0.55 + bright)
    if (bright > 0.95) {
      bg.fillStyle = '#ffeaca60'
      bg.fillRect(x - 3, y + 0.5, 7, 0.65)
      bg.fillRect(x + 0.5, y - 3, 0.65, 7)
    }
  }

  for (const target of [bg, ctx]) {
    if (target === ctx) target.scale(dpr, dpr)
    target.translate(width / 2, height / 2)
    target.rotate(rotation)
  }
  bg.save()
  bg.translate(focus, 0)
  halo(bg, radius * 9, ['#ff741665', '#ff5a0e1e', '#8d341108', '#8d341100'])
  bg.strokeStyle = '#ecbd8433'
  bg.lineWidth = 0.7
  for (const orbit of [0.55, 1.5, 2.4, 3.6]) {
    bg.beginPath()
    bg.ellipse(0, 0, au * orbit, au * orbit * tilt, 0, 0, tau)
    bg.stroke()
  }
  bg.setLineDash([2, 7])
  bg.beginPath()
  for (let a = 0; a < tau; a += Math.PI / 6) {
    bg.moveTo(0, 0)
    bg.lineTo(width * Math.cos(a), width * tilt * Math.sin(a))
  }
  bg.stroke()
  bg.restore()

  bg.lineWidth = 1
  bg.strokeStyle = '#f8b875a0'
  bg.beginPath()
  bg.ellipse(0, 0, rx, ry, 0, 0, tau)
  bg.stroke()
  for (let n = 0; n < 48; n++) {
    const a = tau * n / 48
    const r = n % 12 === 0 ? 5 : 1.7
    bg.beginPath()
    bg.moveTo((rx + 3) * Math.cos(a), (ry + 3) * Math.sin(a))
    bg.lineTo((rx + 3 + r) * Math.cos(a), (ry + 3 + r) * Math.sin(a))
    bg.stroke()
  }

  bg.translate(focus, 0)
  halo(bg, radius * 2.5, ['#fffac8', '#ff98059a', '#ff590615', '#ff570000'])
  for (let i = 0; i < 450; i++) {
    const a = random() * tau
    const length = radius * (1 + random() ** 4 * 0.35)
    bg.strokeStyle = `rgba(255,175,66,${random() * 0.32})`
    bg.beginPath()
    bg.moveTo(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9)
    bg.lineTo(Math.cos(a) * length, Math.sin(a) * length)
    bg.stroke()
  }
  halo(bg, radius, ['#fff4b0', '#ffcc59', '#ff9c23', '#ff630d', '#fffbe3'])
  for (let i = 0; i < radius * 35; i++) {
    const a = random() * tau
    const d = random() ** 0.5 * radius * 0.97
    bg.fillStyle = random() > 0.5 ? '#ffeeaf60' : '#e4481426'
    bg.fillRect(d * Math.cos(a), d * Math.sin(a), 1.3, 1.1)
  }

  return (mean: number) => {
    const angle = eccentricAnomaly(mean, eccentricity)
    const x = -rx * Math.cos(angle)
    const y = -ry * Math.sin(angle)
    ctx.save()
    ctx.resetTransform()
    ctx.drawImage(field, 0, 0)
    ctx.restore()

    const start = angle + Math.PI - 1.55
    const trail = ctx.createLinearGradient(rx * Math.cos(start), ry * Math.sin(start), x, y)
    trail.addColorStop(0, '#f78f0000')
    trail.addColorStop(0.58, '#ffb83b')
    trail.addColorStop(1, '#fffde1')
    ctx.lineWidth = 2.4
    ctx.strokeStyle = trail
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, start, angle + Math.PI)
    ctx.stroke()

    ctx.save()
    ctx.translate(x, y)
    halo(ctx, 22, ['#ffcc61c0', '#ff9e381f', '#ff9e3800'])
    ctx.strokeStyle = '#fff3cea6'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(0, 0, 9, 0, tau)
    ctx.stroke()
    disk(ctx, 4.1, '#fffefa')
    ctx.restore()
  }
}
