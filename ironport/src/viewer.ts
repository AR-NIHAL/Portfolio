import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { studio } from './scene/renderer'

export type View = 'body' | 'helmet' | 'armor'

export function createViewer(canvas: HTMLCanvasElement, reduced: boolean) {
  const { scene, camera, renderer, pilot, resize, dispose } = studio(canvas)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.enableDamping = !reduced
  controls.dampingFactor = 0.12
  controls.rotateSpeed = 0.67
  controls.minDistance = 0.91
  controls.maxDistance = 8
  controls.minPolarAngle = 0.35
  controls.maxPolarAngle = Math.PI - 0.41
  let frame = 0
  let time = 0
  let previous = 0
  let dirty = true

  function setView(view: View) {
    const focus = view === 'body' ? 1.01 : view === 'helmet' ? 1.855 : 1.47
    const z = view === 'body' ? 5.42 : view === 'helmet' ? 1.1 : 1.92
    const x = view === 'helmet' ? 0.47 : view === 'body' ? 1.8 : -0.67
    camera.position.set(x, focus + 0.03, z)
    controls.target.set(0, focus, 0)
    controls.update()
    dirty = true
  }
  setView('body')
  function measure() {
    const { width, height } = canvas.getBoundingClientRect()
    if (width < 1 || height < 1) return
    resize(width, height, 1.75)
    dirty = true
    wake()
  }
  function tick(now: number) {
    frame = 0
    if (document.hidden) return
    const elapsed = now - previous
    if (elapsed > 32 || dirty) {
      if (!reduced) time += Math.min(0.05, elapsed / 1000)
      previous = now
      pilot.pose(0.14, time)
      controls.update()
      renderer.render(scene, camera)
      dirty = false
    }
    if (!reduced) wake()
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function interact() { dirty = true; wake() }
  function adjust(action: 'left' | 'right' | 'in' | 'out') {
    if (action === 'left' || action === 'right') {
      const delta = camera.position.clone().sub(controls.target)
      delta.applyAxisAngle(camera.up, action === 'left' ? -0.25 : 0.25)
      camera.position.copy(controls.target).add(delta)
    } else {
      camera.position.lerp(controls.target, action === 'in' ? 0.18 : -0.22)
    }
    controls.update()
    interact()
  }
  const observer = new ResizeObserver(measure)
  observer.observe(canvas)
  controls.addEventListener('change', interact)
  document.addEventListener('visibilitychange', interact)
  measure()

  return {
    view(value: View) { setView(value); interact() },
    adjust,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', interact)
      controls.removeEventListener('change', interact)
      controls.dispose()
      dispose()
    },
  }
}
