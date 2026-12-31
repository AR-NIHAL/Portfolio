// This small, self-contained entry runs directly in the first HTML response.
// It must work while the desktop JS, stylesheets, fonts and artwork are still in flight.
const owner = document.currentScript!.getAttribute('data-owner') || 'Pulse OS'

// The desktop can take longer than the intro on a cold visit. Keep a
// reserve for that case, then finish the meter and zoom on the same frame.
const biosEnd = 1280
const traceEnd = biosEnd + 300
const zoomEnd = biosEnd + 990
const fadeStart = zoomEnd - 90
const duration = fadeStart + 450

// Piecewise-linear timing shared by the compositor and BIOS readouts.
// Each point is [milliseconds since first paint, fraction lit].
const ramp = [
  [0, 0.035], [500, 0.35], [1000, 0.56], [1600, 0.71], [2500, 0.82],
  [4000, 0.89], [6500, 0.94], [11000, 0.97], [20000, 0.99], [60000, 0.999],
]

function runMeter(fill: HTMLElement, points: number[][]) {
  const duration = points[points.length - 1][0]
  return fill.animate(points.map(([time, value]) => ({
    offset: time / duration,
    transform: `scaleX(${value})`,
  })), { duration, fill: 'both' })
}

function readMeter(points: number[][], ms: number) {
  for (let i = 1; i < points.length; i++) {
    const [end, to] = points[i]
    if (ms <= end) {
      const [start, from] = points[i - 1]
      return from + (to - from) * fraction(ms, start, end)
    }
  }
  return points[points.length - 1][1]
}

const tests = [
  'Checking display',
  'Loading typefaces',
  'Reading projects',
  'Loading shortcuts',
  'Mounting desktop',
  'Tuning the signal',
  'Opening Home',
  'Preparing wallpaper',
]

function fraction(ms: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (ms - start) / (end - start)))
}

function drawDisplay(ctx: CanvasRenderingContext2D, ms: number, compact: boolean) {
  const w = ctx.canvas.width,
    h = ctx.canvas.height
  const mono = 'Consolas, "Lucida Console", monospace'
  ctx.fillStyle = ms < biosEnd ? '#050505' : '#04163f'
  ctx.fillRect(0, 0, w, h)

  if (ms < biosEnd) {
    const progress = ms / biosEnd
    const completed = Math.floor(progress * tests.length)
    ctx.fillStyle = '#fffcf4'
    ctx.font = (compact ? 'bold 46px ' : 'bold 33px ') + mono
    ctx.fillText('PULSE BIOS v2.6', 60, 76)
    ctx.font = (compact ? '39px ' : '31px ') + mono
    ctx.fillStyle = '#d5d0be'
    ctx.fillText('Copyright (C) 2026 ' + owner, 60, 118, 756)
    ctx.fillText(
      'Memory Test : ' +
        Math.round(progress * 640)
          .toString()
          .padStart(5) +
        'K' +
        (progress === 1 ? ' OK' : ''),
      60,
      176,
    )

    ctx.strokeStyle = '#d5d0be'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.roundRect(867, 46, 78, 72, 12)
    ctx.stroke()
    ctx.strokeStyle = '#8dff81'
    ctx.shadowColor = '#37e332'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.moveTo(878, 85)
    ctx.lineTo(892, 85)
    ctx.lineTo(901, 62)
    ctx.lineTo(911, 102)
    ctx.lineTo(920, 81)
    ctx.lineTo(934, 81)
    ctx.stroke()
    ctx.shadowBlur = 0

    const lines = compact ? tests.filter((_, i) => i % 2 === 0) : tests
    const step = compact ? 78 : 40
    const count = compact ? Math.ceil(completed / 2) : completed
    ctx.font = (compact ? '44px ' : '31px ') + mono
    lines.forEach((label, i) => {
      ctx.fillStyle = i <= count ? '#e8e4d6' : '#aaa699'
      const status = i < count ? 'OK' : i === count ? '_' : ''
      ctx.fillText((label + ' ').padEnd(compact ? 26 : 29, '.') + ' ' + status, 60, 235 + i * step)
    })
    ctx.lineWidth = 2
    ctx.strokeStyle = '#a4a299'
    ctx.strokeRect(60, 538, 464, 36)
    // Cut windows in the CRT for the independently animated fill below.
    // The first segment is already lit when this HTML response arrives.
    ctx.fillStyle = '#52e458'
    ctx.fillRect(65, 543, 15, 26)
    for (let i = 1; i < 24; i++) ctx.clearRect(65 + i * 19, 543, 15, 26)
    ctx.fillStyle = '#fff'
    ctx.font = 'bold 33px ' + mono
    ctx.fillText(Math.floor(100 * progress) + '%', 547, 568)
    ctx.fillStyle = '#dad7c7'
    ctx.font = (compact ? '39px ' : '31px ') + mono
    ctx.fillStyle = '#aaa599'
    ctx.fillText('12/22/2026-PULSE-OS-01', 60, 702)
  } else {
    const size = Math.max(8, w * (1 - (1 - fraction(ms, biosEnd, traceEnd)) ** 2))
    ctx.fillStyle = '#dcffd2'
    ctx.shadowColor = '#47f275'
    ctx.shadowBlur = 13
    for (let i = 0; i < 3; i++) ctx.fillRect((w - size) / 2, h * 0.62 - 2, size, 4)
    ctx.shadowBlur = 0
  }

  const sheen = ctx.createRadialGradient(240, -18, 0, 240, -18, 340)
  sheen.addColorStop(0, '#f7faff30')
  sheen.addColorStop(1, '#f7faff00')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, w, h)
  const streak = ctx.createLinearGradient(0, 0, 760, 360)
  streak.addColorStop(0.84, '#fff0')
  streak.addColorStop(0.94, '#ffffff09')
  streak.addColorStop(1, '#fff0')
  ctx.fillStyle = streak
  ctx.fillRect(0, 0, w, h)
}

