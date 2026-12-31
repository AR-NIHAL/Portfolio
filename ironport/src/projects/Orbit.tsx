import { useLayoutEffect, useRef, useState } from 'react'
import { Reset, Slider, Transport } from './instrument'
import { solarOrbit } from './math'
import { drawOrbitField } from './orbitArt'

const initial = { speed: 35.5, inclination: 64, phase: 2.16 }

export function Orbit({ reducedMotion }: { reducedMotion: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const phase = useRef(initial.phase)
  const [speed, setSpeed] = useState(initial.speed)
  const [inclination, setInclination] = useState(initial.inclination)
  const [running, setRunning] = useState(!reducedMotion)
  const [revision, setRevision] = useState(0)
  const { eccentricity, periodDays } = solarOrbit(speed)

  useLayoutEffect(() => {
    const el = canvas.current
    if (!el) return
    let paint: ReturnType<typeof drawOrbitField>
    function resize() {
      if (!el) return
      paint = drawOrbitField(el, eccentricity, inclination)
      paint?.(phase.current)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    if (!running) return () => observer.disconnect()
    let handle = 0
    let active = true
    let visible = true
    let previous = performance.now()
    const tick = (now: number) => {
      const delta = now - previous
      if (delta >= 1000 / 45 && paint) {
        previous = now
        // Simulate 90 days per second, without a large jump on tab restore.
        phase.current = (phase.current + 2 * Math.PI * Math.min(delta, 80) * 0.09 / periodDays) % (2 * Math.PI)
        paint(phase.current)
      }
      handle = requestAnimationFrame(tick)
    }
    function syncPlayback() {
      cancelAnimationFrame(handle)
      if (active && visible && !document.hidden) {
        previous = performance.now()
        handle = requestAnimationFrame(tick)
      }
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    })
    visibility.observe(el)
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      active = false
      observer.disconnect()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      cancelAnimationFrame(handle)
    }
  }, [eccentricity, periodDays, inclination, running, revision])

  function reset() {
    phase.current = initial.phase
    setSpeed(initial.speed)
    setInclination(initial.inclination)
    setRunning(!reducedMotion)
    setRevision(r => r + 1)
  }

  return (
    <>
      <div className="nd-toolbar">
        <div className="nd-reading" role="status">
          <span>Orbital period</span>
          <strong>{Math.round(periodDays)} days</strong>
        </div>
        <Transport label={running ? 'Pause' : 'Play'} onClick={() => setRunning(!running)} />
        <Reset name="Reset orbit" onReset={reset} />
      </div>
      <canvas
        ref={canvas}
        className="nd-orbit"
        role="img"
        aria-label={`Solar orbit with eccentricity ${eccentricity.toFixed(2)}. One second represents 90 days. Star enlarged for visibility.`}
      />
      <div className="nd-footer nd-orbit-settings">
        <Slider label="Launch speed" min={29.8} max={38} step={0.1} value={speed} unit="km/s" onChange={setSpeed} />
        <Slider label="Inclination" min={0} max={76} value={inclination} unit="°" onChange={setInclination} />
      </div>
    </>
  )
}
