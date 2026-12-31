import { atmosphere } from './atmosphere'
import { chapterVisibility, clamp, compositionAt, curve, mix, plateLayout } from './timeline'
import type { PilotStage } from './renderer'

function opacity(el: HTMLElement, value: number) {
  const next = String(Math.round(value * 1000) / 1000)
  if (el.style.opacity !== next) el.style.opacity = next
}

export function runSequence(frame: HTMLElement, change: (index: number) => void) {
  const select = <T extends HTMLElement>(css: string) => frame.querySelector<T>(css)!
  const site = frame.parentElement!
  const panels = Array.from(site.querySelectorAll<HTMLElement>('[data-chapter]'))
  const steps = site.querySelectorAll<HTMLElement>('.step')
  const dust = atmosphere(select<HTMLCanvasElement>('.sparks'))
  const canvas = select<HTMLCanvasElement>('.pilot-layer')
  const portrait = select<HTMLElement>('.portrait-layer')
  const profile = select<HTMLElement>('.profile')
  const curtain = select<HTMLElement>('.face-curtain')
  const [front, side, end, daylight, storm, haze, pass, shade] =
    ['.front', '.side', '.reveal', '.daylight', '.storm', '.haze', '.light-pass', '.shade'].map(c => select<HTMLElement>(c))
  let world: PilotStage | undefined
  let preparing: PilotStage | undefined
  let requested = false, stopped = false, reduced = false, paused = false
  let w = 0, h = 0, stride = 1, narrow = false, current = -1
  let target = 0, progress = 0, mouseX = 0, mouseY = 0, tx = 0, ty = 0
  let animation = 0, last = 0, clock = 0, lastPaint = -100, saved = -1
  let lastPilot = -1, lastPilotTime = -100, pendingResize = true
  let scrollTimer = 0
  let initial = true
  let cached: ReturnType<typeof compose> | undefined

  const wake = () => {
    if (!animation && !stopped && !document.hidden && !paused) animation = requestAnimationFrame(draw)
  }
  function measure() {
    const previousStride = stride
    const position = progress
    w = frame.clientWidth
    h = frame.clientHeight
    narrow = w <= 760 && w / h < 1.1 || w / h < 0.91
    stride = steps[0].getBoundingClientRect().height || h
    dust.resize(w, h)
    world?.resize(w, h)
    pendingResize = false
    cached = undefined
    lastPilot = -1
    if (!initial && stride !== previousStride) {
      window.scrollTo({ top: position * stride, behavior: 'instant' })
    }
    read()
    progress = target
    lastPaint = -100
  }

  function read() {
    target = clamp(window.scrollY / Math.max(1, stride), 0, 3)
    if (!initial) {
      clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        const index = Math.round(target)
        const hash = '#' + steps[index].id
        if (location.hash !== hash && (index > 0 || location.hash)) {
          history.replaceState(history.state, '', hash)
        }
      }, 230)
    }
    wake()
  }

  function requestWorld() {
    if (stopped || reduced || requested || document.hidden || paused) return
    requested = true
    // Feature-test before the module download. The poster sequence also works without a GPU.
    if (!window.WebGL2RenderingContext || !canvas.getContext('webgl2', {
      alpha: true, antialias: true, powerPreference: 'high-performance',
    })) {
      site.dataset.graphics = 'posters'
      return
    }
    import('./renderer').then(async ({ createPilotStage }) => {
      if (stopped || site.dataset.graphics === 'posters') return
      if (reduced || paused || document.hidden) { requested = false; return }
      const next = preparing = createPilotStage(canvas)
      await next.prepare()
      if (stopped || preparing !== next) return
      world = next
      preparing = undefined
      world.resize(w, h)
      cached = undefined
      site.dataset.graphics = '3d'
      lastPilot = -1
      wake()
    }).catch(fallback)
  }

  function fallback() {
    if (stopped) return
    cached = undefined
    preparing?.dispose()
    preparing = undefined
    world?.dispose()
    world = undefined
    site.dataset.graphics = 'posters'
    opacity(canvas, 0)
    wake()
  }

  function lost(event: Event) {
    event.preventDefault()
    fallback()
  }

  const pointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || reduced || paused || !w || !h) return
    tx = (event.clientX / w - 0.5) * 2
    ty = (event.clientY / h - 0.5) * 2
    wake()
  }
  const leave = () => { tx = ty = 0; wake() }
  const resize = () => { pendingResize = true; wake() }
  const visibility = () => { last = 0; requestWorld(); wake() }
  const imageError = () => { cached = undefined; wake() }

  function draw(now: number) {
    animation = 0
    if (stopped || paused || document.hidden) return
    if (pendingResize) measure()
    const dt = last ? Math.min(0.069, (now - last) / 1000) : 0.016
    last = now
    if (!reduced) clock += dt
    const chasing = Math.abs(target - progress) > 0.0008
    progress = reduced || !chasing ? target : mix(progress, target, 1 - Math.exp(-dt * 15))
    const still = !chasing && Math.abs(tx - mouseX) + Math.abs(ty - mouseY) < 0.006
    if (!reduced && still && progress === saved && now - lastPaint < 1000 / 30 - 1) { wake(); return }
    lastPaint = now
    saved = progress
    const p = reduced || Math.abs(Math.round(progress) - progress) < 0.001 ? Math.round(progress) : progress
    mouseX = reduced ? 0 : still ? tx : mix(mouseX, tx, 1 - Math.exp(-dt * 5.3))
    mouseY = reduced ? 0 : still ? ty : mix(mouseY, ty, 1 - Math.exp(-dt * 5.3))
    // Leave the DOM untouched at rest. Only airborne dust and a visible
    // 3D subject need a new frame when the reader stops scrolling.
    if (!cached || cached.view.progress !== p || cached.mx !== mouseX || cached.my !== mouseY || site.dataset.focusTarget) {
      cached = compose(p)
    }
    const { view, plates } = cached
    if (world && view.pilot && (Math.abs(p - lastPilot) > 0.0001 || now - lastPilotTime > 32)) {
      try {
        world.draw(view, clock, mouseX, mouseY)
        lastPilot = p
        lastPilotTime = now
      } catch { fallback() }
    }
    dust.draw(view, plates, reduced ? 0 : clock, mouseX, mouseY)
    initial = false
    if (!reduced) wake()
  }

  function compose(p: number) {
    const next = Math.round(p)
    if (current !== next) { current = next; change(next) }

    const gpu = !!world && !reduced
    const view = compositionAt(p, narrow, gpu)
    if (gpu && ((front.dataset.backup && view.front) || (profile.dataset.backup && view.side))) {
      view.front = view.side = 0
      view.pilot = 1
    }
    const px = -mouseX * 0.010 * h
    const py = -mouseY * 0.007 * h
    const plates = plateLayout(view, w, h, px, py)
    const place = (el: HTMLElement, amount: number, rect: { h: number; x: number; y: number }) => {
      opacity(el, amount)
      if (!amount) return
      el.style.transform = 'translate3d(' + rect.x + 'px,' + rect.y + 'px,0) scale(' + rect.h / 1024 + ')'
    }
    // One moving light boundary travels across two different materials. The
    // full-opacity side of the mask hides the mesh, avoiding a doubled visor.
    const cover = Math.max(view.front, view.side)
    const sweep = gpu && cover > 0 && cover < 1
    const line = cover * 125 - 12.5
    opacity(portrait, cover ? 1 : 0)
    portrait.style.maskImage = sweep
      ? 'linear-gradient(166deg,#000 ' + (line - 8) + '%,transparent ' + (line + 8) + '%)' : ''
    const fullLength = gpu ? 0 : curve(1.225, 1.585, p)
    const sideOpacity = gpu && view.side ? 1 : view.side
    const portraitFront = front.dataset.backup
      ? { h: h * 0.74, x: w * view.x - h * 0.555, y: h * 0.117 }
      : plates.front
    place(front, gpu && view.front ? 1 : view.front, portraitFront)
    place(side, fullLength * sideOpacity, plates.side)
    place(profile, (1 - fullLength) * sideOpacity, plates.profile)
    place(end, 1, plates.reveal)
    const cut = 123 * curve(2.537, 2.797, p)
    curtain.style.maskImage = gpu && cut < 117
      ? 'linear-gradient(176deg,#000 ' + (cut - 5) + '%, transparent ' + (cut + 10) + '%)' : ''
    opacity(daylight, view.reveal)
    opacity(storm, view.wide)
    opacity(haze, view.wide)
    opacity(shade, 1 - view.reveal)
    opacity(canvas, view.pilot)
    storm.style.transform = 'translate3d(' + -px * 0.58 + 'px,0,0) scale(' + (1.034 + (1 - view.wide) * 0.25) + ')'
    const flash = (1 - curve(0.01, 0.147, Math.abs(p - 2.59))) * 0.56
    opacity(pass, flash)
    site.classList.toggle('light', view.reveal > 0.49)
    site.style.setProperty('--fog', String(view.reveal))

    panels.forEach((panel, i) => {
      const alpha = i === 3 && narrow ? curve(2.709, 2.923, p) : chapterVisibility(p, i)
      opacity(panel, alpha)
      if (panel.inert !== (alpha < 0.48)) panel.inert = alpha < 0.48
      if (!panel.inert && site.dataset.focusTarget === String(i)) {
        panel.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true })
        delete site.dataset.focusTarget
      }
      const offset = (i - p) * (narrow ? 63 : 115)
      if (alpha) panel.style.transform = offset ? 'translateY(' + Math.round(offset) + 'px)' : ''
    })
    const visibility = chapterVisibility(p, next)
    const inspect = site.querySelector<HTMLButtonElement>('.inspect')
    if (inspect) inspect.inert = visibility < 0.48
    site.style.setProperty('--control-visibility', String(visibility))
    return { view, plates, mx: mouseX, my: mouseY }
  }

  const cancelFocus = () => { delete site.dataset.focusTarget }
  const onKey = (event: KeyboardEvent) => {
    cancelFocus()
    if (paused || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      event.preventDefault()
      const next = clamp(Math.round(target) + (event.key === 'PageDown' ? 1 : -1), 0, 3)
      window.scrollTo({ top: next * stride, behavior: reduced ? 'instant' : 'smooth' })
    }
  }
  window.addEventListener('scroll', read, { passive: true })
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', pointer, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointerdown', cancelFocus, { passive: true })
  window.addEventListener('wheel', cancelFocus, { passive: true })
  canvas.addEventListener('webglcontextlost', lost)
  frame.addEventListener('error', imageError, true)
  // Let the browser paint the poster, navigation and copy before creating a GL context.
  let timer = 0
  const posterFrame = requestAnimationFrame(() => {
    timer = window.setTimeout(requestWorld, 360)
  })
  wake()

  return {
    setMode(freeze: boolean, hidden: boolean) {
      cached = undefined
      reduced = freeze
      paused = hidden
      last = 0
      lastPaint = -100
      if (freeze) leave()
      if (!freeze && !initial) requestWorld()
      wake()
    },
    dispose() {
      stopped = true
      cancelAnimationFrame(animation)
      cancelAnimationFrame(posterFrame)
      clearTimeout(timer)
      clearTimeout(scrollTimer)
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', pointer)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', cancelFocus)
      window.removeEventListener('wheel', cancelFocus)
      canvas.removeEventListener('webglcontextlost', lost)
      frame.removeEventListener('error', imageError, true)
      preparing?.dispose()
      world?.dispose()
    },
  }
}