// The room was projected onto the plane of the CRT in scripts/computer.ts.
// Rotating the camera and narrowing the field of view is a perspective
// transform of that plane. Keep its origin on the beam throughout the move.
function camera(monitor: HTMLElement, host: HTMLElement) {
  const width = host.clientWidth
  const height = host.clientHeight
  const tube = parseFloat(getComputedStyle(monitor).width)
  const task = parseFloat(getComputedStyle(host).getPropertyValue('--task')) || 30
  const targetY = (height - task) * 0.62
  const startY = height * 0.5 - tube * 0.315
  const scale = Math.max(width * 1.08, (height * 1.18) / 0.75) / tube
  const poses = Array.from({ length: 31 }, (_, i) => {
    const t = i / 30
    // Interpolate focal length geometrically so the bezel never rushes
    // past the viewer. Settle the tilt ahead of the last part of the zoom.
    const progress = t * t * (3 - 2 * t)
    const pan = 1 - (1 - progress) ** 2
    const tilt = 1 - pan
    const x = width * 0.012 * pan
    const y = (targetY - startY) * pan
    return {
      transform: `translate3d(calc(-50% + ${x}px), calc(-104% + ${y}px), 0)
        scale(${scale ** progress}) perspective(${tube * 4}px)
        rotateZ(${-1.8 * tilt}deg) rotateX(${-14 * tilt}deg) rotateY(${9 * tilt}deg)`,
    }
  })
  return monitor.animate(poses, { duration: zoomEnd - biosEnd, fill: 'both' })
}


class PulseLoader extends HTMLElement {
  private release?: () => void

  connectedCallback() {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const still = motion.matches
    this.className = still ? 'boot-pending' : 'pulse-boot'
    this.setAttribute('role', 'button')
    this.setAttribute('aria-label', 'Skip Pulse OS startup')
    this.tabIndex = 0
    this.innerHTML = still
      ? '<span>PULSE BIOS v2.6<br>Loading portfolio…</span>'
      : `<div class="pulse-boot__set" aria-hidden="true">
           <span class="pulse-boot__meter"><i></i></span>
           <canvas class="pulse-boot__bios" width="1024" height="768"></canvas>
           <i class="pulse-boot__cursor"></i>
         </div>
         <div class="pulse-boot__dots" aria-hidden="true"></div>`

    const overlay = this
    const display = this.querySelector('canvas')
    const monitor = display?.parentElement
    const ctx = display?.getContext('2d', { willReadFrequently: true })
    const fill = this.querySelector<HTMLElement>('.pulse-boot__meter i')
    const start = performance.now()
    let frame = 0
    let mounted = false
    let zoom: Animation | undefined
    let fade: Animation | undefined
    let finished = false
    let watchdog: number | undefined
    let points = ramp
    let progress = points[0][1]
    let meter = fill?.animate ? runMeter(fill, points) : undefined
    let mountedAt = 0
    let previousFrame = start
    let paintedFrames = 0

    function finish() {
      if (finished) return
      // An early skip must never expose an empty page.
      overlay.dataset.skip = ''
      if (!mounted) return
      finished = true
      overlay.dispatchEvent(new Event('pulse-finished'))
    }

    function skip(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return
      event.preventDefault()
      event.stopPropagation()
      finish()
    }

    function resize() {
      if (finished || !monitor || !ctx) return
      if (!zoom) {
        drawDisplay(ctx, progress * biosEnd, overlay.clientWidth <= 720)
        return
      }
      const time = Number(zoom.currentTime)
      zoom.cancel()
      zoom = camera(monitor, overlay)
      zoom.currentTime = time
      drawDisplay(ctx, biosEnd + time, overlay.clientWidth <= 720)
    }

    function moveCamera() {
      overlay.classList.add('entering')
      zoom = camera(monitor!, overlay)
      fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: duration - fadeStart,
        delay: fadeStart - biosEnd,
        easing: 'ease-in-out',
        fill: 'forwards',
      })
      fade.onfinish = finish
      fade.oncancel = finish
    }

    function paint() {
      if (finished || !ctx || !meter || !fill) return
      if (!zoom) {
        const now = performance.now()
        // WebKit rounds fractional durations. A finished fill may report a
        // time just short of its last keyframe, leaving floor(100*p) at 99.
        progress = meter.playState === 'finished'
          ? points[points.length - 1][1]
          : readMeter(points, Number(meter.currentTime))
        if (mounted && points === ramp) {
          // A React commit can precede the first desktop pixels. Two regular
          // paints let the layers settle. Never wait for a particular FPS.
          paintedFrames = now - previousFrame < 65 ? paintedFrames + 1 : 0
          if (paintedFrames >= 3 || now - mountedAt >= 450) {
            const remaining = Math.ceil(Math.max(240, biosEnd - (now - start), (1 - progress) * 950))
            points = [[0, progress], [remaining, 1]]
            meter.cancel()
            meter = runMeter(fill, points)
          }
        }
        previousFrame = now
        const percent = Math.floor(progress * 100)
        if (percent !== Number(overlay.dataset.progress)) {
          overlay.dataset.progress = String(percent)
          if (percent < 100) drawDisplay(ctx, progress * biosEnd, overlay.clientWidth <= 720)
        }
        if (percent === 100) {
          meter.cancel()
          moveCamera()
        }
      }
      if (zoom) {
        const ms = biosEnd + Number(zoom.currentTime)
        drawDisplay(ctx, ms, overlay.clientWidth <= 720)
        if (ms >= traceEnd) return
      }
      frame = requestAnimationFrame(paint)
    }

    function desktopReady() {
      mounted = true
      mountedAt = performance.now()
      overlay.classList.add('mounted')
      if ('skip' in overlay.dataset || document.hidden || (!still && (!ctx || !meter))) return finish()
      if (still) {
        watchdog = window.setTimeout(finish, Math.max(0, start + 650 - performance.now()))
        return
      }
      // A browser that suspends animations must not leave the desktop inert.
      watchdog = window.setTimeout(finish, 8000)
    }

    overlay.addEventListener('desktop-ready', desktopReady, { once: true })
    overlay.addEventListener('click', finish)
    window.addEventListener('keydown', skip, true)
    window.addEventListener('resize', resize)
    motion.addEventListener('change', finish)
    this.release = () => {
      finished = true
      clearTimeout(watchdog)
      cancelAnimationFrame(frame)
      meter?.cancel()
      zoom?.cancel()
      fade?.cancel()
      window.removeEventListener('keydown', skip, true)
      window.removeEventListener('resize', resize)
      motion.removeEventListener('change', finish)
      overlay.removeEventListener('desktop-ready', desktopReady)
      overlay.removeEventListener('click', finish)
    }
    if (!still) {
      if (ctx && !meter) drawDisplay(ctx, progress * biosEnd, overlay.clientWidth <= 720)
      paint()
    }
  }

  disconnectedCallback() {
    this.release?.()
  }
}

customElements.define('pulse-loader', PulseLoader)

// The entry module is deferred. By DOMContentLoaded it has either started
// or failed to download. A slow desktop import is still allowed to finish.
document.addEventListener('DOMContentLoaded', () => {
  const message = document.getElementById('load-error')!
  if (!message.dataset.entry) {
    document.querySelector('pulse-loader')?.remove()
    message.hidden = false
  }
  // Reload keeps the requested hash, including shared project links.
  message.querySelector('[data-retry]')?.addEventListener('click', event => {
    event.preventDefault()
    location.reload()
  })
}, { once: true })
